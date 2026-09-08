import { expect } from "@playwright/test";
import '../config/env';

export default async function validateUserResponseViaDb(expectedUserDetails: string, actualUserDetails:string, username:string) {
    expectedUserDetails = JSON.parse(expectedUserDetails)
    actualUserDetails = JSON.parse(actualUserDetails)
    expect(actualUserDetails[0].email).toBe(expectedUserDetails.user.email)
    expect(actualUserDetails[0].bio).toBe(expectedUserDetails.user.bio)
    expect(actualUserDetails[0].image).toBe(expectedUserDetails.user.image)
    expect(actualUserDetails[0].username).toBe(username)
}