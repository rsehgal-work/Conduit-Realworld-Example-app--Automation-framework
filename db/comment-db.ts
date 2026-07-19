import executeQuery from "./postgres-client";

export default async function getCommentsByBody(commentData:string) {
    commentData = JSON.parse(commentData)
    let queryRes = await executeQuery(`SELECT * FROM "Comments" where body = '${commentData.comment.body}';`)
    return(queryRes)
}
export async function getCommentsByAuthor(authorId:string) {
    let queryRes = await executeQuery(`SELECT * FROM "Comments" where authorId = '${authorId}';`)
    return(queryRes)
}