import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";


test('US013TC01_ATBT_post--> statusCode=200, remark="success"; Message="Successfully Added."', async ({request}) => {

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
    const priceCreateResponse=await priceCreate.json();
    console.log(priceCreateResponse);

    // dogrulama adimleri
    expect(priceCreateResponse.remark).toBe('success');
    expect(priceCreateResponse.Message).toBe('Successfully Added.');
    console.log('Post dogrulamalari gecti');

    // degerlerin konsola yazdirilmasi

    const addedPricePlansID='Added Price Plans ID';
    const addedPricePlansTitle='Added Price Plans Title';
    const webinarID='Webinar Id';

    // islelmeye devam ediyoruz
    console.log(priceCreateResponse[addedPricePlansID]);

    const addedID :number=priceCreateResponse[addedPricePlansID];
    console.log(addedID);


    //

    console.log(priceCreateResponse[addedPricePlansTitle]);
    console.log(priceCreateResponse[webinarID]);

    console.log('Dogrulamalar gecti')





























});