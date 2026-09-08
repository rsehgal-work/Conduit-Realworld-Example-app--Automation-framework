import { APIRequestContext } from '@playwright/test'
import '../config/env';
import cleanupArticlesWorkflow from './cleanupArticlesWorkflow';
import { deleteComment } from '../API/comment-api';

export default async function cleanupCommentsWorkflow(request: APIRequestContext, username:string, token:string, articleSlug:string, commentID: number) {
    //to cleanup comments, we created users first
    //then the user created article
    // then user commented on this article
    let cleanupCommentsRes;
    let deleteCommentRes = await deleteComment(request, token, articleSlug, commentID)

    let res = await cleanupArticlesWorkflow(request, username, token, articleSlug)
    cleanupCommentsRes = {... res};
    cleanupCommentsRes.deleteCommentRes = deleteCommentRes;

    return cleanupCommentsRes;

}
