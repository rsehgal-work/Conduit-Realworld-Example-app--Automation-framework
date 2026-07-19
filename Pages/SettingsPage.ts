import { Page } from "@playwright/test";
import 'dotenv/config';

export const settingsPage = async (page:Page)=>{
    //locators 

    const yourSettingsHeading = page.getByRole("heading", {name: "Your Settings"})
    const usernameTxtBox = page.locator("//*[@name ='username']")
    const userBioTxtBox = page.locator("//textarea[@name='bio']")
    const userEmailTxtBox = page.getByRole("textbox", {name: 'Email'})
    const passwordTxtBox = page.getByRole('textbox', {name: "Password"})
    const urlTxtBox = page.locator("//*[@name='image']")

    //fns

    const validateUsername = async ()=>{
        return await usernameTxtBox.getAttribute("value")
    }
    const validateUserBio = async ()=>{
        return await userBioTxtBox.innerHTML()
    }

    const validateUserEmail = async ()=>{
        return await userEmailTxtBox.getAttribute("value")
    }
    const validateSettingsPageLoad = async ()=>{
        await yourSettingsHeading.innerText()
    }
    const clickUserNameTxtBox = async ()=>{
        await usernameTxtBox.click()
    }
    const validateUrlTxtBox = async ()=>{
        return await urlTxtBox.getAttribute("value")
    }
    return{
        validateUsername, 
        validateUserBio, 
        validateUserEmail, 
        validateSettingsPageLoad, 
        clickUserNameTxtBox, 
        validateUrlTxtBox

    }
}