import {test, expect} from "@playwright/test";
import {getAdminToken} from "./AdminToken.spec";
import {GET} from "./US011TC01_ATIN_get.spec";


test('US012TC01_ATID_get_get --> status code=200 ve remark="success" oldugu dogrulanmali.', async ({request}) => {


    const token = await getAdminToken(request);

    // birinci get sorgusu
    const priceModul = await GET(request, 'api/pricePlans', token);

    expect(priceModul.status(), 'Status 200 değil').toBe(200);

    const priceModulBody = await priceModul.json();

    const idList = priceModulBody.data.map((item: any) => item.id);

    const minID = Math.min(...idList);
    console.log(minID);

    const singePrice= await GET(request, `api/pricePlan/${minID}`, token );

    // status kontlou
    expect(singePrice.status(), 'Status Code degeri 200 degil').toBe(200);

    const singlePriceBody= await singePrice.json();
    console.log(singlePriceBody);

    expect(singlePriceBody.remark,'Remark degeri succes degil').toBe('success');

    console.log('Dogrulama adimlari gecti');

    // degerlerin dogrulanmasi
    expect(singlePriceBody.data.id,'id 28 degil ').toBe(28);

    expect(singlePriceBody.data.creator_id, 'creator_id 1015 degil').toBe(1015);

    expect(singlePriceBody.data.bundle_id, 'bundle_id null degil').toBe(null);

    expect(singlePriceBody.data.translations[0].locale,'').toBe('en');

    // log
    console.log('<==PricePlans min ID deger dogrulama testi basarili==>');

    // get gonderilen id ile donen id degerinin esit oldugunun dogrulanamsi

    expect(singlePriceBody.data.id).toBe(minID);
    const donenID=singlePriceBody.data.id;
    console.log(`Get sorgusu gonderilen "${minID}" id degeri ile "${donenID}" degerleri eşit`);
















});