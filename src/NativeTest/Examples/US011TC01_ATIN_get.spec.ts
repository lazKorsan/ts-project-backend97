import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US011TC01_ATIN_get--> statusCode=200 ve remark=success', async ({request}) => {

    // fonksiyonun kullanilabilmesi icin export eklemek gerekir
    const token = await getAdminToken(request);

    const response = await request.get(`${Config.baseURL}/api/pricePlans`,
        {
            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`, // post sorgusundan gelen token kullanılıyor

            }
        });


    // status testi
    expect(response.status(), 'Status Code 200 degil!').toBe(200);
    console.dir('StatusCode 200 testi geçti');

    // donen yanıtın json formati ile alınmasi
    const responseBody = await response.json();
    // donen yanıtın consola yazilmasi
    console.log(responseBody);

    // reamrk=succes
    expect(responseBody.remark, 'Reamark bilgisi succes degil!').toBe('success');
    console.log('Reamrk testi gecti');


});




