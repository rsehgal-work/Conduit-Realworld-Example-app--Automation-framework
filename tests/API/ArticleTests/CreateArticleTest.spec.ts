import { test, expect } from '@playwright/test';
import {getUserToken} from '../../../API/auth-api'
import generateArticle from "../../../Utils/generateArticle"
import generateUser from '../../../Utils/generateUser';
import { User } from '../../../types/users.types';
import registerNewUser from '../../../API/user-api'
import createArticle from '../../../API/article-api'
import {getArticleByTitle} from '../../../db/articles-db';
import { loginPage } from '../../../Pages/LoginPage';
import { HomePage } from '../../../Pages/HomePage';
import { userProfilePage } from '../../../Pages/UserProfilePage';
import { ArticlesPage } from '../../../Pages/ArticlesPage';
import {Article} from '../../../types/article.types';
import cleanupArticlesWorkflow from '../../../workflows/cleanupArticlesWorkflow';



 let userCreated:string;
    let dataGenerated:User;
    let token:string;
    let articleData:Article;
    let articleDetails: string;

test.beforeAll(async ({request}) => {
        // registered new user
        
        userCreated = "user1";
        dataGenerated = await JSON.parse(generateUser(userCreated));

        let res = await registerNewUser(request, JSON.stringify(dataGenerated));
        //logging in this user and obtaining auth token
        token = await getUserToken(request, JSON.stringify(dataGenerated));
    })

test('Create and validate article via API @smoke', async ({request, page}, testInfo) => {

    await test.step('Creating New article with specified user', async ()=>{
        let articleName = 'article1'
        articleData = JSON.parse(await generateArticle(articleName));
        let res = await createArticle(request, JSON.stringify(articleData), token)
    })
    await test.step('Validate article via db', async ()=>{
        articleDetails = await getArticleByTitle(articleData?.article?.title)
        articleDetails = await JSON.parse(articleDetails)

        expect(articleDetails).not.toBeNull()
        expect(articleDetails[0]?.title).toEqual(articleData?.article?.title)
        expect(articleDetails[0]?.description).toEqual(articleData?.article?.description)
        expect(articleDetails[0]?.body).toEqual(articleData?.article?.body)

    } )

    await test.step("Validating the article displayed in UI", async ()=>{
        const Loginpage = await loginPage(page)
        Loginpage.goto()
        Loginpage.loginUsingUsernameAndPswd(dataGenerated?.user?.email, dataGenerated?.user?.password)
        Loginpage.clickLoginLink()
        const homepage = await HomePage(page)
        let usernameFromHomePage = await homepage.validateUserLogin()
        expect(usernameFromHomePage).toContain(dataGenerated?.user?.username)
        await homepage.clickProfile()

        const profilePage = await userProfilePage(page, articleData?.article?.title);
        await profilePage.clickArticlesSection()
        let articleDesc = await profilePage.validateArticleDesc();
        expect(articleDesc).toEqual(articleData?.article?.description)
        await profilePage.clickCreatedArticle()

        const articlePage = await ArticlesPage(page, articleData?.article?.title);
        let articleTitle = await articlePage.validateArticleTitle();
        expect(articleTitle).toEqual(articleData?.article?.title)

        let articleBody = await articlePage.validateArticleBody();
        expect(articleBody).toEqual(articleData?.article?.body);

        let articleTags = await articlePage.validateArticleTags()
        let articleTagsExpected = articleData?.article?.tagList;
        articleTagsExpected.sort()
        articleTags.sort()
        expect(articleTagsExpected).toEqual(articleTags)
        let screenshot = await page.screenshot();
        await testInfo.attach('articleValidation', {
            body: screenshot,
            contentType: 'image/png',
        });

    })
})

test.afterAll("Cleaning up the data", async ({request}) =>{
    // steps to delete the data
    //1. Delete the article just created
    //2. Delete the user just created

    let res = await cleanupArticlesWorkflow(request, dataGenerated.user.username, token, articleDetails[0].slug)
    expect(res.articleRes.status()).toBe(200)
    expect(res.userRes).toBe(0)
})