import { expect } from "@playwright/test";
import '../config/env';

export default async function validateCommentsviaDb(expectedComment:string, actualComment:string) {
    expectedComment = await JSON.parse(expectedComment)
    actualComment = await JSON.parse(actualComment)


    expect(expectedComment.comment.body).toEqual(actualComment.body);
}