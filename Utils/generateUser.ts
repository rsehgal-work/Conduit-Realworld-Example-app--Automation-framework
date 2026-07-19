import fs from 'fs';
import path from "path";

export default function generateUser(user:string){
    const filePath = path.join(__dirname, '../test_data/userConfig.json');
    let jsonData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    let dataGenerated = jsonData[user]
    let currentTimestamp = Date.now();
    dataGenerated.username = dataGenerated.username + currentTimestamp;
    dataGenerated.password = dataGenerated.password;
    dataGenerated.email = dataGenerated.email + currentTimestamp + "@"+dataGenerated.domain;
    
    let updatedUserDetails = {
        "user": {
            "username": dataGenerated.username,
            "password": dataGenerated.password,
            "email": dataGenerated.email
        }
    }
    return JSON.stringify(updatedUserDetails)
}