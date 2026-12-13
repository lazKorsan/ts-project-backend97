import {test, expect} from '@playwright/test';
import {Config} from '../../../Config';
import {Authentication} from '../../utils/Authentication';
import {ApiDataHelper} from "../../utils/ApiDataHelper";

test('US012TC01_ATID_get -  status code= 200 ve remark=success oldugu dogrulanmali.', async ({request}) => {

    const token = await Authentication.getToken('admin', request);


    const response = await request.get(`${Config.baseURL}/api/pricePlans`, {
        headers: Config.getAuthHeaders(token)
    });


    expect(response.status(), 'Status code 200 değil!').toBe(200);
    console.log('   ✅ Status Code 200 doğrulandı.');

    const responseBody = await response.json();

    expect(responseBody.remark, 'Remark "success" değil!').toBe('success');
    console.log('   ✅ Remark "success" doğrulandı.');

    const minID =ApiDataHelper.getMinId(responseBody, 'data.id');


    const minIDresponse = await request.get(`${Config.baseURL}/api/pricePlan/${minID}`, {
        headers: Config.getAuthHeaders(token)
    });

    const minResponseBody = await minIDresponse.json();

    console.log(minResponseBody);

    expect(minIDresponse.status(), 'Status 200 degil').toBe(200);
    console.log('   ✅ Status Code 200 doğrulandı.');


    expect(minResponseBody.remark).toBe('success');
    expect(minResponseBody.status).toBe(200);

    // 2. Dinamik ID Eşleşmesi (İstekte gönderdiğimiz minID ile dönen data.id aynı olmalı)
    expect(minResponseBody.data.id).toBe(minID);
    console.dir('istek atılan minId ile responsesan donen id degerleri esit');


});