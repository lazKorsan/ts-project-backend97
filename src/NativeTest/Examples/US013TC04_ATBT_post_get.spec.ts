import {test, expect} from '@playwright/test';
import {getAdminToken} from "./AdminToken.spec";
import {Config} from "../../../Config";
import {GET} from "./US011TC01_ATIN_get.spec";


test('US013TC04_ATBT_post_get-->dönen Added Price Plans ID ile /api/pricePlan/{id} endpoint\'ine GET request gönderilerek kayıt oluşturulduğu doğrulanabilir.)', async ({request}) => {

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

    const addedID: number =pricePostBody[addedPricePlansID];

    // GET sorgusu gonderme adimlari
    const singlePrice= await GET(request, `api/pricePlan/${addedID}`, token );

    expect(singlePrice.status()).toBe(200);

    const response = await singlePrice.json();
    console.log(response);

    const retturnID=response.data.id;

    expect(response.data.id).toBe(addedID);
    console.log(`Post sorgusu ile uretilen ${addedID} degeri ile get sorgusundan donen ID degeri ${retturnID} esit`);









































});

