import { APIRequestContext } from '@playwright/test';
import {hitGetRequest, hitPostRequest, hitPutRequest, hitDeleteRequest} from '../Utils/request-helper'
import 'dotenv/config';


export default async function createArticle(request:APIRequestContext , articleData: string, token:string) {
    let requestHeaders = {
        "Authorization": "Bearer "+ token
    }
    let res = await hitPostRequest(request, process.env.apiURL + '/articles', JSON.stringify(requestHeaders), JSON.parse(articleData))
    return res;
}

export async function getArticleDetails(request: APIRequestContext, articleDetails: string) {
    let articleJSON = JSON.parse(articleDetails)
    let articleSlug = articleJSON.article.slug
    let url = process.env.apiURL + '/articles/' + articleSlug
    let res = await hitGetRequest(
        request, 
        url, 
        JSON.stringify('{}')
    )
    return res
}

export async function updateArticle(request: APIRequestContext, token: string, articleDetails: string, updatedArticleData: string) {
       let requestHeaders = {
        "Authorization": "Bearer "+ token
       }
    let articleJSON = JSON.parse(articleDetails)
    let articleSlug = articleJSON.article.slug
    let url = process.env.apiURL + '/articles/' + articleSlug
    let res = await hitPutRequest(
        request, 
        url, 
        JSON.stringify(requestHeaders), 
        JSON.parse(updatedArticleData)
    )
    return res
}

export async function deleteArticle(request: APIRequestContext, token: string, articleSlug: string) {
    let headers = {
        "Authorization": "Token "+ token
    }
    let url = process.env.apiURL + '/articles/' + articleSlug
    let res = await hitDeleteRequest(request, url, JSON.stringify(headers))
    return res;
}
