import { APIRequestContext, request as playwrightRequest } from '@playwright/test';
import { Config } from '../../Config';

export type UserRole = 'admin' | 'invalid';

export class Authentication {
    // Test koşumu boyunca alınan geçerli token'ları hafızada tutar
    private static cachedTokens: Partial<Record<UserRole, string>> = {};

    /**
     * Belirtilen rol için Token döndürür.
     * - 'admin': Gerçek API'den token alır ve önbellekte tutar.
     * - 'invalid': Negatif testler (401 Unauthenticated doğrulaması) için geçersiz token döndürür.
     */
    public static async getToken(
        role: UserRole = 'admin',
        apiContext?: APIRequestContext,
        forceRefresh: boolean = false
    ): Promise<string> {
        const normalizedRole = role.toLowerCase() as UserRole;

        // Negatif test senaryosu: 'invalid' istendiyse API'ye gitmeden geçersiz token döndür
        if (normalizedRole === 'invalid') {
            console.log('⚠️ [INVALID] Negatif test için geçersiz token üretildi.');
            return 'invalid_token_12345';
        }

        // 'admin' dışında tanımlı bir rol yoksa hata fırlat
        if (normalizedRole !== 'admin') {
            throw new Error(`Tanımsız kullanıcı rolü: "${role}". Sadece "admin" veya "invalid" kullanılabilir.`);
        }

        // Hafızada varsa ve yenileme istenmediyse doğrudan döndür
        if (!forceRefresh && this.cachedTokens.admin) {
            return this.cachedTokens.admin;
        }

        const isLocalContext = !apiContext;
        const context = apiContext ?? await playwrightRequest.newContext();

        try {
            const response = await context.post(`${Config.baseURL}/api/token`, {
                headers: Config.getDefaultHeaders(),
                data: {
                    email: Config.adminEmail,
                    password: Config.adminPassword,
                }
            });

            const status = response.status();
            const responseBody = await response.json();

            if (!response.ok() || status !== 200) {
                throw new Error(
                    `[ADMIN] Token alınamadı! Status: ${status}, Yanıt: ${JSON.stringify(responseBody)}`
                );
            }

            const token = responseBody?.data?.access_token;
            if (!token) {
                throw new Error('[ADMIN] Yanıtta "data.access_token" bulunamadı!');
            }

            // Token'ı hafızaya kaydet
            this.cachedTokens.admin = token;
            console.log('🔑 [ADMIN] Yeni Token alındı ve önbelleğe kaydedildi.');
            return token;

        } finally {
            if (isLocalContext) {
                await context.dispose();
            }
        }
    }

    /**
     * İhtiyaç halinde önbellekteki token'ları temizler
     */
    public static clearTokens(): void {
        this.cachedTokens = {};
    }
}