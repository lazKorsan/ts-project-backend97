import type { DataTable } from 'playwright-bdd';
import type { MatchOp } from '../src/match';
import type { AssignType } from '../src/scenario-context';
import { step } from './fixtures';

// configure / url / path / params / headers / cookies
step(/^configure ([^\s]+) =$/, async ({ ctx }, key: string, exp: string) => ctx.configure(key, exp));
step(/^configure ([^\s]+) = (.+)$/, async ({ ctx }, key: string, exp: string) => ctx.configure(key, exp));
step(/^url (.+)$/, async ({ ctx }, exp: string) => ctx.url(exp));
step(/^path (.+)$/, async ({ ctx }, exp: string) => ctx.path(exp));
step(/^param ([^\s]+) = (.+)$/, async ({ ctx }, name: string, exp: string) => ctx.param(name, exp));
step(/^params (.+)$/, async ({ ctx }, exp: string) => ctx.setParams(exp));
step(/^cookie ([^\s]+) = (.+)$/, async ({ ctx }, name: string, exp: string) => ctx.cookie(name, exp));
step(/^cookies (.+)$/, async ({ ctx }, exp: string) => ctx.cookies(exp));
step(/^header ([^\s]+) = (.+)$/, async ({ ctx }, name: string, exp: string) => ctx.header(name, exp));
step(/^headers (.+)$/, async ({ ctx }, exp: string) => ctx.headers(exp));
step(/^form field ([^\s]+) = (.+)$/, async ({ ctx }, name: string, exp: string) => ctx.formField(name, exp));
step(/^form fields (.+)$/, async ({ ctx }, exp: string) => ctx.formFields(exp));
step(/^request$/, async ({ ctx }, body: string) => ctx.requestRaw(body));
step(/^request (.+)$/, async ({ ctx }, body: string) => ctx.request(body));

// variables
step(/^table (.+)$/, async ({ ctx }, name: string, table: DataTable) => ctx.table(name, table.hashes()));
step(/^replace (\w+)$/, async ({ ctx }, name: string, table: DataTable) => ctx.replaceTable(name, table.hashes()));
step(/^replace (\w+)\.([^\s]+) = (.+)$/, async ({ ctx }, name: string, token: string, value: string) =>
  ctx.replaceToken(name, token, value));
step(/^def (.+) =$/, async ({ ctx }, name: string, exp: string) => ctx.assign('AUTO', name, exp));
step(/^def (\w+) = (.+)$/, async ({ ctx }, name: string, exp: string) => ctx.assign('AUTO', name, exp));
step(/^text (.+) =$/, async ({ ctx }, name: string, exp: string) => ctx.assign('TEXT', name, exp));

const typed: [RegExp, AssignType][] = [
  [/^csv (.+?) = (.+)$/, 'CSV'],
  [/^yaml (.+?) = (.+)$/, 'YAML'],
  [/^copy (.+?) = (.+)$/, 'COPY'],
  [/^json (.+?) = (.+)$/, 'JSON'],
  [/^string (.+?) = (.+)$/, 'STRING'],
  [/^xml (.+?) = (.+)$/, 'XML'],
  [/^xmlstring (.+?) = (.+)$/, 'XML_STRING'],
  [/^bytes (.+?) = (.+)$/, 'BYTE_ARRAY'],
];
for (const [pattern, type] of typed) {
  step(pattern, async ({ ctx }, name: string, exp: string) => ctx.assign(type, name, exp));
}

// HTTP
step(/^method (\w+)$/, async ({ ctx }, method: string) => ctx.method(method));
step(/^retry until (.+)$/, async ({ ctx }, until: string) => ctx.retry(until));
step(/^soap action( .+)?$/, async ({ ctx }, action?: string) => ctx.soapAction(action));
step(/^multipart entity (.+)$/, async ({ ctx }, value: string) => ctx.multipartField(null, value));
step(/^multipart field (.+?) = (.+)$/, async ({ ctx }, name: string, value: string) => ctx.multipartField(name, value));
step(/^multipart fields (.+)$/, async ({ ctx }, exp: string) => ctx.multipartFields(exp));
step(/^multipart file (.+?) = (.+)$/, async ({ ctx }, name: string, value: string) => ctx.multipartFile(name, value));
step(/^multipart files (.+)$/, async ({ ctx }, exp: string) => ctx.multipartFiles(exp));

// assertions
step(/^print (.+)$/, async ({ ctx }, exp: string) => ctx.print(exp));
step(/^status (\d+)$/, async ({ ctx }, status: number) => ctx.status(Number(status)));
step(/^assert (.+)$/, async ({ ctx }, exp: string) => ctx.assertTrue(exp));

// match [each] <name> [path] <operator> <expected>
const OPERATOR = '(==|!=|!contains|contains only|contains any|contains)';
function parseMatch(left: string) {
  const m = /^(each )?([^\s]+)(?: (.+))?$/.exec(left)!;
  return { each: Boolean(m[1]), name: m[2], path: m[3] ?? '' };
}
step(new RegExp(`^match (.+?) ${OPERATOR}$`), async ({ ctx }, left: string, op: string, rhs: string) => {
  const m = parseMatch(left);
  ctx.match(m.each, m.name, m.path, op as MatchOp, rhs);
});
step(new RegExp(`^match (.+?) ${OPERATOR} (?!only$|any$)(.+)$`),
  async ({ ctx }, left: string, op: string, rhs: string) => {
    const m = parseMatch(left);
    ctx.match(m.each, m.name, m.path, op as MatchOp, rhs);
  });

// set / remove
step(/^set ([^\s]+)( .+)? =$/, async ({ ctx }, name: string, path: string | undefined, value: string) =>
  ctx.set(name, path, value));
step(/^set ([^\s]+)( .+?)? = (.+)$/, async ({ ctx }, name: string, path: string | undefined, value: string) =>
  ctx.set(name, path, value));
step(/^set ([^\s]+)( [^=]+)?$/, async ({ ctx }, name: string, path: string | undefined, table: DataTable) =>
  ctx.setTable(name, path, table.hashes()));
step(/^remove ([^\s]+)( .+)?$/, async ({ ctx }, name: string, path?: string) => ctx.remove(name, path));

// call / eval
step(/^call ([^\s]+)( .*)?$/, async ({ ctx }, name: string, arg?: string) => ctx.call(false, name, arg));
step(/^callonce ([^\s]+)( .*)?$/, async ({ ctx }, name: string, arg?: string) => ctx.call(true, name, arg));
step(/^eval (.+)$/, async ({ ctx }, exp: string) => ctx.eval(exp));
step(/^eval$/, async ({ ctx }, exp: string) => ctx.eval(exp));
step(/^(\w+)([^\s\w])(.+)$/, async ({ ctx }, name: string, dotOrParen: string, exp: string) =>
  ctx.eval(name + dotOrParen + exp));
step(/^if (.+)$/, async ({ ctx }, exp: string) => ctx.eval(`if ${exp}`));

// Karate "driver" / "robot" (UI ve masaüstü otomasyonu) backend kapsamında olmadığı için alınmadı.
