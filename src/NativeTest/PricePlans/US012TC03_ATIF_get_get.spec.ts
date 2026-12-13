import {test, expect} from '@playwright/test';
import {Config} from '../../../Config';
import {Authentication} from '../../utils/Authentication';
import {ApiDataHelper} from "../../utils/ApiDataHelper";

const statusCode: number = 203;
const remark='failed';
const message='There is not ticket for this id.';

test('US012TC01_ATID_get -  "status cod"e= 203 ve "remark"="failed" message="There is not ticket for this id." oldugu dogrulanmali.', async ({request}) => {

    const token = await Authentication.getToken('admin', request);


    const response = await request.get(`${Config.baseURL}/api/pricePlans`, {
        headers: Config.getAuthHeaders(token)
    });


    expect(response.status(), `Status code "${statusCode}" değil!`).toBe(200);
    console.log(`   ✅ Status Code "${statusCode}" doğrulandı.`);

    const responseBody = await response.json();

    expect(responseBody.remark, `Remark "success" değil!`).toBe('success');
    console.log('   ✅ Remark "success" doğrulandı.');

    const minID =ApiDataHelper.getMaxId(responseBody, 'data.id');

    const nonExisitngID=minID+5;


    const nonExisitngIDresponse = await request.get(`${Config.baseURL}/api/pricePlan/${nonExisitngID}`, {
        headers: Config.getAuthHeaders(token)
    });

    const nonExisitngIDresponseBody = await nonExisitngIDresponse.json();

    console.log(nonExisitngIDresponseBody);

    expect(nonExisitngIDresponse.status(), `Status "${statusCode}" degil`).toBe(statusCode);
    console.log(`   ✅ Status Code "${statusCode}" doğrulandı.`);


    expect(nonExisitngIDresponseBody.remark).toBe(remark);
    expect(nonExisitngIDresponseBody.status).toBe(statusCode);
    expect(nonExisitngIDresponseBody.data.message).toBe(message);






});