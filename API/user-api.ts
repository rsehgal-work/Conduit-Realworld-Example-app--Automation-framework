import { APIRequestContext } from "@playwright/test";
import { hitPostRequest, hitDeleteRequest, hitGetRequest, hitPutRequest } from '../Utils/request-helper'
import { type User } from '../types/users.types'
import 'dotenv/config';

export default async function registerNewUser(request: APIRequestContext, user: string) {
    let dataGenerated = await JSON.parse(user);
    let userDetails: User = dataGenerated;
    let headers = JSON.parse('{}')
    try{
        let res = await hitPostRequest(request, process.env.apiURL + '/users', JSON.stringify(headers), userDetails);
        return res;

    }catch (e){
        console.log("Some error occured while registering user: "+ e)
    }
}

export async function loginUser(request: APIRequestContext, user: string) {
    let userJSON: User = JSON.parse(user);
    let headers = JSON.parse('{}')
    try{

        let res = await hitPostRequest(request, process.env.apiURL + '/users/login', headers, userJSON)
         return res;
    }
    catch (e){
        console.log("Some Error occured while logging in user: "+ e)
    }
}

export async function getUserDetails(request:APIRequestContext, token:string) {

    let headers = {
        "Authorization": "Bearer " + token
    }
    let url = process.env.apiURL + "/user"
    let res = await hitGetRequest(request, url, JSON.stringify(headers))
    return res; 
}

export async function updateUserDetails(request:APIRequestContext, token:string, updateUserDetails:string) {
    let headers = {
        "Authorization": "Bearer " + token
    }
    let url = process.env.apiURL + "/user"

    let res = await hitPutRequest(request, url, JSON.stringify(headers), updateUserDetails)
    return res; 
}
