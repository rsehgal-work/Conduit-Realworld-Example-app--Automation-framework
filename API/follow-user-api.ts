import { APIRequestContext } from "@playwright/test";
import { hitPostRequest, hitDeleteRequest } from '../Utils/request-helper'
import '../config/env';

export default async function followUser(request:APIRequestContext, username:string, token:string) {
    let url = process.env.apiURL + "/profiles/" + username + "/follow"
    let headers = {
        "Authorization": "Token "+ token
    }
    let res = await hitPostRequest(request, url, JSON.stringify(headers), JSON.stringify({}))
    return res;
}

export async function unfollowUser(request:APIRequestContext, username:string, token:string) {
    let url = process.env.apiURL + "/profiles/" + username + "/follow"
    let headers = {
        "Authorization": "Token "+ token
    }
    let res = await hitDeleteRequest(request, url, JSON.stringify(headers))
    return res;
}