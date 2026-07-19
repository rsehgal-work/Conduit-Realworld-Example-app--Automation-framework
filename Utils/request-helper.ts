import { type APIRequestContext } from '@playwright/test';

async function insertDefaultHeaders(headers: JSON) {
    let defaultHeaders = {
        "Content-Type": "Application/JSON"
    }
    let mergedHeaders = {
        ...defaultHeaders, ...headers
    }
    return JSON.stringify(mergedHeaders);
}


export async function hitPostRequest<T>(request: APIRequestContext, url: string, headers:string, paramters: T) {
    let updatedHeaders = await insertDefaultHeaders(JSON.parse(headers));

    let res = await request.post(
        url,
        {
            data: paramters,
            headers: JSON.parse(updatedHeaders)

        }
    )
    return res;
}

export async function hitDeleteRequest(request: APIRequestContext, url: string, headers: string) {

    let updatedHeaders = await insertDefaultHeaders(JSON.parse(headers));
    let res= await request.delete(
        url,
        {
            headers: JSON.parse(updatedHeaders)

        }
    )
    return res;
}

export async function hitGetRequest(request:APIRequestContext, url: string, headers: string) {
    let updatedHeaders = await insertDefaultHeaders(JSON.parse(headers))

    let res = await request.get(
        url, 
        {
            headers: JSON.parse(updatedHeaders)
        }
    )

    return res
}

export async function hitPutRequest<T>(request: APIRequestContext, url: string, headers:string, paramters: T) {
    let updatedHeaders = await insertDefaultHeaders(JSON.parse(headers));
    let res = await request.put(
        url,
        {
            data: paramters,
            headers: JSON.parse(updatedHeaders)

        }
    )
    return res;
}