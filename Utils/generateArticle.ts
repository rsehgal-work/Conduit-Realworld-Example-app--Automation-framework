import '../config/env';
import fs from 'fs';
import path from 'path';

export default async function generateArticle(articleName: string) {
    let filePath = path.join(__dirname, "../test_data/articleConfig.json");
    let jsonData = await JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    let articleData = jsonData[articleName];

    let currentTimestamp = Date.now()
    let article = {
        "article": {
            "title": articleData.title + currentTimestamp,
            "description": articleData.description + currentTimestamp,
            "body": articleData.body + currentTimestamp,
            "tagList": articleData.tagList
        }

    }

    return JSON.stringify(article)
}