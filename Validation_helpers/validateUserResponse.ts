import { expect } from "@playwright/test";
import '../config/env';
export default async function validateUserResponse(expectedUserDetails: string, actualUserDetails:string) {
    expectedUserDetails = await JSON.parse(expectedUserDetails);
    actualUserDetails = await JSON.parse(actualUserDetails);

    expect(actualUserDetails.user.username).toBe(actualUserDetails.user.username)
    expect(actualUserDetails.user.email).toBe(actualUserDetails.user.email)
    
}