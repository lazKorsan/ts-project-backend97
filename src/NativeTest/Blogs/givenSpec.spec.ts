import {test, expect, APIRequestContext} from '@playwright/test';
import {Config} from "../../../Config";
import {getAdminToken} from "../Examples/AdminToken.spec";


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

async function getPricePlans(request: APIRequestContext, token: string) {

    const response = await request.get(`${Config.baseURL}/api/pricePlans`,
        {
            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`, // post sorgusundan gelen token kullanılıyor

            }
        });

    expect(response.status(), 'Status Code 200 degil!').toBe(200);
    console.dir('StatusCode 200 testi geçti');

    return response;

}

test('US011TC03--> DataParcing', async ({request}) => {

    const token = await getAdminToken(request);

    const response = await getPricePlans(request, token);

    const responseBody = await response.json();
    console.log(responseBody);

    const idList = responseBody.data.map((item: any) => item.id);
    console.log(idList);

    const idSayisi = idList.length;
    console.log(idSayisi);

    const randomIndex = Math.floor(Math.random() * idSayisi);
    const selectedID = idList[randomIndex];
    console.log('selectedID: ', selectedID);


    const minID = Math.min(...idList);
    console.log('minID: ', minID);

    const maxID = Math.max(...idList);
    console.log(maxID);

    const nonExistingID = Math.max(...idList) + 5;
    console.log(nonExistingID);

})

// const secilenEleman = responseBody.data[randomIndex];
//
// // 1. Sadece alanın var olduğunu doğrular (değeri null veya boş olsa bile geçer)
// expect(secilenEleman).toHaveProperty('id');
//
// // 2. Alanın var olduğunu VE değerinin tanımlı (undefined değil) olduğunu doğrular
// expect(secilenEleman.id).toBeDefined();
//
// // 3. Alanın hem var olduğunu hem de boş/null olmadığını doğrular (En güvenli yöntem)
// expect(secilenEleman.id).toBeTruthy();




