import executeQuery from './postgres-client';

export async function getUserByUsername(username:string) {
    let userDetails = await executeQuery(`Select * from "Users" where username = '${username}';`)
    return JSON.stringify(userDetails)
}
export async function deleteUserFromDb(username:string) {
    let userRes = await executeQuery(`Delete from "Users" where "username" = '${username}';`)
    return userRes;
}