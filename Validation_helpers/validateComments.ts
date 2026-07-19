import { expect } from "@playwright/test";

export default async function validateComments(expectedComment:string, actualComment:string, username:string) {
    expectedComment = JSON.parse(expectedComment)
    actualComment = JSON.parse(actualComment)
    expect(expectedComment.comment.body).toEqual(actualComment.comment.body)
    expect(expectedComment.comment.author.username).toEqual(username)
}