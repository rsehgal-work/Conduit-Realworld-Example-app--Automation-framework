import { Page, expect } from "@playwright/test";
import '../config/env';
export const ArticlesPage = async (page: Page, articleTitle : string)=>{
    // locators
        const articleTitleElem = page.getByRole('heading', {name: articleTitle})
        const articleDescElem =  page.locator("//*[@class = 'row article-content']/div/p")
        const articleTagList = page.locator('.tag-list>li')
        const commentElem = (commentBody: string) =>{
            return page.locator(`//*[contains(text(), "${commentBody}")]`);
        }
        
    // fns 
    const validateArticleTitle = async ()=>{
        return await articleTitleElem.innerText()
    }
    const validateArticleBody = async ()=>{
        return await articleDescElem.innerText()
    }
    const validateArticleTags = async () =>{
       let tagList = await articleTagList.allTextContents()
       return tagList
    }
    const validateCommentBody = async (commentBody: string)=>{
        let comment = commentElem(commentBody);
        return await comment.innerText();
    }
    const returnCommentCount = async (commentBody:string)=>{
        let comment = commentElem(commentBody);
        return comment.count();

    }

    
    return{
        validateArticleTitle, 
        validateArticleBody, 
        validateArticleTags, 
        validateCommentBody, 
        returnCommentCount
    }

}