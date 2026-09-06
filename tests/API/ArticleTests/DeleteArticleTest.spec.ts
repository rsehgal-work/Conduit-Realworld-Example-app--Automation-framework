import { test, expect } from "@playwright/test";
import {deleteArticle} from '../../../API/article-api';
import { User } from "../../../types/users.types";
import generateArticle from "../../../Utils/generateArticle";
import generateUser from "../../../Utils/generateUser";
import registerNewUser from "../../../API/user-api";
import { getUserToken } from "../../../API/auth-api";
import createArticle from '../../../API/article-api'
import validateAPIRes from '../../../Validation_helpers/validateAPIResponse';
import { getArticleBySlug } from "../../../db/articles-db";
import { loginPage } from "../../../Pages/LoginPage";
import { HomePage } from "../../../Pages/HomePage";
import { userProfilePage } from "../../../Pages/UserProfilePage";
import cleanupArticlesWorkflow from "../../../workflows/cleanupArticlesWorkflow";

let userCreated: string;
let dataGenerated: User;
let token: string;
let articleData: string;
let articleDetails: string;
test.beforeAll(async ({ request }) => {
    // registered new user
    
    userCreated = "user1";
    dataGenerated = await JSON.parse(generateUser(userCreated));
    let res = await registerNewUser(request, JSON.stringify(dataGenerated));
    expect(await res?.status()).toBe(201);

    //logging in this user and obtaining auth token
    token = await getUserToken(request, JSON.stringify(dataGenerated));
    let articleName = 'article1'
    articleData = await generateArticle(articleName);
    let articleRes = await createArticle(request, JSON.stringify(articleData), token);
    articleDetails = await articleRes.json()
    expect(articleDetails?.article?.slug).toBeDefined()
})
test("Deleting an article and validating the deletion process", async({request, page}, testInfo)=>{
    await test.step("Deleting it via API", async ()=>{
        let res = await deleteArticle(request, token, articleDetails.article.slug)
        await validateAPIRes(res)
    })
    await test.step("Validate delete via DB", async ()=>{
        let res = await getArticleBySlug(articleDetails.article.slug)
        expect(JSON.parse(res).length).toBe(0);
    })
    await test.step("Validating delete action via UI", async()=>{
        let loginPageObj = await loginPage(page);
                loginPageObj.goto();
                loginPageObj.clickLoginLink()
                const email = dataGenerated.user.email
                const password = dataGenerated.user.password
                await loginPageObj.loginUsingUsernameAndPswd(email, password)
        
                let HomePageObj = await HomePage(page)
                await HomePageObj.clickOnUserDropdown()
                await HomePageObj.clickProfile()
                let profilePageObj = await userProfilePage(page, articleDetails.article.title);
                await profilePageObj.clickArticlesSection()
                expect(await profilePageObj.validateArticleCountByTitle()).toBe(0);
                let screenshot = await page.screenshot();
                await testInfo.attach('articleDeletionValidation', {
                    body: screenshot,
                    contentType: 'image/png',
                });
    })
})

test.afterAll("Cleaning up the data", async ({request}) =>{
    // steps to delete the data
    //1. Delete the article just created
    //2. Delete the user just created

    let res = await cleanupArticlesWorkflow(request, dataGenerated.user.username, token, articleDetails.article.slug)
    expect(res.articleRes.status()).toBe(404)
    expect(res.userRes).toBe(0)
})