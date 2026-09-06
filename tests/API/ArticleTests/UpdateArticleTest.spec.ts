import { test, expect } from '@playwright/test';
import { getUserToken } from '../../../API/auth-api'
import generateArticle from "../../../Utils/generateArticle"
import generateUser from '../../../Utils/generateUser';
import { User } from '../../../types/users.types';
import registerNewUser from '../../../API/user-api'
import createArticle from '../../../API/article-api'
import { updateArticle } from '../../../API/article-api';
import validateArticle from '../../../Validation_helpers/validateArticles'
import {getArticleByTitle} from '../../../db/articles-db'
import validateArticleviaDb from '../../../Validation_helpers/validateArticleViaDb'
import { loginPage } from '../../../Pages/LoginPage';
import { HomePage } from '../../../Pages/HomePage';
import { userProfilePage } from '../../../Pages/UserProfilePage';
import { ArticlesPage } from '../../../Pages/ArticlesPage';
import cleanupArticlesWorkflow from '../../../workflows/cleanupArticlesWorkflow';

let userCreated: string;
let dataGenerated: User;
let token: string;
let articleData: string;
let articleDetails: string;
let updatedArticleData:string;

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

test("Update Article and validate the update", async ({request, page}, testInfo)=>{
    await test.step("Updating article via api", async ()=>{
        updatedArticleData = JSON.parse(articleData);
        updatedArticleData.article.description = "Updated "+ updatedArticleData.article.description;

        let articleRes = await updateArticle(request,token, JSON.stringify(articleDetails), JSON.stringify(updatedArticleData))
        articleRes = await articleRes.json()

        await validateArticle(JSON.stringify(updatedArticleData), JSON.stringify(articleRes))

    })

    await test.step("Validating article updation via db", async ()=>{
        let articleTitle = articleDetails.article.title;
        let res = JSON.parse(await getArticleByTitle(articleTitle))
        await validateArticleviaDb(JSON.stringify(updatedArticleData), JSON.stringify(res[0]))
    })

    await test.step("Validating article updation via UI", async ()=>{
        let loginPageObj = await loginPage(page);
        loginPageObj.goto();
        loginPageObj.clickLoginLink()
        const email = dataGenerated.user.email
        const password = dataGenerated.user.password
        await loginPageObj.loginUsingUsernameAndPswd(email, password)

        let HomePageObj = await HomePage(page)
        await HomePageObj.clickOnUserDropdown()
        await HomePageObj.clickProfile()

        let profilePageObj = await userProfilePage(page, updatedArticleData.article.title);
        await profilePageObj.clickArticlesSection()
        expect(await profilePageObj.validateArticleDesc()).toEqual(updatedArticleData.article.description)
        await profilePageObj.clickCreatedArticle();
        
        let articlePageObj = await ArticlesPage(page, updatedArticleData.article.title)
        expect(await articlePageObj.validateArticleTitle()).toEqual(updatedArticleData.article.title)
        expect(await articlePageObj.validateArticleBody()).toEqual(updatedArticleData.article.body)
        expect((await articlePageObj.validateArticleTags()).sort()).toEqual(updatedArticleData.article.tagList.sort())
        let screenshot = await page.screenshot();
        await testInfo.attach('articleUpdationValidation', {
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
    expect(res.articleRes.status()).toBe(200)
    expect(res.userRes).toBe(0)
})