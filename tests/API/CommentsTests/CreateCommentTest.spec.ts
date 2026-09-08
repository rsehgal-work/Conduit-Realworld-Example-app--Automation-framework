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
import { ArticlesPage } from '../../../Pages/ArticlesPage';
import { Article } from '../../../types/article.types';
import { Comment } from '../../../types/comment.types';
import validateAPIResponse from '../../../Validation_helpers/validateAPIResponse'
import generateComments from '../../../Utils/generateComment'
import createComment from '../../../API/comment-api'
import validateComments from '../../../Validation_helpers/validateComments'
import getCommentsByBody from '../../../db/comment-db'
import validateCommentsviaDb from '../../../Validation_helpers/validateCommentsdb'
import cleanupCommentsWorkflow from '../../../workflows/cleanupCommentsWorkflow';


 let userCreated:string;
    let dataGenerated:User;
    let token:string;
    let articleData:Article;
    let articleDetails: string;
    let commentData: Comment;
    let commentDetails:string;
    let commentId:number;

test.beforeAll(async ({request}) => {
        // registered new user

        userCreated = "user1";
        dataGenerated = await JSON.parse(generateUser(userCreated));

        let res = await registerNewUser(request, JSON.stringify(dataGenerated));
        if(res!= undefined)
            await validateAPIResponse(res)
        else{
            console.log("Some error occured while creating user")
            return
        }

        //logging in this user and obtaining auth token
        token = await getUserToken(request, JSON.stringify(dataGenerated));

        // Creating new article
        let articleName = 'article1'
        articleData = JSON.parse(await generateArticle(articleName));

        let ArticleRes= await createArticle(request, JSON.stringify(articleData), token)
        if(ArticleRes!= undefined){
            await validateAPIResponse(ArticleRes)
            articleDetails = await ArticleRes.json();
        }
        else{
            console.log("Some error occured while creating article")
            return
        }
        
    })

test("Create new comment and validate it @smoke", async({page, request}, testInfo)=>{
    await test.step("Create new comment in article via API", async ()=>{
        commentData = JSON.parse(await generateComments())
        let res = await createComment(request, token, articleDetails?.article.slug, JSON.stringify(commentData))
        await validateAPIResponse(res);
       commentDetails = await res.json()
        await validateComments(JSON.stringify(commentDetails), JSON.stringify(commentData), dataGenerated.user.username)
    })

    await test.step("Validate the Comment creation via Db", async ()=>{
        let res = await getCommentsByBody(JSON.stringify(commentData))
        await validateCommentsviaDb(JSON.stringify(commentData), JSON.stringify(res[0]))
        commentId = res[0].id
    })

    await test.step("Validating the comment via UI", async ()=>{
        const loginPageObj = await loginPage(page);
        await loginPageObj.goto()
        await loginPageObj.clickLoginLink()
        await loginPageObj.loginUsingUsernameAndPswd(dataGenerated.user.email, dataGenerated.user.password)
        
        const HomePageObj = await HomePage(page)
        await HomePageObj.validateUserLogin()
        await HomePageObj.clickOnUserDropdown()
        await HomePageObj.clickProfile()

        const ProfilePageObj = await userProfilePage(page, articleData.article.title)
        await ProfilePageObj.clickArticlesSection()
        await ProfilePageObj.clickCreatedArticle()


        const articlePageObj = await ArticlesPage(page, articleData.article.title)
        articlePageObj.validateArticleTitle()
        let actualCommentBody = await articlePageObj.validateCommentBody(commentData.comment.body);
        expect(actualCommentBody).toEqual(commentData.comment.body)
        let screenshot = await page.screenshot();
        await testInfo.attach('CommentValidation', {
            body: screenshot,
            contentType: 'image/png',
        });
    })
})

test.afterAll(async ({request})=>{
    let res = await cleanupCommentsWorkflow(request, dataGenerated.user.username, token, articleDetails.article.slug, commentId)
    await validateAPIResponse(res.deleteCommentRes);
    await validateAPIResponse(res.articleRes);
    expect(res.userRes).toBe(0);
})