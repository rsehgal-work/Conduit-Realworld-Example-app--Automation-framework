import { APIRequestContext } from "@playwright/test";
import { hitPostRequest, hitDeleteRequest } from '../Utils/request-helper'
import '../config/env';

export default async function favArticle(request:APIRequestContext, articleSlug:string, token:string) {
    let url = process.env.apiURL + "/articles/" + articleSlug + "/favorite"
    let headers = {
        "Authorization": "Token "+ token
    }
    let res = await hitPostRequest(request, url, JSON.stringify(headers), JSON.stringify({}))
    return res;
}

export async function unfavArticle(request:APIRequestContext, articleSlug:string, token:string) {
    let url = process.env.apiURL + "/articles/" + articleSlug + "/favorite"
    let headers = {
        "Authorization": "Token "+ token
    }
    let res = await hitDeleteRequest(request, url, JSON.stringify(headers))
    return res;
}