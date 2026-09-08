import { APIRequestContext } from '@playwright/test'
import '../config/env';
import { deleteArticle } from '../API/article-api'
import { deleteUserFromDb } from '../db/userFunctions-db';

export default async function cleanupArticlesWorkflow(request: APIRequestContext, username:string, token:string, articleSlug:string) {
    //to cleanup articles, we created users first
    //then the user created article

    //articleCleanup
    let articleCleanupRes = {};
    let articleRes = await deleteArticle(request, token, articleSlug);
    articleCleanupRes.articleRes = await articleRes;

    let userRes = await deleteUserFromDb(username);
    articleCleanupRes.userRes = userRes?.length

    return articleCleanupRes;



}