import { APIResponse, expect } from "@playwright/test";
import 'dotenv/config'

export default async function validateAPIRes(res:APIResponse) {
    expect([200, 201]).toContain(res.status());
    expect(res.statusText()).toMatch(/^(OK|Created)$/)

}