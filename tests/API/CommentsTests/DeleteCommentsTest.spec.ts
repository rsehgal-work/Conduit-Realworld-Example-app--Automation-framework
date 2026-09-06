import { test, expect } from '@playwright/test';
import { getUserToken } from '../../../API/auth-api'
import generateArticle from "../../../Utils/generateArticle"
import generateUser from '../../../Utils/generateUser';
import { User } from '../../../types/users.types';
import registerNewUser from '../../../API/user-api'
import createArticle from '../../../API/article-api'
import { Article } from '../../../types/article.types';
import { Comment } from '../../../types/comment.types';
import validateAPIResponse from '../../../Validation_helpers/validateAPIResponse'
import generateComments from '../../../Utils/generateComment'
import createComment, {deleteComment} from '../../../API/comment-api'
import getCommentsByBody from '../../../db/comment-db';
import { userProfilePage } from '../../../Pages/UserProfilePage';
import { loginPage } from '../../../Pages/LoginPage';
import { HomePage } from '../../../Pages/HomePage';
import { ArticlesPage } from '../../../Pages/ArticlesPage';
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
        commentData = JSON.parse(await generateComments())
        let resComment = await createComment(request, token, articleDetails?.article.slug, JSON.stringify(commentData))
        await validateAPIResponse(resComment);
        commentDetails = await resComment.json()
        commentId = commentDetails.comment.id;

})

test("Delete Comment and validate", async({page, request}, testInfo) =>{
    await test.step("Delete comment via API", async ()=>{
        let res = await deleteComment(request, token, articleDetails.article.slug, commentDetails.comment.id)
        await validateAPIResponse(res)
        let deletedCommentRes = await res.json()
        expect(deletedCommentRes.message.body).toContainEqual("Comment deleted successfully");
    })
    await test.step("Validating Comment Deletion from DB", async ()=>{
        let dbRes = await getCommentsByBody(JSON.stringify(commentData));
        expect(dbRes).toHaveLength(0)
    })
    await test.step("Validating Comment Deletion from UI", async ()=>{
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
                let commentCount = await articlePageObj.returnCommentCount(commentData.comment.body);
                expect(commentCount).toEqual(0)
                let screenshot = await page.screenshot();
                await testInfo.attach('commentDeletionValidation', {
                    body: screenshot,
                    contentType: 'image/png',
                });
        
    })
})

test.afterAll(async ({request})=>{
    let res = await cleanupCommentsWorkflow(request, dataGenerated.user.username, token, articleDetails.article.slug, commentId)
   expect(res.deleteCommentRes.status()).toBe(404)
    await validateAPIResponse(res.articleRes);
    expect(res.userRes).toBe(0);
})