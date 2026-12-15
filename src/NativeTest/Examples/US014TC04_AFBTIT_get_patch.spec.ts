import {expect, test} from "@playwright/test";
import {getAdminToken} from "./AdminToken.spec";
import {GET} from "./US011TC01_ATIN_get.spec";
import {Config} from "../../../Config";

const endPoint = 'api/pricePlans';
test('US014TC03_ATBTIF_get_patch --> statusCode=401, message="Unauthenticated" oldugu dogrulanmali ', async ({request}) => {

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

    // todo PATCH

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

            },
            data: updateData
        });

    expect(pricePatchRequest.status()).toBe(401);

    const pricePatchResponse = await pricePatchRequest.json();
    console.log(pricePatchResponse);

    // reamrk


    // data message dogrulamasi
   expect(pricePatchResponse.message).toBe('Unauthenticated.');

    console.log('Dogrulamalar gecti');


});