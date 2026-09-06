import { test, expect } from '@playwright/test';
import {getUserToken} from '../../../API/auth-api'
import generateArticle from "../../../Utils/generateArticle"
import generateUser from '../../../Utils/generateUser';
import { User } from '../../../types/users.types';
import registerNewUser from '../../../API/user-api'
import createArticle from '../../../API/article-api'
import { loginPage } from '../../../Pages/LoginPage';
import { HomePage } from '../../../Pages/HomePage';
import {Article} from '../../../types/article.types'
import validateAPIRes from '../../../Validation_helpers/validateAPIResponse';
import followUser, {unfollowUser} from '../../../API/follow-user-api'
import { getUserByUsername } from '../../../db/userFunctions-db';
import validateFollowResponse from '../../../Validation_helpers/validateFollowResponse';
import { getFollowersByUserId } from '../../../db/followerFunctions-db';
import { UserPage } from '../../../Pages/UserPage';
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
let followCount:number;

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
    followCount = articleDetails.article.author.followersCount
    
})

test("Following and Unfollowing Users and validating the actions", async({page, request}, testInfo)=>{
    await test.step("Following User B by User A via API", async ()=>{
        //User B followed user A
        let res = await followUser(request, JSON.parse(userDetailsA).user.username, userBToken)
        await validateAPIRes(res)
        res = await res.json()
        await validateFollowResponse(userDetailsA, JSON.stringify(res), true, followCount+1)
        
    })

    await test.step("Validating user B following user A via db", async ()=>{
        userDetailsA = JSON.parse(userDetailsA)
        userDetailsB = JSON.parse(userDetailsB)
        let userAId = JSON.parse(await getUserByUsername(userDetailsA.user.username))[0].id
        let userBId = JSON.parse(await getUserByUsername(userDetailsB.user.username))[0].id

        let res = await getFollowersByUserId(userAId)
        res = JSON.parse(res)
        let match = res.find(
            followerId => followerId.followerId == userBId
        )
        expect(match.followerId).toBe(userBId)
        
    })

    await test.step("Validating UI changes after following user", async ()=>{
        let LoginPageObj = await loginPage(page);
        let HomePageObj = await HomePage(page);

        await test.step("Validating UI changes from User B perspective", async ()=>{

        // Validate the following of user A by user B
            await LoginPageObj.goto()
            await LoginPageObj.clickLoginLink();
            await LoginPageObj.loginUsingUsernameAndPswd(dataGeneratedUserB.user.email, dataGeneratedUserB.user.password)

            await HomePageObj.validateUserLogin();
            await HomePageObj.goToGlobalFeed();
            await HomePageObj.clickFollowedUserInGlobalFeed(dataGeneratedUserA.user.username)
            
            let userPageObj = await UserPage(page, dataGeneratedUserA.user.username);
            expect(await userPageObj.validateUsername()).toBe(userDetailsA.user.username)
            let followBtnText = await userPageObj.validateUserFollow();
            let matches = followBtnText.match(/\s*([A-Za-z]*)\s+(\S+)\s+\(\s*([0-9]+)\s*\)/)
            expect(matches[1]).toBe("Unfollow")
            expect(matches[2]).toBe(userDetailsA.user.username)
            expect(Number(matches[3])).toBe(followCount+1)
            await userPageObj.goToHomepage()

            // Validate the changes in user feed because of the following of user
            await HomePageObj.goToYourFeed()
            await HomePageObj.checkDisplayOfArticlePreviewSection()
            let userFeedArticleCount = await HomePageObj.validateFollowedUserArticlePresent(articleData.article.title)
            expect(userFeedArticleCount).toBeGreaterThan(0);
            expect(await HomePageObj.validateUserFeedArticleTitle(articleData.article.title)).toBe(articleData.article.title);
            await HomePageObj.clickOnUserDropdown()
            await HomePageObj.clickLogoutBtn()
            let screenshot = await page.screenshot();
            await testInfo.attach('Follow User Validation', {
                body: screenshot,
                contentType: 'image/png',
            });
        })
    })

    await test.step("Unfollow User A as user B via API", async ()=>{

        let res = await unfollowUser(request, userDetailsA.user.username, userBToken)
        await validateAPIRes(res)
        res = await res.json()
        await validateFollowResponse(JSON.stringify(userDetailsA), JSON.stringify(res), false, followCount)

    })

    await test.step("Validate unfollow of user A by user b via db", async()=>{
        let userAId = JSON.parse(await getUserByUsername(userDetailsA.user.username))[0].id
        let userBId = JSON.parse(await getUserByUsername(userDetailsB.user.username))[0].id

        let res = await getFollowersByUserId(userAId)
        res = JSON.parse(res)
        let match = res.find(
            followerId => followerId.followerId == userBId
        )
        expect(match).not.toBeDefined()
    })

    await test.step("Validating the UI changes after Unfollowing User A by user B", async ()=>{
        let LoginPageObj = await loginPage(page);
        let HomePageObj = await HomePage(page);

            await LoginPageObj.goto()
            await LoginPageObj.clickLoginLink();
            await LoginPageObj.loginUsingUsernameAndPswd(dataGeneratedUserB.user.email, dataGeneratedUserB.user.password)

            await HomePageObj.validateUserLogin();
            await HomePageObj.goToGlobalFeed();
            await HomePageObj.clickFollowedUserInGlobalFeed(dataGeneratedUserA.user.username)
            
            let userPageObj = await UserPage(page, dataGeneratedUserA.user.username);
            expect(await userPageObj.validateUsername()).toBe(userDetailsA.user.username)
            let followBtnText = await userPageObj.validateUserFollow();
            let matches = followBtnText.match(/\s*([A-Za-z]*)\s+(\S+)\s+\(\s*([0-9]+)\s*\)/)
            expect(matches[1]).toBe("Follow")
            expect(matches[2]).toBe(userDetailsA.user.username)
            expect(Number(matches[3])).toBe(followCount)
            await userPageObj.goToHomepage()
            await HomePageObj.goToYourFeed()

            expect(await HomePageObj.validateFollowedUserArticlePresent(articleData.article.title)).toBe(0);
            let screenshot = await page.screenshot();
            await testInfo.attach('Unfollow User Validation', {
                body: screenshot,
                contentType: 'image/png',
            });
    })
})

test.afterAll(async ({request})=>{
    let res = await cleanupFollowUsersAndFavsWorkflow(request, articleDetails.article.slug, dataGeneratedUserA.user.username, dataGeneratedUserB.user.username, userAToken)
    await validateAPIRes(res.articleRes)
    expect(res.userARes.length).toBe(0)
    expect(res.userBRes.length).toBe(0)
})