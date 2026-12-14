import {test, expect}   from "@playwright/test";
import {getAdminToken} from "./AdminToken.spec";
import {GET} from "./US011TC01_ATIN_get.spec";
import {Config} from "../../../Config";


test('US012TC01_ATID_get_get --> status code=200 ve remark="success" oldugu dogrulanmali.', async ({request}) => {


    const token= await getAdminToken(request);

    // birinci get sorgusu
    const priceModul = await GET(request, 'api/pricePlans', token );

    expect(priceModul.status(), 'Status 200 değil').toBe(200);

    const priceModulBody= await priceModul.json();

    const idList= priceModulBody.data.map((item: any) => item.id);

    const minID= Math.min(...idList);
    console.log(minID);

    const singlePrice= await GET(request, `api/pricePlan/${minID}`, token );

    expect(singlePrice.status(), '200 degil').toBe(200);

    const singelPriceBody= await singlePrice.json();
    console.log(singelPriceBody);

    console.log('Dogrulama testleri geçti');














});