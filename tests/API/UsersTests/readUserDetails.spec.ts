import {test, expect, Page} from "@playwright/test";
import registerNewUser, {getUserDetails} from '../../../API/user-api';
import generateUser from "../../../Utils/generateUser";
import { User } from "../../../types/users.types";
import {loginPage} from '../../../Pages/LoginPage';
import {HomePage} from '../../../Pages/HomePage';
import {settingsPage} from '../../../Pages/SettingsPage';
import {getUserToken} from '../../../API/auth-api';
import validateAPIRes from "../../../Validation_helpers/validateAPIResponse";
import validateUserResponse from "../../../Validation_helpers/validateUserResponse";
import {deleteUserFromDb} from '../../../db/userFunctions-db'



let userCreated:string;
    let dataGenerated:User;
    let token:string;

test.beforeAll(async ({request})=>{
    userCreated = "user1";
    dataGenerated = await JSON.parse(generateUser(userCreated));
    let res = await registerNewUser(request, JSON.stringify(dataGenerated));
    console.log("In beforeAll function of readUserDetails.spec.ts file");
    await validateAPIRes(res)
    token = await getUserToken(request, JSON.stringify(dataGenerated));

})
test("Read and update User details", async({request, page}, testInfo)=>{
    await test.step("Get user details via API", async ()=>{
        let res = await getUserDetails(request, token)
        await validateAPIRes(res);
        res = await res.json();

        await validateUserResponse(JSON.stringify(dataGenerated), JSON.stringify(res));

    })
    await test.step("Validating User details in UI", async ()=>{
        let LoginPageObj = await loginPage(page);
        await LoginPageObj.goto()
        await LoginPageObj.clickLoginLink()
        await LoginPageObj.loginUsingUsernameAndPswd(dataGenerated.user.email, dataGenerated.user.password)

        let homepageObj = await HomePage(page)
        await homepageObj.validateUserLogin()
        await homepageObj.clickOnUserDropdown()
        await homepageObj.gotoSettings()
        
        let settingsPageObj = await settingsPage(page);
        await settingsPageObj.validateSettingsPageLoad();
        await settingsPageObj.clickUserNameTxtBox(); 
        expect(await settingsPageObj.validateUsername()).toBe(dataGenerated.user.username);
        expect(await settingsPageObj.validateUserEmail()).toBe(dataGenerated.user.email);
        let screenshot = await page.screenshot();
            await testInfo.attach('Read User Details Validation', {
                body: screenshot,
                contentType: 'image/png',
            });
    })

})

test.afterAll(async()=>{
    let res = await deleteUserFromDb(dataGenerated.user.username);
    expect(res?.length).toBe(0)
})