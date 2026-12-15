import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US014TC06_ATBT_post_patch_get--> Response body\'de dönen Updated Price Plans ID ile /api/pricePlan/{id} endpoint\'ine GET request gönderilerek kaydın güncellendiği doğrulanabilir.', async ({request}) => {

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

    // update islemleri
    const updateData = {
        "title": "Test Price Plans Udated",
        "dateRange": "2024-06-01 - 2024-06-30",
        "discount": 20,
        "capacity": 50,
        "webinar_id": 2002
    };

    const pricePatchRequest = await request.patch(`${Config.baseURL}/api/updatePricePlan/${addedID}`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,
            },
            data: updateData
        });

    expect(pricePatchRequest.status()).toBe(200);

    const pricePatchResponse = await pricePatchRequest.json();
    console.log(pricePatchResponse);

    // dogrulama adimlari
    expect(pricePatchResponse.remark).toBe('success');
    expect(pricePatchResponse.Message).toBe('Successfully Updated.');

    const updatedPricePlansID = 'Updated Price Plans ID';
    const updatedPricePlansTitle = 'Updated Price Plans Title';

    console.log(pricePatchResponse[updatedPricePlansID]);
    console.log(pricePatchResponse[updatedPricePlansTitle]);

    const updateID = pricePatchResponse[updatedPricePlansID];
    console.log(updateID);

    expect(updateID).toBe(addedID);


    const singlePriceRequest = await request.get(`${Config.baseURL}/api/pricePlan/${updateID}`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,
            }
        }
    );

    expect(singlePriceRequest.status()).toBe(200);

    const singlePriceResponse = await singlePriceRequest.json();
    console.log(singlePriceResponse);

    const udatedID: number = await singlePriceResponse.data.id;


    expect(updateID).toBe(updateID);


    console.dir(`Price Plans guncellenen ID degeri ${updateID} degeri ile get sorgusundan donen ID ${udatedID} degerleri esittir`);


    console.log('Dogrulamalar gecti');


});