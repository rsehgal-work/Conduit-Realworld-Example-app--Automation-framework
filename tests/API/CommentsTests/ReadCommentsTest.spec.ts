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
import createComment, {getComment} from '../../../API/comment-api'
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
        commentId = commentDetails.comment.id

})

test("Read Comment", async ({page, request})=>{
    await test.step("Read comment", async ()=>{

        let res = await getComment(request, JSON.stringify(articleDetails))
        await validateAPIResponse(res)
        res = await res.json()
        let commentsArray = res.comments
        expect(commentsArray).toContainEqual(commentDetails.comment)
    })
})

test.afterAll(async ({request})=>{
    let res = await cleanupCommentsWorkflow(request, dataGenerated.user.username, token, articleDetails.article.slug, commentId)

    await validateAPIResponse(res.deleteCommentRes);
    await validateAPIResponse(res.articleRes);
    expect(res.userRes).toBe(0);
})