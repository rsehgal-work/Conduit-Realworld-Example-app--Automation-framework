import { expect } from "@playwright/test";
import '../config/env';
import validateArticle from "./validateArticles";

export default async function validateFavArticleRes(expectedArticle:string, actualArticle:string, user:string, expectedFavState:boolean, originalFavCount:number) {
    await validateArticle(expectedArticle, actualArticle)

    expectedArticle = await JSON.parse(expectedArticle)
    actualArticle = await JSON.parse(actualArticle)
    user = await JSON.parse(user)
    expect(actualArticle.article.slug).toEqual(expectedArticle.article.slug)
    expect(actualArticle.article.author.username).toBe(user.user.username)
    expect(actualArticle.article.favorited).toBe(expectedFavState)
    expect(actualArticle.article.favoritesCount).toBe(originalFavCount)
    
}