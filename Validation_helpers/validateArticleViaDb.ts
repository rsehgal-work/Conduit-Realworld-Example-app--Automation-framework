import { expect } from "@playwright/test";
import '../config/env';

export default async function validateArticleviaDb(expectedArticle:string, actualArticle:string) {
    expectedArticle = await JSON.parse(expectedArticle)
    actualArticle = await JSON.parse(actualArticle)
    
    expect(actualArticle.title).toEqual(expectedArticle.article.title)
    expect(actualArticle.description).toEqual(expectedArticle.article.description)
    expect(actualArticle.body).toEqual(expectedArticle.article.body)
}