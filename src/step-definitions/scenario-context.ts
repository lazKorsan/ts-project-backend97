import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import * as vm from 'node:vm';
import { parse as parseCsv } from 'csv-parse/sync';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';
import { JSONPath } from 'jsonpath-plus';
import * as YAML from 'yaml';
import { MatchOp, matches } from './match';

export type AssignType =
    'AUTO' | 'TEXT' | 'YAML' | 'CSV' | 'COPY' | 'JSON' | 'STRING' | 'XML' | 'XML_STRING' | 'BYTE_ARRAY';
export type Row = Record<string, string>;
type Part = [name: string | null, value: any];

const xmlOptions = { ignoreAttributes: false, attributeNamePrefix: '@' };
const parseXml = (s: string) => new XMLParser(xmlOptions).parse(s);
const toText = (v: unknown): string => (typeof v === 'string' ? v : JSON.stringify(v));
/** Values created inside the vm belong to another realm, so clone through JSON where possible. */
const clone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));

export class ScenarioContext {
    readonly vars: vm.Context;
    private config: Record<string, any> = {};
    private baseUrl = '';
    private paths: string[] = [];
    private params = new URLSearchParams();
    private headerMap: Record<string, string> = {};
    private cookieMap: Record<string, string> = {};
    private form = new URLSearchParams();
    private parts: Part[] = [];
    private body: unknown;
    private retryUntil?: string;
    private lastResponse?: APIResponse;
    private static onceCache = new Map<string, Promise<unknown>>();

    constructor(private readonly api: APIRequestContext) {
        this.vars = vm.createContext({ read: (p: string) => this.read(p), console });
    }

    // ---- expressions ----
    evaluate(expression: string): any {
        const src = expression.trim();
        if (src.startsWith('<')) return this.embed(parseXml(src));
        if (src.startsWith('$')) return this.query(this.vars.response, src);
        const literal = src.startsWith('{') || src.startsWith('[') || src.startsWith('function');
        const value = vm.runInContext(literal ? `(${src})` : src, this.vars);
        return literal ? this.embed(value) : value;
    }

    /** Replaces embedded '#(expr)' values inside JSON literals. */
    private embed(value: any): any {
        if (typeof value === 'string') {
            const m = /^##?\((.+)\)$/.exec(value);
            return m ? this.evaluate(m[1]) : value;
        }
        if (Array.isArray(value)) return value.map((v) => this.embed(v));
        if (value && Object.prototype.toString.call(value) === '[object Object]') {
            return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, this.embed(v)]));
        }
        return value;
    }

    private list(expression: string): any[] {
        return this.evaluate(`[${expression}]`);
    }

    private query(target: unknown, path: string): any {
        const result = JSONPath({ path, json: target as object, wrap: true }) as unknown[];
        return /\*|\.\.|\?\(|\[.*[:,].*\]/.test(path) ? result : result[0];
    }

    private read(path: string): any {
        const file = resolve(path.replace(/^classpath:/, ''));
        if (/\.(png|jpe?g|pdf|zip|bin)$/i.test(file)) return readFileSync(file);
        const text = readFileSync(file, 'utf8');
        if (file.endsWith('.json')) return this.embed(JSON.parse(text));
        if (/\.ya?ml$/.test(file)) return this.embed(YAML.parse(text));
        if (file.endsWith('.csv')) return parseCsv(text, { columns: true });
        if (file.endsWith('.js')) return vm.runInContext(`(${text})`, this.vars);
        return text;
    }

    // ---- variables ----
    assign(type: AssignType, name: string, expression: string): void {
        const value = () => this.evaluate(expression);
        const source = () => (expression.trim().startsWith('read(') ? value() : expression);
        const converters: Record<AssignType, () => unknown> = {
            AUTO: value,
            TEXT: () => expression,
            YAML: () => { const v = source(); return typeof v === 'string' ? this.embed(YAML.parse(v)) : v; },
            CSV: () => { const v = source(); return typeof v === 'string' ? parseCsv(v, { columns: true }) : v; },
            COPY: () => clone(value()),
            JSON: () => { const v = value(); return typeof v === 'string' ? JSON.parse(v) : v; },
            STRING: () => toText(value()),
            XML: () => { const v = value(); return typeof v === 'string' ? parseXml(v) : v; },
            XML_STRING: () => { const v = value(); return typeof v === 'string' ? v : new XMLBuilder(xmlOptions).build(v); },
            BYTE_ARRAY: () => Buffer.from(value()),
        };
        this.vars[name.trim()] = converters[type]();
    }

    table(name: string, rows: Row[]): void {
        this.vars[name.trim()] = rows.map((row) => Object.fromEntries(
            Object.entries(row).filter(([, v]) => v !== '').map(([k, v]) => [k, this.evaluate(v)])));
    }

    replaceToken(name: string, token: string, expression: string): void {
        this.substitute(name, token, toText(this.evaluate(expression)));
    }

    replaceTable(name: string, rows: Row[]): void {
        for (const { token, value } of rows) this.replaceToken(name, token, value);
    }

    private substitute(name: string, token: string, value: string): void {
        const key = /^\w+$/.test(token) ? `<${token}>` : token;
        this.vars[name] = String(this.vars[name]).split(key).join(value);
    }

    private locate(name: string, path: string) {
        const full = path.startsWith('$') ? name + path.slice(1) : path ? `${name}.${path}` : name;
        const keys = full.replace(/\[['"]?([^\]'"]+)['"]?\]/g, '.$1').split('.').filter(Boolean);
        const last = keys.pop()!;
        let target: any = this.vars;
        keys.forEach((k, i) => { target = target[k] ??= /^\d+$/.test(keys[i + 1] ?? last) ? [] : {}; });
        return { target, last };
    }

    set(name: string, path: string | undefined, expression: string): void {
        const { target, last } = this.locate(name, path?.trim() ?? '');
        const value = this.evaluate(expression);
        if (last.endsWith('[]')) (target[last.slice(0, -2)] ??= []).push(value);
        else target[last] = value;
    }

    setTable(name: string, path: string | undefined, rows: Row[]): void {
        for (const row of rows) {
            const sub = [path?.trim(), row.path].filter(Boolean).join('.');
            if (row.value !== '') this.set(name, sub, row.value);
        }
    }

    remove(name: string, path: string | undefined): void {
        const { target, last } = this.locate(name, path?.trim() ?? '');
        if (Array.isArray(target)) target.splice(Number(last), 1);
        else delete target[last];
    }

    // ---- request building ----
    configure(key: string, expression: string): void { this.config[key] = this.evaluate(expression); }
    url(expression: string): void { this.baseUrl = String(this.evaluate(expression)); this.paths = []; }
    path(expression: string): void { this.paths.push(...this.list(expression).flat().map(String)); }
    param(name: string, expression: string): void {
        for (const v of this.list(expression).flat()) if (v != null) this.params.append(name, toText(v));
    }
    setParams(expression: string): void {
        for (const [k, v] of Object.entries(this.evaluate(expression))) {
            for (const item of [v].flat()) if (item != null) this.params.append(k, toText(item));
        }
    }
    header(name: string, expression: string): void {
        this.headerMap[name.toLowerCase()] = this.list(expression).flat().map(toText).join(', ');
    }
    headers(expression: string): void {
        for (const [k, v] of Object.entries(this.evaluate(expression))) this.headerMap[k.toLowerCase()] = toText(v);
    }
    cookie(name: string, expression: string): void { this.cookieMap[name] = toText(this.evaluate(expression)); }
    cookies(expression: string): void { Object.assign(this.cookieMap, this.evaluate(expression)); }
    formField(name: string, expression: string): void {
        for (const v of this.list(expression).flat()) this.form.append(name, toText(v));
    }
    formFields(expression: string): void {
        for (const [k, v] of Object.entries(this.evaluate(expression))) this.form.append(k, toText(v));
    }
    request(body: string): void { this.body = this.evaluate(body); }
    requestRaw(body: string): void {
        const src = body.trim();
        this.body = /^[{[]/.test(src) ? this.evaluate(src) : src;
    }
    multipartField(name: string | null, expression: string): void {
        this.parts.push([name, this.evaluate(expression)]);
    }
    multipartFields(expression: string): void {
        this.parts.push(...(Object.entries(this.evaluate(expression)) as Part[]));
    }
    multipartFile(name: string, expression: string): void { this.addFile(name, this.evaluate(expression)); }
    multipartFiles(expression: string): void {
        const value = this.evaluate(expression);
        const entries: [string, any][] = Array.isArray(value)
            ? value.map((v) => [v.name, v]) : Object.entries(value);
        for (const [name, spec] of entries) this.addFile(name, spec);
    }
    private addFile(name: string, spec: any): void {
        const content = spec.read ? this.read(spec.read) : spec.value;
        const bytes = Buffer.isBuffer(content) ? content : Buffer.from(toText(content));
        const file = new File([new Uint8Array(bytes)], spec.filename ?? (spec.read ? basename(spec.read) : name),
            { type: spec.contentType ?? 'application/octet-stream' });
        this.parts.push([name, file]);
    }

    // ---- send ----
    retry(until: string): void { this.retryUntil = until; }

    soapAction(action: string | undefined): Promise<void> {
        if (action?.trim()) this.headerMap['soapaction'] = String(this.evaluate(action));
        this.headerMap['content-type'] ??= 'text/xml; charset=utf-8';
        return this.method('POST');
    }

    private payload(headers: Record<string, string>): { data?: any; multipart?: FormData } {
        if (this.parts.length) {
            // "multipart entity": the single unnamed part is the whole body
            if (this.parts[0][0] === null) return { data: this.parts[0][1] };
            const data = new FormData();
            for (const [name, value] of this.parts) data.append(name!, value instanceof File ? value : toText(value));
            return { multipart: data };
        }
        if (this.form.size) {
            headers['content-type'] ??= 'application/x-www-form-urlencoded';
            return { data: this.form.toString() };
        }
        return { data: this.body };
    }

    async method(verb: string): Promise<void> {
        const url = new URL(this.baseUrl);
        if (this.paths.length) {
            url.pathname = [url.pathname.replace(/\/$/, ''), ...this.paths.map((p) => p.replace(/^\//, ''))].join('/');
        }
        this.params.forEach((v, k) => url.searchParams.append(k, v));

        let configured = this.config.headers;
        if (typeof configured === 'function') configured = configured();
        const headers: Record<string, string> = { ...configured, ...this.headerMap };
        const cookies = Object.entries(this.cookieMap).map(([k, v]) => `${k}=${v}`).join('; ');
        if (cookies) headers['cookie'] = cookies;

        const options = {
            method: verb.toUpperCase(),
            headers,
            ...this.payload(headers),
            timeout: this.config.readTimeout ?? 30_000,
            ignoreHTTPSErrors: Boolean(this.config.ssl),
            maxRedirects: this.config.followRedirects === false ? 0 : undefined,
        };

        const { count = 3, interval = 3000 } = this.config.retry ?? {};
        try {
            for (let i = 1; ; i++) {
                await this.send(url.toString(), options);
                if (!this.retryUntil || this.evaluate(this.retryUntil)) return;
                if (i >= count) throw new Error(`retry until failed after ${count} attempts: ${this.retryUntil}`);
                await new Promise((r) => setTimeout(r, interval));
            }
        } finally {
            this.resetRequest();
        }
    }

    private async send(url: string, options: Parameters<APIRequestContext['fetch']>[1]): Promise<void> {
        const started = Date.now();
        const res = await this.api.fetch(url, options);
        const text = await res.text();
        let response: unknown = text;
        try { response = JSON.parse(text); } catch {
            if (res.headers()['content-type']?.includes('xml')) response = parseXml(text);
        }
        this.lastResponse = res;
        Object.assign(this.vars, {
            response,
            responseStatus: res.status(),
            responseHeaders: res.headers(),
            responseTime: Date.now() - started,
            responseBytes: await res.body(),
        });
    }

    private resetRequest(): void {
        this.paths = [];
        this.params = new URLSearchParams();
        this.form = new URLSearchParams();
        this.headerMap = {};
        this.parts = [];
        this.body = undefined;
        this.retryUntil = undefined;
    }

    // ---- assertions ----
    status(expected: number): void {
        expect(this.lastResponse?.status(), `response: ${toText(this.vars.response)}`).toBe(expected);
    }

    assertTrue(expression: string): void {
        expect(this.evaluate(expression), `assert ${expression}`).toBeTruthy();
    }

    match(each: boolean, left: string, path: string, op: MatchOp, right: string): void {
        let actual: any;
        if (left.startsWith('$')) actual = this.query(this.vars.response, left);
        else if (left === 'header') actual = this.lastResponse?.headers()[path.toLowerCase()];
        else {
            actual = this.evaluate(left);
            if (path) actual = this.query(actual, path.startsWith('$') ? path : `$.${path}`);
        }
        const expected = this.evaluate(right);
        const check = (a: unknown) => matches(a, op, expected);
        const ok = each ? Array.isArray(actual) && actual.every(check) : check(actual);
        expect(ok, `match ${left} ${path} ${op}\n actual: ${toText(actual)}\n expected: ${toText(expected)}`).toBe(true);
    }

    // ---- misc ----
    print(expression: string): void { console.log('[print]', ...this.list(expression).map(toText)); }
    eval(expression: string): void { vm.runInContext(expression, this.vars); }

    /** Calls a TS/JS module: export default (ctx, arg) => result */
    async call(once: boolean, name: string, arg?: string): Promise<void> {
        const file = /^read\(['"](.+)['"]\)$/.exec(name)?.[1];
        const argument = arg?.trim() ? this.evaluate(arg) : undefined;
        const run = async () => {
            if (!file) return this.evaluate(name)(argument);
            if (file.includes('.feature')) {
                throw new Error(`call: rewrite ${file} as a TS module (export default async (ctx, arg) => ...)`);
            }
            const mod = await import(resolve(file.replace(/^classpath:/, '')));
            return (mod.default ?? mod)(this, argument);
        };
        const key = `${name} ${arg ?? ''}`;
        let pending = once ? ScenarioContext.onceCache.get(key) : undefined;
        pending ??= run();
        if (once) ScenarioContext.onceCache.set(key, pending);
        const result = await pending;
        if (result && typeof result === 'object') Object.assign(this.vars, clone(result));
    }
}