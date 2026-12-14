import {test, expect} from '@playwright/test'
import {Config} from "../../../Config";


test('US011TC03_AFIN_get--> status code=401 ve message="Unauthenticated." oldugu dogrulanmali.', async ({request}) => {


    const response = await request.get(`${Config.baseURL}/api/pricePlans`,

        {
            headers: {
                'Accept': Config.accept,
                'x-api-key': Config.apiKey,

            }
        }
    );

    expect(response.status(), 'Status code 401 degil').toBe(401);

    const resBody= await response.json();
    console.log(resBody);

    expect(resBody.message).toBe('Unauthenticated.');


    console.log('Negative Test adimlari geçti');









});