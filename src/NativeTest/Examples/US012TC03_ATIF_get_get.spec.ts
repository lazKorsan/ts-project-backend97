import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {GET} from "./US011TC01_ATIN_get.spec";
import {Config} from "../../../Config";


test('US012TC03_ATIF_get_get--> statusCode=203, remark=failed, message= "There is not ticket for this id."', async ({request}) => {

    const token = await getAdminToken(request);

    const priceModul = await GET(request, 'api/pricePlans', token);

    expect(priceModul.status()).toBe(200);

    const priceModulBody = await priceModul.json();

    const idList = await priceModulBody.data.map((item: any) => item.id);
    // console.log(idList);

    const maxID = Math.max(...idList);
    console.log(maxID);

    const nonExistingID = maxID + 5;

    // ikinci get sorgusu

    const singlePrice = await request.get(`${Config.baseURL}/api/pricePlan/${nonExistingID}`, {

            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,

            }

        }
    );

    expect(singlePrice.status()).toBe(203);

    const singlePriceBody = await singlePrice.json();
    console.log(singlePriceBody);

    expect(singlePriceBody.remark).toBe('failed');

    expect(singlePriceBody.data.message).toBe('There is not ticket for this id.');

    // log
    console.log('Negative Test dogrulama adimlari gecti');


});
test('US012TC03_A2_ATIF_get_get--> statusCode=203, remark=failed, message= ""No id."', async ({request}) => {

    const token = await getAdminToken(request);

    const singlePrice = await request.get(`${Config.baseURL}/api/pricePlan/`, {

            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,

            }

        }
    );

    expect(singlePrice.status()).toBe(203);

    const singlePriceBody = await singlePrice.json();
    console.log(singlePriceBody);

    expect(singlePriceBody.remark).toBe('failed');

    expect(singlePriceBody.data.message).toBe('No id');

    // log
    console.log('Negative Test dogrulama adimlari gecti');


});