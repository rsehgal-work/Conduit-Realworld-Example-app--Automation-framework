import { APIRequestContext } from "@playwright/test";
import { hitPostRequest, hitDeleteRequest } from '../Utils/request-helper'
import { type User } from '../types/users.types'
import 'dotenv/config';

export async function loginUser(request: APIRequestContext, user: string) {
    let userJSON: User = JSON.parse(user);
    let headers = JSON.parse('{}')
    try{

        let res = await hitPostRequest(request, process.env.apiURL + '/users/login', JSON.stringify(headers), userJSON)
         return res;
    }
    catch (e){
        console.log("Some Error occured while logging in user: "+ e)
    }
    return '';
}

export async function getUserToken(request: APIRequestContext, user: string) {
    let res = await loginUser(request, user); 
    if(res == ''){
        console.log("Some error occured while fetching the token")
        return null;
    }
    let data = await res.text()
    return await JSON.parse(data).user.token
}
