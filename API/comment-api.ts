import { APIRequestContext } from '@playwright/test';
import {hitGetRequest, hitPostRequest, hitPutRequest, hitDeleteRequest} from '../Utils/request-helper'
import '../config/env';

export default async function createComment(request:APIRequestContext, userToken:string, articleSlug: string, commentData: string) {
    let headers = {
        "Authorization": "Bearer "+ userToken
    }
    let url = process.env.apiURL + '/articles/'+ articleSlug + "/comments"
    commentData = JSON.parse(commentData)
    let commentRes = await hitPostRequest(request, url, JSON.stringify(headers), commentData);

    return commentRes;
    
}

export async function deleteComment(request: APIRequestContext, token: string, articleSlug:string, commentId: number) {
       let requestHeaders = {
        "Authorization": "Bearer "+ token
       }

    let url = process.env.apiURL + '/articles/' + articleSlug + "/comments/" + commentId
    let res = await hitDeleteRequest(
        request, 
        url, 
        JSON.stringify(requestHeaders)
    )
    return res
}

export async function getComment(request: APIRequestContext, articleDetails:string) {
    let articleSlug = JSON.parse(articleDetails).article.slug

    let url = process.env.apiURL + '/articles/' + articleSlug + "/comments"
    let res = await hitGetRequest(
        request, 
        url, 
        JSON.stringify('{}')
    )
    return res
}