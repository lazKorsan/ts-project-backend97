import { test, expect } from '@playwright/test';
import { Config } from '../../../Config';
import { Authentication } from '../../utils/Authentication';

test('US011_TC01 - Price Plans GET isteği doğrulaması', async ({ request }) => {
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
    console.log(responseBody);
    expect(responseBody.remark, 'Remark "success" değil!').toBe('success');
    console.log('   ✅ Remark "success" doğrulandı.');
});