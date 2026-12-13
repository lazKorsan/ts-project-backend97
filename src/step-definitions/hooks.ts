import { Before, After, setDefaultTimeout, Status, BeforeStep, AfterStep } from '@cucumber/cucumber';
import { request } from '@playwright/test';
import { LoginPluginLogger } from './LoginPluginLogger';
import { Config } from '../../Config';

setDefaultTimeout(60 * 1000);

let stepCounter = 0;

Before(async function (scenario) {
    // 1. Logger Başlangıç Kaydı (Mevcut yapın aynen korundu)
    stepCounter = 0;
    const tags = scenario.pickle.tags.map(t => t.name).join(', ') || 'Tag Yok';
    const featureFilePath = scenario.pickle.uri;
    const featureFileName = featureFilePath.split('/').pop()?.split('\\').pop() || 'Unknown Feature';
    LoginPluginLogger.logScenarioStart(scenario.pickle.name, tags, featureFileName);

    // 2. Tarayıcı yerine hafif API Context oluştur (Config.ts ile tam uyumlu)
    this.apiContext = await request.newContext({
        baseURL: Config.baseURL,
        extraHTTPHeaders: Config.getDefaultHeaders(),
    });
});

BeforeStep(function (step) {
    stepCounter++;
    LoginPluginLogger.logStep(step.pickleStep.text, stepCounter);
});

AfterStep(function (step) {
    if (step.result?.status === Status.FAILED) {
        LoginPluginLogger.logError(`Step Başarısız Oldu -> ${step.pickleStep.text}`);
        if (step.result?.message) {
            console.error('❌ HATA DETAYI:\n', step.result.message);
        }
    }
});

After(async function (scenario) {
    // Senaryo sonucunu logla
    const isPassed = scenario.result?.status === Status.PASSED;
    LoginPluginLogger.logScenarioEnd(scenario.pickle.name, isPassed);

    // Senaryo bitince API context'ini temizle
    if (this.apiContext) {
        await this.apiContext.dispose();
    }
});