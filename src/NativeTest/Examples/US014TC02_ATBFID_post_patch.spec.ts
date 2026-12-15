import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US014TC02_ATBFID_post--> statusCode=203, remark="failed"; message="There is no information to update."', async ({request}) => {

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


    // todo PATCH

    // update islemleri


    const pricePatchRequest = await request.patch(`${Config.baseURL}/api/updatePricePlan/${addedID}`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,
            },

        });

    expect(pricePatchRequest.status()).toBe(203);

    const pricePatchResponse = await pricePatchRequest.json();
    console.log(pricePatchResponse);

    // dogrulama adimlari
    expect(pricePatchResponse.remark).toBe('failed');

    // message
    expect(pricePatchResponse.message).toBe('There is no information to update.');

    console.log('Dogrulamalar gecti');




});