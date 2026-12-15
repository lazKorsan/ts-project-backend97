import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US013TC01_ATINBT_post.--> statusCode=200; remark="success" ;  Message="Successfully Added." oldugu dogrulanmali.', async ({request}) => {

    // token
    // body
    // token
    const token = await getAdminToken(request);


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
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'x-api-key': Config.apiKey,
                'Accept': 'application/json',

            },
            data: data
        }


    );

    expect(pricePost.status()).toBe(200);

    const pricePostBody = await pricePost.json();
    console.log(pricePostBody);

    expect(pricePostBody.remark).toBe('success');
    expect(pricePostBody.Message).toBe('Successfully Added.');

    console.log('Dogrulama adimlari gecti');

    // degerlerin konsola yazdirilmasi
    const addedPricePlansID='Added Price Plans ID';
    const addedPricePalnsTitle='Added Price Plans Title';
    const webinarID='Webinar Id';

    console.dir(pricePostBody[addedPricePlansID]);
    console.dir(pricePostBody[addedPricePalnsTitle]);
    console.dir(pricePostBody[webinarID]);







});

