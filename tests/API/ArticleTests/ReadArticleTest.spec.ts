import { test, expect } from '@playwright/test';
import { getUserToken } from '../../../API/auth-api'
import generateArticle from "../../../Utils/generateArticle"
import generateUser from '../../../Utils/generateUser';
import { User } from '../../../types/users.types';
import registerNewUser from '../../../API/user-api'
import createArticle from '../../../API/article-api'
import { getArticleDetails } from '../../../API/article-api';
import validateArticle from '../../../Validation_helpers/validateArticles';
import cleanupArticlesWorkflow from '../../../workflows/cleanupArticlesWorkflow';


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

test("Read the article Created", async ({request, page})=>{
    await test.step("Validating article details via API", async ()=>{
    
            let res = await getArticleDetails(request, JSON.stringify(articleDetails))
            expect(res.status()).toEqual(200)
            expect(res.statusText()).toEqual("OK")
    
            res = await res.json()
            articleData = JSON.parse(articleData);
            await validateArticle(JSON.stringify(articleDetails), JSON.stringify(articleData))
           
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