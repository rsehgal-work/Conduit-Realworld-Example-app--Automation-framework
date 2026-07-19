import executeQuery from './postgres-client';

export async function getFollowersByUserId(userId:number) {
    let followerDetails = await executeQuery(`SELECT * From "Followers" where "userId" = ${userId}`)
    return JSON.stringify(followerDetails)
}