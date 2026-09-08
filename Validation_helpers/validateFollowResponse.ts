import { expect } from "@playwright/test";
import '../config/env';

export default async function validateFollowResponse(expectedUserDetails:string, actualUserDetails:string, expectedFollowState:boolean, originalFollowCount:number) {
    expectedUserDetails = await JSON.parse(expectedUserDetails)
    actualUserDetails = await JSON.parse(actualUserDetails)

    expect(actualUserDetails.profile.username).toBe(expectedUserDetails.user.username)
    expect(actualUserDetails.profile.following).toBe(expectedFollowState)
    expect(actualUserDetails.profile.followersCount).toBe(originalFollowCount)

}