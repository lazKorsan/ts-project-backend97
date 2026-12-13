import { Given } from "@cucumber/cucumber";
import { Authentication, UserRole } from "../utils/Authentication";
import { ApiDataHelper } from "../utils/ApiDataHelper";
import { Config } from "../../Config";
import { expect, request } from "@playwright/test";

Given(/^PricePlans kullanicisi "([^"]*)" token ile baseUrl olusturur$/, async function (userType: string) {
    this.token = await Authentication.getToken(userType as UserRole, this.apiContext);
    this.baseUrl = Config.baseURL;

    console.log(`✅ [${userType}] için token ve baseUrl (${this.baseUrl}) hazırlandı.`);
});

Given(/^PricePlans kullanicisi "([^"]*)" path parametresini olusturur$/, function (path: string) {
    let resolvedPath = path
        .replace(/{minID}/gi, String(this.minID))
        .replace(/{maxID}/gi, String(this.maxID))
        .replace(/{nonExtensionsID}/gi, String(this.nonExistingID))
        .replace(/{nonExistingID}/gi, String(this.nonExistingID))
        .replace(/{addedPricePlanId}/gi, String(this.addedPricePlanId))
        .replace(/{updatedPricePlanId}/gi, String(this.updatedPricePlanId))
        .replace(/{deletedPricePlanId}/gi, String(this.deletedPricePlanId));

    // Değer atanmamışsa ('undefined' veya 'null') ya da çözülememiş süslü parantez kaldıysa net hata ver
    if (resolvedPath.includes('undefined') || resolvedPath.includes('null') || resolvedPath.includes('{')) {
        throw new Error(
            `❌ HATA: Path içindeki placeholder değeri bulunamadı! Gelen Path: "${path}" -> Çözümlenen: "${resolvedPath}". Lütfen önceki adımların çalıştığından emin olun.`
        );
    }

    this.pathParam = resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`;
    console.log(`📌 Oluşturulan Path Parametresi: ${this.pathParam}`);
});

Given(/^PricePlans kullanicisi GET sorgusu gonderir$/, async function () {
    const context = this.apiContext ?? await request.newContext();
    const endpoint = this.pathParam || '/api/pricePlans';

    this.response = await context.get(`${this.baseUrl}${endpoint}`, {
        headers: Config.getAuthHeaders(this.token)
    });
    this.responseBody = await this.response.json();
});

Given(/^PricePlans kullanicisi sorgu sonucunu kayt eder$/, async function () {
    console.log("Status Kodu:", this.response.status());
    console.log("Response Body:", this.responseBody);
});

Given(/^PricePlans kullanicisi statusCode degerinin (\d+) oldugunu dogrular$/, async function (code: number) {
    const expectedCode = Number(code);
    expect(this.response.status(), `Status code "${expectedCode}" değil!`).toBe(expectedCode);
    console.log(`   ✅ Status Code "${expectedCode}" doğrulandı.`);
});

Given(/^PricePlans kullanicisi "([^"]*)" bilgisinin "([^"]*)" oldugunu dogrular$/, async function (keyPath: string, expectedValue: string) {
    let actualValue = keyPath.split('.').reduce((obj, key) => obj?.[key], this.responseBody);

    // Kısayol: Sadece "creator_id" yazıldıysa otomatik olarak "data" altında ara
    if (actualValue === undefined && this.responseBody?.data && !keyPath.startsWith('data.')) {
        actualValue = keyPath.split('.').reduce((obj, key) => obj?.[key], this.responseBody.data);
    }

    if (expectedValue === 'null') {
        expect(actualValue, `"${keyPath}" null değil!`).toBeNull();
    } else if (!isNaN(Number(expectedValue)) && expectedValue.trim() !== '') {
        expect(actualValue, `"${keyPath}" "${expectedValue}" değil!`).toBe(Number(expectedValue));
    } else {
        expect(String(actualValue), `"${keyPath}" "${expectedValue}" değil!`).toBe(expectedValue);
    }

    console.log(`   ✅ "${keyPath}" bilgisinin "${expectedValue}" olduğu doğrulandı.`);
});

Given(/^PricePlans kullanicisi ID numarlarini "([^"]*)" jsonPathExpression degeri ile listeler$/, function (jsonPathExpression: string) {
    this.idList = ApiDataHelper.extractIds(this.responseBody, jsonPathExpression);
    console.log(`📌 [${jsonPathExpression}] ile listelenen ID'ler:`, this.idList);
});

Given(/^PricePlans kullanicisi minID degerinin "([^"]*)" jsonPathExpression degeri ile konsola yazdirir$/, function (jsonPathExpression: string) {
    this.minID = ApiDataHelper.getMinId(this.responseBody, jsonPathExpression);
    console.log(`📌 PricePlans Modül şimdiki minID değeri --> ${this.minID}`);
});

Given(/^PricePlans kullanicisi maxID degerinin "([^"]*)" jsonPathExpression degeri ile konsola yazdirir$/, function (jsonPathExpression: string) {
    this.maxID = ApiDataHelper.getMaxId(this.responseBody, jsonPathExpression);
    console.log(`📌 PricePlans Modül şimdiki maxID değeri --> ${this.maxID}`);
});

Given(/^PricePlans kullanicisi "([^"]*)" jsonPathExpression degeri ile nonExistingID degeri olusturur kayt eder$/, function (jsonPathExpression: string) {
    this.nonExistingID = ApiDataHelper.generateNonExistingId(this.responseBody, jsonPathExpression);
    console.log(`📌 PricePlans Modül şimdiki nonExistingID değeri --> ${this.nonExistingID}`);
});

Given(/^PricePlans kullanicisi "([^"]*)" degerinin (\d+) oldugunu dogrular$/, async function (keyPath: string, expectedValue: number) {
    // Nokta notasyonunu çöz (ör: "data.id" -> this.responseBody.data.id)
    // Eğer kullanıcı sadece "id" yazdıysa ve üstte yoksa otomatik "data.id" içine bakar
    let actualValue = keyPath.split('.').reduce((obj, key) => obj?.[key], this.responseBody);
    if (actualValue === undefined && this.responseBody?.data) {
        actualValue = keyPath.split('.').reduce((obj, key) => obj?.[key], this.responseBody.data);
    }

    const expectedNum = Number(expectedValue);
    expect(actualValue, `"${keyPath}" değeri "${expectedNum}" değil! Gelen: ${actualValue}`).toBe(expectedNum);
    console.log(`   ✅ "${keyPath}" değerinin "${expectedNum}" olduğu doğrulandı.`);
});

Given(/^PricePlans kullanicisi minID degeri ile sorgudan donen ID degerinin esit oldugunu dogrular$/, async function () {
    // 1. Eğer responseBody henüz parse edilmediyse güvenli şekilde oku
    const body = this.responseBody ?? await this.response.json();

    // 2. Yanıttan dönen ID'yi al (Tekil objede data.id, liste dönerse data[0].id olarak okur)
    const actualId = Array.isArray(body?.data) ? body.data[0]?.id : body?.data?.id;

    // 3. Beklenen minID ve gelen ID'nin tanımlı olduğundan emin ol
    expect(this.minID, '❌ HATA: Önceki adımlarda minID hesaplanmamış!').toBeDefined();
    expect(actualId, '❌ HATA: Sorgu yanıtında data.id alanı bulunamadı!').toBeDefined();

    // 4. Tip uyuşmazlığı olmaması için ikisini de Number yaparak karşılaştır
    expect(Number(actualId), `Sorgudan dönen ID (${actualId}) ile minID (${this.minID}) eşleşmiyor!`).toBe(Number(this.minID));

    console.log(`   ✅ Sorgudan dönen ID (${actualId}) ile minID (${this.minID}) değerinin eşit olduğu doğrulandı.`);
});