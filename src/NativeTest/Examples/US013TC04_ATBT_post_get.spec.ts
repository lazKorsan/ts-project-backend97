import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US013TC01_ATBT_post--> statusCode=200, remark="success"; Message="Successfully Added."', async ({request}) => {

    // token alma adimi
    const token = await getAdminToken(request);

    // post body hazirlanmasi
    const data = {
        "title": "Test Price Plans",
        "dateRange": "2024-06-01 - 2024-06-30",
        "discount": 20,
        "capacity": 50,
        "webinar_id": 2002
    };


    // request olusturulmasi
    const priceCreate = await request.post(`${Config.baseURL}/api/addPricePlan`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,

            },
            data: data
        });

    // status controlu
    expect(priceCreate.status()).toBe(200);

    // response json formatina donusturmek
    const priceCreateResponse = await priceCreate.json();


    // dogrulama adimleri
    expect(priceCreateResponse.remark).toBe('success');
    expect(priceCreateResponse.Message).toBe('Successfully Added.');
    console.log('Post dogrulamalari gecti');

    // degerlerin konsola yazdirilmasi

    const addedPricePlansID = 'Added Price Plans ID';


    // islelmeye devam ediyoruz
    console.log(priceCreateResponse[addedPricePlansID]);

    const addedID: number = priceCreateResponse[addedPricePlansID];
    console.log(addedID);


    // get singlePrice

    const singlePrice = await request.get(`${Config.baseURL}/api/pricePlan/${addedID}`, {
        headers: {
            "content-type": "application/json",
            'x-api-key': Config.apiKey,
            'Authorization': `Bearer ${token}`,
        }
    });

    // get sorgusu dogrumu
    expect(singlePrice.status()).toBe(200);

    const singlePriceResponse = await singlePrice.json();
    console.log(singlePriceResponse);

    // id dogrulama adimi
    expect(singlePriceResponse.data.id).toBe(addedID);
    const returnID = singlePriceResponse.data.id;
    console.dir(`Price Plans uretilen ID numarasi ${addedID} degeri ile get sorgusundan donen ID ${returnID} degerleri esittir`)


    console.log('Dogrulamalar gecti');


});