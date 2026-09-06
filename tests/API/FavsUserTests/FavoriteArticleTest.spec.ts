import { test, expect } from '@playwright/test';
import {getUserToken} from '../../../API/auth-api'
import generateArticle from "../../../Utils/generateArticle"
import generateUser from '../../../Utils/generateUser';
import { User } from '../../../types/users.types';
import registerNewUser from '../../../API/user-api'
import createArticle from '../../../API/article-api'
import { loginPage } from '../../../Pages/LoginPage';
import { HomePage } from '../../../Pages/HomePage';
import { userProfilePage } from '../../../Pages/UserProfilePage';
import {Article} from '../../../types/article.types'
import validateAPIRes from '../../../Validation_helpers/validateAPIResponse';
import favArticle, {unfavArticle} from '../../../API/fav-article-api';
import validateFavArticleRes from '../../../Validation_helpers/validateFavArticleRes';
import { getArticleByTitle, getArticleFavsByUserId } from '../../../db/articles-db';
import { getUserByUsername } from '../../../db/userFunctions-db';
import cleanupFollowUsersAndFavsWorkflow from '../../../workflows/cleanupFollowUsersWorkflow';


let userCreatedA:string;
let userCreatedB:string;
let dataGeneratedUserA:User;
let dataGeneratedUserB:User;
let userDetailsA:string;
let userDetailsB: string;
let userAToken:string;
let userBToken:string;
let articleData:Article;
let articleDetails: string;
let favCount :number;

test.beforeAll("Creating Necessary data to fav article", async ({request})=>{
    userCreatedA = 'user1'
    userCreatedB = 'user2'

    dataGeneratedUserA = JSON.parse(generateUser(userCreatedA));
    dataGeneratedUserB = JSON.parse(generateUser(userCreatedB));

    let userRes1 = await registerNewUser(request, JSON.stringify(dataGeneratedUserA))
    if(userRes1 != undefined){
        await validateAPIRes(userRes1);
        userDetailsA = JSON.stringify(await userRes1.json());
    }

    let userRes2 = await registerNewUser(request, JSON.stringify(dataGeneratedUserB))
    if(userRes2!= undefined){
        await validateAPIRes(userRes2);
        userDetailsB = JSON.stringify(await userRes2.json());
    }

    userAToken = await getUserToken(request, JSON.stringify(dataGeneratedUserA))
    userBToken = await getUserToken(request, JSON.stringify(dataGeneratedUserB))

    let articleName = 'article1'
    articleData = JSON.parse(await generateArticle(articleName))
    let articleRes = await createArticle(request, JSON.stringify(articleData), userAToken)
    await validateAPIRes(articleRes);

    articleDetails = await articleRes.json()
    favCount = articleDetails.article.favoritesCount;
    
})

test("Fav Article of another user and validate it", async ({request, page}, testInfo)=>{
    await test.step("Fav Article via API", async()=>{
        let favRes = await favArticle(request, articleDetails.article.slug, userBToken);
        await validateAPIRes(favRes);
        let favResDetails = await favRes.json()
        await validateFavArticleRes(JSON.stringify(articleDetails), JSON.stringify(favResDetails), JSON.stringify(dataGeneratedUserA), true, favCount +1 )
    })

    await test.step("Validate fav article via DB", async ()=>{
        let userBId = JSON.parse(await getUserByUsername(JSON.parse(userDetailsB).user.username))[0].id
        let res = await getArticleFavsByUserId(userBId)
        let articleID = JSON.parse(await getArticleByTitle(articleDetails.article.title))
        const article = res?.find(
            article => article.articleId === articleID[0].id 
        );

        expect(article).toBeDefined();
    }) 

    await test.step("Validate the UI part of the fav", async()=>{
        let LoginPageObj = await loginPage(page)
        let HomePageOnj = await HomePage(page)
        await test.step("Validate UI details from User 1 side", async()=>{
            await LoginPageObj.goto()
            await LoginPageObj.clickLoginLink();
            await LoginPageObj.loginUsingUsernameAndPswd(JSON.parse(userDetailsA).user.email, dataGeneratedUserA.user.password)

            await HomePageOnj.validateUserLogin()
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickProfile()

            let profilePageObj = await userProfilePage(page, articleDetails.article.title)
            await profilePageObj.clickArticlesSection()
            expect(await profilePageObj.validateArticleTitle()).toBe(articleDetails.article.title)

            expect(await profilePageObj.validateArticleFavCount(articleDetails.article.slug)).toBe(favCount+1);
            expect(await profilePageObj.validateArticleFavouritedByUser(articleDetails.article.slug)).not.toContain("active");
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickLogoutBtn()
            let screenshot = await page.screenshot();
            await testInfo.attach('Fav Article Validation From User A perspective', {
                body: screenshot,
                contentType: 'image/png',
            });
        })


        await test.step("Validate the UI details from the user B perspective", async()=>{
            await LoginPageObj.goto()
            await LoginPageObj.clickLoginLink();
            await LoginPageObj.loginUsingUsernameAndPswd(JSON.parse(userDetailsB).user.email, dataGeneratedUserB.user.password)

            await HomePageOnj.validateUserLogin()
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickProfile()

            let profilePageObj = await userProfilePage(page, articleDetails.article.title)
            await profilePageObj.clickFavSection()
            expect(await profilePageObj.validateArticleTitle()).toBe(articleDetails.article.title)
            expect(await profilePageObj.validateArticleFavCount(articleDetails.article.slug)).toBe(favCount+1);
            expect(await profilePageObj.validateArticleFavouritedByUser(articleDetails.article.slug)).toContain("active");
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickLogoutBtn()
            let screenshot = await page.screenshot();
            await testInfo.attach('Fav Article Validation From User B perspective', {
                body: screenshot,
                contentType: 'image/png',
            });
        })
    })

    await test.step("Unfav Article via API", async ()=>{
        let unfavRes = await unfavArticle(request, articleDetails.article.slug, userBToken);
        await validateAPIRes(unfavRes);
        let unfavResDetails = await unfavRes.json()
        await validateFavArticleRes(JSON.stringify(articleDetails), JSON.stringify(unfavResDetails), JSON.stringify(dataGeneratedUserA), false, favCount)
    })

    await test.step("Validate unfav article via DB", async ()=>{
        let userBId = JSON.parse(await getUserByUsername(JSON.parse(userDetailsB).user.username))[0].id
        let res = await getArticleFavsByUserId(userBId)
        let articleID = JSON.parse(await getArticleByTitle(articleDetails.article.title))
        const matchedArticle = res?.find(
            article => article.articleId == articleID[0].id
        )
        expect(matchedArticle).not.toBeDefined();
    }) 

    await test.step("Validate the UI part of the unfav action", async()=>{
        let LoginPageObj = await loginPage(page)
        let HomePageOnj = await HomePage(page)
        await test.step("Validate UI details from User 1 side", async()=>{
            await LoginPageObj.goto()
            await LoginPageObj.clickLoginLink();
            await LoginPageObj.loginUsingUsernameAndPswd(JSON.parse(userDetailsA).user.email, dataGeneratedUserA.user.password)

            await HomePageOnj.validateUserLogin()
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickProfile()

            let profilePageObj = await userProfilePage(page, articleDetails.article.title)
            await profilePageObj.clickArticlesSection()
            expect(await profilePageObj.validateArticleTitle()).toBe(articleDetails.article.title)

            expect(await profilePageObj.validateArticleFavCount(articleDetails.article.slug)).toBe(favCount);
            expect(await profilePageObj.validateArticleFavouritedByUser(articleDetails.article.slug)).not.toContain("active");
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickLogoutBtn()
            let screenshot = await page.screenshot();
            await testInfo.attach('UnFav Article Validation from User A perspective', {
                body: screenshot,
                contentType: 'image/png',
            });
        })


        await test.step("Validate the UI details from the user B perspective", async()=>{
            await LoginPageObj.goto()
            await LoginPageObj.clickLoginLink();
            await LoginPageObj.loginUsingUsernameAndPswd(JSON.parse(userDetailsB).user.email, dataGeneratedUserB.user.password)

            await HomePageOnj.validateUserLogin()
            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickProfile()

            let profilePageObj = await userProfilePage(page, articleDetails.article.title)
            await profilePageObj.clickFavSection()
            expect(await profilePageObj.validateFavArticleCount(articleDetails.article.slug)).toBe(0)

            await HomePageOnj.clickOnUserDropdown()
            await HomePageOnj.clickLogoutBtn()
            let screenshot = await page.screenshot();
            await testInfo.attach('UnFav Article Validation From User B perspective', {
                body: screenshot,
                contentType: 'image/png',
            });
        })
    })
})


test.afterAll(async ({request})=>{
    let res = await cleanupFollowUsersAndFavsWorkflow(request, articleDetails.article.slug, dataGeneratedUserA.user.username, dataGeneratedUserB.user.username, userAToken)
    await validateAPIRes(res.articleRes)
    expect(res.userARes.length).toBe(0)
    expect(res.userBRes.length).toBe(0)
})