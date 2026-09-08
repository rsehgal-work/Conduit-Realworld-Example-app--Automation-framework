import { Page, expect } from "@playwright/test";
import '../config/env';

export const UserPage = async (page: Page, username : string)=>{
    // locators
    const usernameHeading = page.getByRole("heading", {name: username })
    const followUserButton = page.locator(`//*[contains(text(), '${username}')]/following-sibling::button`)
    const homePageBtn = page.locator("//a[text() = 'conduit' and @href = '#/' and @class = 'navbar-brand']")



    //fns
    const validateUsername = async ()=>{
        return await usernameHeading.innerText()
    }
    const validateUserFollow = async ()=>{
        return await followUserButton.innerText();

    }
    const goToHomepage = async ()=>{
        await homePageBtn.click()
    }
    return{
        validateUsername, 
        validateUserFollow, 
        goToHomepage
    }
}