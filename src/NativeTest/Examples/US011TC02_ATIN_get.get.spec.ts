import {test,expect} from "@playwright/test";
import {getAdminToken} from "./AdminToken.spec";
import {GET} from "./US011TC01_ATIN_get.spec";



const endPoint = 'api/pricePlans';


test('US011TC02_ATIN_get.getTC01 --> api/pricePlan/{randomID} ', async ({request}) => {

    const token = await getAdminToken(request);

    // birinci get sorgusu
    const priceModul = await GET(request, endPoint, token);

    const resBody = await priceModul.json();
    //console.log(resBody);

    // idList alinmasi
    const idList = resBody.data.map((item: any) => item.id);
    //console.dir(idList);

    // randomID  degeri almak
    const idCount = idList.length;
    console.dir(`PricePlans mevcut id sayisi "${idCount}" `);

    // randomIndex sayisi uretilmesi <-sayi araligi id sayisi kadardir->
    const randomIndex = Math.floor(Math.random() * idCount);
    console.dir(`Uretilen index sayisi "${randomIndex}"`);

    // ramdomly ID numarasi
    const selectedID = idList[randomIndex];
    console.dir(`Randomly secilecek id numarasi "${selectedID}"`);

    // ikinci get sorgusu
    const path1='api/pricePlan';
    const path2: number=selectedID;
    const rowPath= `${path1}/${path2}`; // api/pricePlan/id

    const singelPrice= await GET(request, rowPath, token);
    const singelPriceBody= await singelPrice.json();
    console.dir(singelPriceBody);

    // alanKontrolleri
    expect(singelPriceBody.data).toHaveProperty('id');
    expect(singelPriceBody.data).toHaveProperty('creator_id');
    expect(singelPriceBody.data).toHaveProperty('webinar_id');
    expect(singelPriceBody.data).toHaveProperty('bundle_id');
    expect(singelPriceBody.data).toHaveProperty('created_at');
    expect(singelPriceBody.data).toHaveProperty('deleted_at');

    // log
    console.log('Alan kontrol testleri geçti')



















})