import 'dotenv/config';

export const config = {
    baseUrl: "http://localhost:3000",
    apiURL: "http://localhost:3000/api/",
    db: {
    host: process.env.DEV_DB_HOSTNAME ,
    port: process.env.DB_PORT,
    user: process.env.DEV_DB_USERNAME,
    password: process.env.DEV_DB_PASSWORD, 
    dbName: process.env.DEV_DB_NAME
  }
}