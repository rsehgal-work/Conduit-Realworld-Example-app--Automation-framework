import { Page, expect } from "@playwright/test";
import '../config/env';

export const userProfilePage = async (page: Page, articleTitle: string) => {
    //locators
    const articlesSection = page.getByRole('link', { name: 'My Articles' })
    const articleCreated = page.getByRole('heading', { name: articleTitle })
    const articleDesc = page.locator('.preview-link>p')
    const articleTitleElem = page.getByRole('heading', {name: articleTitle})
    const favArticleSection = page.getByRole("link", {name: 'Favorited Articles'})
    const articleFavSection = async (articleSlug: string)=>{
            return page.locator(':has(+ [href="#/article/' + articleSlug+ '"])>button')
        }
        const articleFavCount = async (articleSlug: string)=>{
            return page.locator(':has(+ [href="#/article/' + articleSlug+ '"])>button>.counter')
        }


    //fns
    const validateArticleTitle = async ()=>{
        return await articleTitleElem.innerText()
    }
    const clickArticlesSection = async () => {
        await articlesSection.click()
    }
    const clickCreatedArticle = async () => {
        await articleCreated.click()
    }
    const validateArticleDesc = async () => {
       return await articleDesc.innerText()
    }
    const validateArticleCountByTitle = async ()=>{
        return articleCreated.count();
    }
    const clickFavSection = async ()=>{
        await favArticleSection.click()
    }
    const validateArticleFavCount = async (articleSlug:string)=>{
        let elem = await articleFavCount(articleSlug);
        let favCount = await elem.innerText();
        const match = favCount.match(/\(\s*(.*?)\s*\)/);
        let countValue = 0
        if (match) {
            countValue = Number(match[1]); 
        }
            return countValue
    }
    const validateArticleFavouritedByUser = async (articleSlug:string)=>{
        let classList = (await articleFavSection(articleSlug)).getAttribute("class"); 
        return classList
    }
    const validateFavArticleCount = async (articleSlug:string)=>{
        return (await articleFavSection(articleSlug)).count()
    }

    return {
        clickArticlesSection,
        clickCreatedArticle,
        validateArticleDesc, 
        validateArticleCountByTitle, 
        clickFavSection, 
        validateArticleFavouritedByUser, 
        validateArticleFavCount, 
        validateArticleTitle, 
        validateFavArticleCount
    }
}