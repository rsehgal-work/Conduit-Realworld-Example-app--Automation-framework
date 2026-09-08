import { APIRequestContext } from '@playwright/test';
import '../config/env';
import { deleteArticle } from '../API/article-api';
import { deleteUserFromDb } from '../db/userFunctions-db';

export default async function cleanupFollowUsersAndFavsWorkflow(request:APIRequestContext, articleSlug:string, userAUsername: string, userBUsername:string, userAToken:string) {
    // actions done while following users
    //1. Creation of two usets
    //2. User A created Article
    //3. User B followed User A

    let cleanupFollowUsersRes = {};
    let articleRes = await deleteArticle(request, userAToken, articleSlug);
    cleanupFollowUsersRes.articleRes = articleRes;

    let userARes = await deleteUserFromDb(userAUsername)
    let userBRes = await deleteUserFromDb(userBUsername)
    cleanupFollowUsersRes.userARes = userARes;
    cleanupFollowUsersRes.userBRes = userBRes;
    
    return cleanupFollowUsersRes;
}