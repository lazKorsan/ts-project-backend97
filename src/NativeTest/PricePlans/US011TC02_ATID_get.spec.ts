import {test, expect} from '@playwright/test';
import {Config} from '../../../Config';
import {Authentication} from '../../utils/Authentication';

test('US011_TC01 - Price Plans GET isteği doğrulaması', async ({request}) => {
    // 1. Token'ı al (İlk çağrıda istek atar, sonraki testlerde hafızadan anında getirir)
    const token = await Authentication.getToken('admin', request);

    // 2. Price Plans Sorgusu (GET /api/pricePlans)
    const response = await request.get(`${Config.baseURL}/api/pricePlans`, {
        headers: Config.getAuthHeaders(token)
    });

    // 3. Doğrulamalar
    expect(response.status(), 'Status code 200 değil!').toBe(200);
    console.log('   ✅ Status Code 200 doğrulandı.');

    const responseBody = await response.json();

    expect(responseBody.remark, 'Remark "success" değil!').toBe('success');
    console.log('   ✅ Remark "success" doğrulandı.');

    const plans = Array.isArray(responseBody?.data) ? responseBody.data : [];
    const ids = plans.map((plan: any) => Number(plan.id)).filter((id: number) => !isNaN(id));

    if (ids.length === 0) {
        console.log("⚠️ Geçerli ID listesi bulunamadı!");
    } else {
        //console.log("ID Listesi:", ids);
        console.log(`📈 Max ID: ${Math.max(...ids)} | 📉 Min ID: ${Math.min(...ids)}`);
    }

    const minID = Math.min(...ids);


    const minIDresponse = await request.get(`${Config.baseURL}/api/pricePlan/${minID}`, {
        headers: Config.getAuthHeaders(token)
    });

    const minResponseBody = await minIDresponse.json();

    console.log(minResponseBody);

    expect(minIDresponse.status(), 'Status 200 degil').toBe(200);
    console.log('   ✅ Status Code 200 doğrulandı.');


    // 1. Üst Seviye Alanlar
    expect(minResponseBody.remark).toBe('success');
    expect(minResponseBody.status).toBe(200);

    // 2. Dinamik ID Eşleşmesi (İstekte gönderdiğimiz minID ile dönen data.id aynı olmalı)
    expect(minResponseBody.data.id).toBe(minID);

    // 3. Sabit Sayısal Alanlar
    expect(minResponseBody.data.creator_id).toBe(1015);
    expect(minResponseBody.data.webinar_id).toBe(2002);
    expect(minResponseBody.data.discount).toBe(20);
    expect(minResponseBody.data.capacity).toBe(50);

    // 4. Null Dönen Alanlar
    expect(minResponseBody.data.bundle_id).toBeNull();
    expect(minResponseBody.data.order).toBeNull();
    expect(minResponseBody.data.title).toBeNull();

    // 5. Zaman Damgaları (Sayısal ve boş olmadığını doğrulamak değer ezberlemekten daha sağlıklıdır)
    expect(typeof minResponseBody.data.start_date).toBe('number');
    expect(minResponseBody.data.end_date).toBeGreaterThan(minResponseBody.data.start_date);

    // 6. İç Dizi Kontrolü (translations)
    expect(Array.isArray(minResponseBody.data.translations)).toBe(true);
    expect(minResponseBody.data.translations.length).toBeGreaterThan(0);

    console.log('   ✅ Tüm data alanları başarıyla doğrulandı.');


});