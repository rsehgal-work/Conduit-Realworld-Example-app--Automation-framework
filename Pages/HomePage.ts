import { Page } from "@playwright/test";
import 'dotenv/config';

export const HomePage = async (page:Page)=>{
    //locators

    const userDropdown = page.locator('//*[@class = "nav-item dropdown"]')
    const profileLink = page.locator('.dropdown-item:has(.ion-person)')
    const logoutLink = page.locator('.dropdown-item:has(.ion-log-out)')
    const settingsLink = page.locator('.dropdown-item:has(.ion-gear-a)')
    const globalFeedBtn = page.getByRole("button", {name: "Global Feed"})
    const articlePreviewSection = page.locator(".article-preview")
    const yourFeedBtn = page.getByRole("button", {name: "Your Feed"})
    const followedAuthor = async (username)=>{
        return await page.locator(`.author[href= '#/profile/${username}']`)
    }
    const followedUserArticle = async (articleTitle:string) =>{
        return await page.getByRole("heading", {name: articleTitle})
    }

    //fns

    const clickOnUserDropdown = async ()=>{
       await userDropdown.click()
    }
    const checkDisplayOfArticlePreviewSection = async ()=>{
        return await articlePreviewSection.first().isVisible()
    }
    const validateUserLogin = async ()=>{
        return await userDropdown.innerHTML()
    }
    const clickProfile = async ()=>{
        await userDropdown.click()
        await profileLink.click()
    }
    const clickLogoutBtn = async ()=>{
       await logoutLink.click()
    }
    const goToGlobalFeed = async ()=>{
        await globalFeedBtn.click()
    } 
    const goToYourFeed = async ()=>{
        await yourFeedBtn.click()
    }
    const clickFollowedUserInGlobalFeed = async (username)=>{
        await (await followedAuthor(username)).click()
    }
    const validateFollowedUserArticlePresent = async (articleTitle:string)=>{
        return await (await followedUserArticle(articleTitle)).count();
    }
    const validateUserFeedArticleTitle = async (articleTitle: string)=>{
        return await (await followedUserArticle(articleTitle)).innerText()
    }
    const clickFollowedUserInYourFeed = async (articleTitle)=>{
         return await (await followedUserArticle(articleTitle)).click()
    }
    const gotoSettings = async ()=>{
        await settingsLink.click()
    }
    return {
        clickOnUserDropdown, 
        validateUserLogin, 
        clickProfile, 
        clickLogoutBtn, 
        goToGlobalFeed, 
        clickFollowedUserInGlobalFeed, 
        goToYourFeed, 
        validateFollowedUserArticlePresent, 
        validateUserFeedArticleTitle, 
        clickFollowedUserInYourFeed, 
        gotoSettings, 
        checkDisplayOfArticlePreviewSection
    }
}