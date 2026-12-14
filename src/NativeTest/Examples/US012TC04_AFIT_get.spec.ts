import {expect, test} from "@playwright/test";
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US012TC03_A2_ATIF_get_get--> statusCode=401, message= ""Unauthenticated"', async ({request}) => {

    const token = await getAdminToken(request);

    const singlePrice = await request.get(`${Config.baseURL}/api/pricePlan/1`, {

            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,


            }

        }
    );

    expect(singlePrice.status()).toBe(401);

    const singlePriceBody = await singlePrice.json();
    console.log(singlePriceBody);



    expect(singlePriceBody.message).toBe('Unauthenticated.');

    // log
    console.log('Negative Test dogrulama adimlari gecti');


});