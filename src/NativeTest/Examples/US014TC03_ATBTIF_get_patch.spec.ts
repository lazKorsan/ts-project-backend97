import {expect, test} from "@playwright/test";
import {getAdminToken} from "./AdminToken.spec";
import {GET} from "./US011TC01_ATIN_get.spec";
import {Config} from "../../../Config";


const endPoint = 'api/pricePlans';
test('US014TC03_ATBTIF_get_patch --> statusCode=203, remark="failed", message="There is not ticket for this id" oldugu dogrulanmali ', async ({request}) => {

    const token = await getAdminToken(request);

    const priceModul = await GET(request, endPoint, token);

    const resBody = await priceModul.json();
    //console.log(resBody);

    // idList alinmasi
    const idList = resBody.data.map((item: any) => item.id);
    //console.dir(idList);


    // olmayan id degeri
    const nonExistingID = Math.max(...idList) + 5;
    console.dir(nonExistingID);


    const updateData = {
        "title": "Test Price Plans Udated",
        "dateRange": "2024-06-01 - 2024-06-30",
        "discount": 20,
        "capacity": 50,
        "webinar_id": 2002
    };

    const pricePatchRequest = await request.patch(`${Config.baseURL}/api/updatePricePlan/${nonExistingID}`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,
            },
            data: updateData
        });

    expect(pricePatchRequest.status()).toBe(203);

    const pricePatchResponse = await pricePatchRequest.json();
    console.log(pricePatchResponse);

    // reamrk
    expect(pricePatchResponse.remark).toBe('failed');

    // data message dogrulamasi
    expect(pricePatchResponse.data.message).toBe('There is not ticket for this id.');

    console.log('Dogrulamalar gecti');


});
test('US014TC03_A2_ATBTIF_get_patch --> statusCode=203, remark="failed", message="No id" oldugu dogrulanmali ', async ({request}) => {

    const token = await getAdminToken(request);




    const updateData = {
        "title": "Test Price Plans Udated",
        "dateRange": "2024-06-01 - 2024-06-30",
        "discount": 20,
        "capacity": 50,
        "webinar_id": 2002
    };

    const pricePatchRequest = await request.patch(`${Config.baseURL}/api/updatePricePlan/`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,
            },
            data: updateData
        });

    expect(pricePatchRequest.status()).toBe(203);

    const pricePatchResponse = await pricePatchRequest.json();
    console.log(pricePatchResponse);

    // reamrk
    expect(pricePatchResponse.remark).toBe('failed');

    // data message dogrulamasi
    expect(pricePatchResponse.data.message).toBe('No id');

    console.log('Dogrulamalar gecti');


})