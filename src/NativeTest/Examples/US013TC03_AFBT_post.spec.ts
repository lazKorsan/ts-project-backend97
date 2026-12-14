import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US013TC01_ATINBT_post.--> statusCode=401; Message="Unauthenticated." oldugu dogrulanmali.', async ({request}) => {

    // admin false
    // token
    // body
    // token



    // post hazirlama
    const data={
        "title":"Test Price Plans",
        "dateRange":"2024-06-01 - 2024-06-30",
        "discount":20,
        "capacity":50,
        "webinar_id":2002
    };


    // postSorgusu hazırlama kısmı
    const pricePost= await request.post(`${Config.baseURL}/api/addPricePlan`,

        {
            headers: {

                'Content-Type': 'application/json',
                'x-api-key': Config.apiKey,
                'Accept': 'application/json',

            },
            data: data
        }


    );

    expect(pricePost.status()).toBe(401);

    const response = await pricePost.json();
    console.log(response);

    expect(response.message).toBe('Unauthenticated.');

    console.log('Nagative test dogrulama adimlari gecti');









});

