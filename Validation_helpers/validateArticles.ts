import { expect } from "@playwright/test";
import '../config/env';

export default async function validateArticle(expectedArticle:string, actualArticle:string) {
    expectedArticle = await JSON.parse(expectedArticle)
    actualArticle = await JSON.parse(actualArticle)
    
    expect(actualArticle.article.title).toEqual(expectedArticle.article.title)
    expect(actualArticle.article.description).toEqual(expectedArticle.article.description)
    expect(actualArticle.article.body).toEqual(expectedArticle.article.body)
    let expectedTagList = expectedArticle.article.tagList.sort()
    let actualTagList = actualArticle.article.tagList.sort()
    expect(actualTagList).toEqual(expectedTagList)
}