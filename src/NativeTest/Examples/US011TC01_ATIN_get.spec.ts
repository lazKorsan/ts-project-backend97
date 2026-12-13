import {test, expect, APIRequestContext} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


const endPoint = 'api/pricePlans';


test('US011TC01_ATIN_get--> statusCode=200 ve remark=success', async ({request}) => {

    // fonksiyonun kullanilabilmesi icin export eklemek gerekir
    const token = await getAdminToken(request);

    const endPoint = 'api/pricePlans';
    const response = await request.get(`${Config.baseURL}/api/${endPoint}`,
        {
            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`, // post sorgusundan gelen token kullanılıyor

            }
        });


    // status testi
    expect(response.status(), 'Status Code 200 degil!').toBe(200);
    console.dir('PricePlans get sorgusu 200 testi geçti');

    // donen yanıtın json formati ile alınmasi
    const responseBody = await response.json();
    // donen yanıtın consola yazilmasi
    console.log(responseBody);

    // reamrk=succes
    expect(responseBody.remark, 'Reamark bilgisi succes degil!').toBe('success');
    console.log('Reamrk testi gecti');


});

export async function GET(request: APIRequestContext, endPoint: string, token: string) {

    const response = await request.get(`${Config.baseURL}/${endPoint}`,
        {
            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`, // post sorgusundan gelen token kullanılıyor

            }
        });


    // status testi
    expect(response.status(), 'Status Code 200 degil!').toBe(200);
    console.dir('PricePlans get sorgusu 200 testi geçti');

    return response;


}

test('PricePlans get sorgusu TC01 ', async ({request}) => {

    const token = await getAdminToken(request);

    const priceModul = await GET(request, endPoint, token);

    const resBody = await priceModul.json();
    console.log(resBody);

    // idList alinmasi
    const idList = resBody.data.map((item: any) => item.id);
    console.dir(idList);

    // minID alinmasi
    const minID = Math.min(...idList);
    console.dir(`PricePlans module şu anki minID degeri "${minID}" `);

    // maxID degeri
    const maxID = Math.max(...idList);
    console.dir(`PricePlans module şu anki maxID degeri "${maxID}"`);

    // olmayan id degeri
    const nonExistingID = Math.max(...idList) + 5;
    console.dir(nonExistingID);




})

test('PricePlans get sorgusu TC02 ', async ({request}) => {

    const token = await getAdminToken(request);

    const priceModul = await GET(request, endPoint, token);

    const resBody = await priceModul.json();
    console.log(resBody);

    // idList alinmasi
    const idList = resBody.data.map((item: any) => item.id);
    console.dir(idList);

    // randomID  degeri almak
    const idCount = idList.length;
    console.dir(`PricePlans mevcut id sayisi "${idCount}" `);

    // randomIndex sayisi uretilmesi <-sayi araligi id sayisi kadardir->
    const randomIndex = Math.floor(Math.random() * idCount);
    console.dir(`Uretilen index sayisi "${randomIndex}"`);

    const selectedID = idList[randomIndex];
    console.dir(`Randomly secilecek id numarasi "${selectedID}"`);


})





























