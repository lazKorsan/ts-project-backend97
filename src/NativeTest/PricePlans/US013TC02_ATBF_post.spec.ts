import {test, expect} from '@playwright/test';

import {Config} from "../../../Config";
import {getAdminToken} from "../Examples/AdminToken.spec";


test('US013TC01_ATINBT_post.--> statusCode=422;  message="The title field is required. (and 3 more errors)"" oldugu dogrulanmali.', async ({request}) => {

    // token
    // body
    // token
    const token = await getAdminToken(request);


    // postSorgusu hazırlama kısmı
    const pricePost = await request.post(`${Config.baseURL}/api/addPricePlan`,

        {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'x-api-key': Config.apiKey,
                'Accept': 'application/json',

            }

        }
    );

    expect(pricePost.status()).toBe(422);

    const pricePostBody = await pricePost.json();
    console.log(pricePostBody);

    // dogrulama adimlari
    expect(pricePostBody.message).toBe('The title field is required. (and 3 more errors)');
    console.log('Message dogrulama adimi gecti');

    expect(pricePostBody.errors.title[0]).toBe('The title field is required.');
    expect(pricePostBody.errors.dateRange[0]).toBe('The date range field is required.');
    expect(pricePostBody.errors.discount[0]).toBe('The discount field is required.');
    expect(pricePostBody.errors.webinar_id[0]).toBe('The webinar id field is required.');

    console.log(' dogrulama adimlari gecti');









});

