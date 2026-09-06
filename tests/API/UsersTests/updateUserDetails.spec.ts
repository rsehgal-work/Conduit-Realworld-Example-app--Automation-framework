import {test, expect} from "@playwright/test";
import registerNewUser, {updateUserDetails} from '../../../API/user-api';
import generateUser from "../../../Utils/generateUser";
import {deleteUserFromDb, getUserByUsername} from '../../../db/userFunctions-db'
import { User } from "../../../types/users.types";
import {loginPage} from '../../../Pages/LoginPage';
import {HomePage} from '../../../Pages/HomePage';
import {settingsPage} from '../../../Pages/SettingsPage';
import {getUserToken} from '../../../API/auth-api';
import validateAPIRes from "../../../Validation_helpers/validateAPIResponse";
import validateUserResponse from "../../../Validation_helpers/validateUserResponse";
import {faker} from '@faker-js/faker' ;
import validateUserResponseViaDb from "../../../Validation_helpers/validateUserResponseViaDb";



let userCreated:string;
    let dataGenerated:User;
    let token:string;
    let updatedUserDetails;

test.beforeAll(async ({request})=>{
    userCreated = "user1";
    dataGenerated = await JSON.parse(generateUser(userCreated));
    let res = await registerNewUser(request, JSON.stringify(dataGenerated));
    await validateAPIRes(res)
    token = await getUserToken(request, JSON.stringify(dataGenerated));

})

test("Update User details and validate its details", async({request, page}, testInfo)=>{
    await test.step("Update user details via API", async ()=>{
        updatedUserDetails = {
            user:{
                "bio": faker.lorem.words({min: 4, max: 4}), 
                "image": faker.image.avatar(), 
                "email": dataGenerated.user.email, 
                "password": "user1",
            }
        }
        let res = await updateUserDetails(request, token, updatedUserDetails)
        await validateAPIRes(res);
        res = await res.json();

        await validateUserResponse(JSON.stringify(dataGenerated), JSON.stringify(res));
    })

    await test.step("Validate updated user via db", async ()=>{
        let res = await JSON.parse(await getUserByUsername(dataGenerated.user.username));
        await validateUserResponseViaDb(JSON.stringify(updatedUserDetails), JSON.stringify(res), dataGenerated.user.username)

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
        expect(await settingsPageObj.validateUserBio()).toBe(updatedUserDetails.user.bio);
        expect(await settingsPageObj.validateUrlTxtBox()).toBe(updatedUserDetails.user.image)
        let screenshot = await page.screenshot();
        await testInfo.attach('Update User Details Validation', {
            body: screenshot,
            contentType: 'image/png',
        });
    })

})

test.afterAll(async()=>{
    let res = await deleteUserFromDb(dataGenerated.user.username);
    expect(res?.length).toBe(0)
})