import { Page } from "@playwright/test";
import '../config/env';;

export const loginPage = async (page:Page)=>{
    //locators
    const loginLink = page.locator("//a[@href= '#/login']")
    const emailInput = page.getByRole("textbox", {name: 'email'})
    const passwordInput = page.getByRole("textbox", {name: 'password'})
    const loginBtn = page.getByRole("button", {name: 'Login'})
    

    //fns

    const goto= async () =>{
        await page.goto(process.env.uiURL, { waitUntil: 'networkidle' });
    }
    const clickLoginLink = async ()=>{
        loginLink.click()
    }
    const loginUsingUsernameAndPswd = async (username:string, password:string)=>{
        await page.waitForLoadState("networkidle");
        await emailInput.fill(username);
        await passwordInput.fill(password);
        await loginBtn.click();
    }

    return {
        goto, 
        clickLoginLink, 
        loginUsingUsernameAndPswd
    }
}