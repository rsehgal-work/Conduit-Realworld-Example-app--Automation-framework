import {testDbConnection} from '../../db/postgres-client';
import test from '@playwright/test';

test("Testing Database Connection", async ()=>{
 await testDbConnection();
})