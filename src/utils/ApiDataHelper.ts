export class ApiDataHelper {

    /**
     * Verilen JSON gövdesinden nokta notasyonuna göre (ör: "data.id" veya "data.items.id")
     * sayısal ID listesini çıkarır.
     */
    public static extractIds(responseBody: any, jsonPathExpression: string): number[] {
        const parts = jsonPathExpression.split('.');
        const fieldKey = parts.pop()!; // Son eleman alan adıdır (ör: "id")

        // Kalan parçalar üzerinden diziye ulaş (ör: "data" veya "data.items")
        let target: any = responseBody;
        for (const part of parts) {
            target = target?.[part];
        }

        // Eğer yol verilmediyse ve doğrudan "id" yazıldıysa varsayılan olarak responseBody.data'ya bak
        if (parts.length === 0) {
            target = responseBody?.data;
        }

        if (!Array.isArray(target)) {
            throw new Error(`❌ HATA: "${jsonPathExpression}" yolu bir dizi (Array) döndürmedi! Gelen tip: ${typeof target}`);
        }

        const ids = target
            .map((item: any) => Number(item?.[fieldKey]))
            .filter((id: number) => !isNaN(id));

        if (ids.length === 0) {
            throw new Error(`❌ HATA: "${jsonPathExpression}" içinde geçerli sayısal ID bulunamadı!`);
        }

        return ids;
    }

    /**
     * Listedeki en küçük ID değerini döndürür.
     */
    public static getMinId(responseBody: any, jsonPathExpression: string): number {
        const ids = this.extractIds(responseBody, jsonPathExpression);
        return Math.min(...ids);
    }

    /**
     * Listedeki en büyük ID değerini döndürür.
     */
    public static getMaxId(responseBody: any, jsonPathExpression: string): number {
        const ids = this.extractIds(responseBody, jsonPathExpression);
        return Math.max(...ids);
    }

    /**
     * Listedeki en büyük ID değerine offset (varsayılan +5) ekleyerek sistemde olmayan ID üretir.
     */
    public static generateNonExistingId(responseBody: any, jsonPathExpression: string, offset: number = 5): number {
        return this.getMaxId(responseBody, jsonPathExpression) + offset;
    }

    /**
     * Path içindeki {minID}, {maxID}, {nonExistingID} gibi placeholder'ları World değişkenleriyle değiştirir.
     */
    public static resolvePathPlaceholders(path: string, worldContext: Record<string, any>): string {
        const resolved = path.replace(/\{([^}]+)\}/g, (match, key) => {
            // Büyük/küçük harf duyarsız eşleştirme (nonExtensionsID yazım hatasını da yakalar)
            const normalizedKey = key.toLowerCase() === 'nonextensionsid' ? 'nonexistingid' : key.toLowerCase();
            const foundKey = Object.keys(worldContext).find(k => k.toLowerCase() === normalizedKey);

            if (foundKey && worldContext[foundKey] !== undefined && worldContext[foundKey] !== null) {
                return String(worldContext[foundKey]);
            }
            return match; // Bulunamazsa olduğu gibi bırak ki aşağıdaki kontrol yakalasın
        });

        if (resolved.includes('undefined') || resolved.includes('{')) {
            throw new Error(
                `❌ HATA: Path içindeki placeholder değeri bulunamadı! Gelen Path: "${path}", Çözümlenen: "${resolved}". Önceki adımların çalıştığından emin olun.`
            );
        }

        return resolved.startsWith('/') ? resolved : `/${resolved}`;
    }
}