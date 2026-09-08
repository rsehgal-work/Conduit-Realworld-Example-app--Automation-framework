import '../config/env';
import fs from 'fs';
import path from 'path';
import { faker } from '@faker-js/faker';
import {Comment} from '../types/comment.types'


export default async function generateComments() {
    let filePath = path.join(__dirname, "../test_data/commentConfig.json")
    let commentConfig:Comment = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    commentConfig.comment.body = faker.lorem.sentence() + String(Date.now())
    return JSON.stringify(commentConfig);
}