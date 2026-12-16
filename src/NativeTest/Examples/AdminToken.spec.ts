import {test, expect, request, APIRequest, APIRequestContext} from '@playwright/test';
import {Config} from "../../../Config";
import {Authentication} from "../../utils/Authentication";


test('Admin Token', async ({request}) => {


    const tokenResponse = await request.post(`${Config.baseURL}/api/token`,

        {
            headers: {

                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
            },
            data: {
                'email': Config.adminEmail,
                'password': Config.adminPassword
            }
        });


    expect(tokenResponse.status(), 'Token isteği 200 donmeli').toBe(200);

    const tokenBody = await tokenResponse.json();
    console.log(tokenBody);
    const token = tokenBody.data.access_token;
    console.log('Token: ', token);





});

export async function getAdminToken(request: APIRequestContext): Promise<string> {

    const tokenResponse = await request.post(`${Config.baseURL}/api/token`,

        {
            headers: {

                'Accept': Config.accept,
                'x-api-key': Config.apiKey,
            },
            data: {
                'email': Config.adminEmail,
                'password': Config.adminPassword
            }
        });


    expect(tokenResponse.status(), 'Token isteği 200 donmeli').toBe(200);

    const tokenBody = await tokenResponse.json();
    //console.log(tokenBody);
    const token = tokenBody.data.access_token;
    //console.log('Token: ', token);

    console.dir('Token alma islemi basarili');

    return tokenBody.data.access_token;
}

test('Admin TokenTC02', async ({request}) => {

    const token = await getAdminToken(request);


});

test('Admin TokenTC03', async ({request}) => {


    const token = await Authentication.getToken('admin', request);

    console.dir(token);


});


test('aaa', async ({request}) => {


    const tokenResponse = await request.post(`${Config.baseURL}/api/token`, {
        headers: {},
        data: {}
    })


})


test('aa', async ({request}) => {

    const tokenResponse = await request.post(`${Config.baseURL}/api/token`, {
        headers: {},
        data: {}
    })

})




















