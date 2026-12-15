import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US013TC01_ATBT_post--> statusCode=401, ; message="Unauthenticated."', async ({request}) => {

    // admin false
    // body true
    // satatusCode=401
    // message dogrulamasi
    // token alma adimi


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
            },
            data: data
        });

    // status controlu
    expect(priceCreate.status()).toBe(401);

    // response json formatina donusturmek
    const priceCreateResponse=await priceCreate.json();
    console.log(priceCreateResponse);

    expect(priceCreateResponse.message).toBe('Unauthenticated.');



    console.dir('<==Dogrulamalar gecti==>');



});