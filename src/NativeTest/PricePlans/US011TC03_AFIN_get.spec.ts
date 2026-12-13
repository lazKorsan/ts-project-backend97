import { test, expect } from '@playwright/test';
import { Config } from '../../../Config';
import { Authentication } from '../../utils/Authentication';

test('US011_TC03 - Geçersiz (invalid) token ile GET isteği negatif doğrulaması', async ({ request }) => {
    // 1. Geçersiz token al
    const token = await Authentication.getToken('invalid', request);

    // 2. İsteği gönder
    const response = await request.get(`${Config.baseURL}/api/pricePlans`, {
        headers: Config.getAuthHeaders(token)
    });

    // 3. Status Code 401 Doğrulaması
    expect(response.status(), 'Status code 401 değil!').toBe(401);
    console.log('   ✅ Status Code 401 doğrulandı.');

    // 4. Response Body Doğrulamaları
    const responseBody = await response.json();
    console.log('Response Body:', responseBody);

    expect(responseBody.message, 'Message "Unauthenticated." değil!').toBe('Unauthenticated.');
    console.log('   ✅ Message "Unauthenticated." doğrulandı.');

    // API yanıtında remark alanı varsa onu da kontrol et
    if (responseBody.remark !== undefined) {
        expect(responseBody.remark).toBe('failed');
        console.log('   ✅ Remark "failed" doğrulandı.');
    }
});