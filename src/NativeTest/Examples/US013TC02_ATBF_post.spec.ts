import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US013TC02_ATBF_post--> statusCode=422, message=The title field is required. (and 3 more errors)" oldugu dogrulanmali', async ({request}) => {

    // ADMİN true
    // body false
    // statusCode 422
    // message The title field is required. (and 3 more errors)
    // token alma adimi
    const token = await getAdminToken(request);

    // post body hazirlanmasi



    // request olusturulmasi
    const priceCreate = await request.post(`${Config.baseURL}/api/addPricePlan`,

        {
            headers: {
                "content-type": "application/json",
                'x-api-key': Config.apiKey,
                'Authorization': `Bearer ${token}`,

            },

        });

    // status controlu
    expect(priceCreate.status()).toBe(422);

    // response json formatina donusturmek
    const priceCreateResponse=await priceCreate.json();
    console.log(priceCreateResponse);

    expect(priceCreateResponse.message).toBe('The title field is required. (and 3 more errors)');

    expect(priceCreateResponse.errors.title[0]).toBe('The title field is required.');

    expect(priceCreateResponse.errors.dateRange[0]).toBe('The date range field is required.');

    expect(priceCreateResponse.errors.discount[0]).toBe('The discount field is required.');

    expect(priceCreateResponse.errors.webinar_id[0]).toBe('The webinar id field is required.');

    // dogrulama adimleri


    console.dir('<==Dogrulamalar gecti==>');





























});