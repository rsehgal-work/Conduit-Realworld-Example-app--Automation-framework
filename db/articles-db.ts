import executeQuery from "./postgres-client";

export async function getArticleByTitle(articleTitle: string) {
    let articleDetails = await executeQuery(`Select * from "Articles" where title = '${articleTitle}';`)
    return JSON.stringify(articleDetails)
}
export async function getArticleBySlug(slug: string) {
    let articleDetails = await executeQuery(`Select * from "Articles" where slug = '${slug}';`)
    return JSON.stringify(articleDetails)
}
export async function getArticleByTag(tag: string) {
    let articleDetails = await executeQuery(`Select * from "Articles" where tag = '${tag}';`)
    return JSON.stringify(articleDetails)
}

export async function getArticleFavsByUserId(userId: string) {
    let userIdList = await executeQuery(`SELECT "articleId" FROM "Favorites" WHERE "userId" = ${userId}; `);
    return userIdList;
    
}