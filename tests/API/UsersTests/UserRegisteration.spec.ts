import {test, expect} from "@playwright/test";
import registerNewUser from '../../../API/user-api';
import generateUser from "../../../Utils/generateUser";
import {deleteUserFromDb, getUserByUsername} from '../../../db/userFunctions-db'
import { User } from "../../../types/users.types";
import {loginPage} from '../../../Pages/LoginPage';
import {loginUser} from "../../../API/auth-api";
import {getUserToken} from '../../../API/auth-api';
import { HomePage } from "../../../Pages/HomePage";

let dataGenerated:User;

test("User Registration @smoke", async ({request, page}, testInfo)=>{
    

    await test.step("Register New User", async ()=>{
        let userCreated = "user1";
        dataGenerated = await JSON.parse(generateUser(userCreated));
        let res = await registerNewUser(request, JSON.stringify(dataGenerated));
        if(res == null){
            console.log("Some error occured")
            return
        }
        expect(res?.status()).toBe(201)
        expect(res?.statusText()).toContain("Created")
        let resBodyJson = JSON.parse(await res?.text())
        expect(resBodyJson.user.username).toBe(dataGenerated.user.username)
        expect(resBodyJson.user.email).toBe(dataGenerated.user.email)
    })
    
    await test.step("Validate user entry in db", async ()=>{

        let user = await JSON.parse(await getUserByUsername(dataGenerated.user.username));
        expect(user).not.toBeNull()
        expect(user[0].username).toBe(dataGenerated.user.username);
        expect(user[0].email).toBe(dataGenerated.user.email);
        expect(user[0].createdAt).toBeTruthy();
        expect(user[0].updatedAt).toBeTruthy();
        expect(user[0].password).toBeTruthy();

    })

   await test.step("UI validation of new user", async()=>{
        const loginPageObj = await loginPage(page);
        await loginPageObj.goto();
        await loginPageObj.clickLoginLink();
        await loginPageObj.loginUsingUsernameAndPswd(dataGenerated.user.email, dataGenerated.user.password);
        const homepageObj = await HomePage(page);
        await homepageObj.validateUserLogin()
        let screenshot = await page.screenshot();
        await testInfo.attach('User Registration and login Validation', {
            body: screenshot,
            contentType: 'image/png',
        });

    })

    await test.step("Logging in user via creds", async ()=> {
        let res = await loginUser(request, JSON.stringify(dataGenerated));
        if(res == ''){
            await console.log("Some error occured while executing the login test")
            return;
        }
        let data = await res.json()
    })

    await test.step("Obtaining Login token", async ()=> {
        let res = await getUserToken(request, JSON.stringify(dataGenerated));
        if(res == ''){
            await console.log("Some error occured while executing the login test")
            return;
        }
        let data = await res
    })
})


test.afterAll(async()=>{
    let res = await deleteUserFromDb(dataGenerated.user.username);
    expect(res?.length).toBe(0)
})