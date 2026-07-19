import { Pool, type QueryResultRow } from 'pg';
import 'dotenv/config';

let pool: Pool | null = null;
async function createPool() {

    if (!pool) {
        pool = new Pool({
            host: process.env.DEV_DB_HOSTNAME || 'localhost',
            port: Number(process.env.DB_PORT) || 5432,
            user: process.env.DEV_DB_USERNAME,
            password: process.env.DEV_DB_PASSWORD,
            database: process.env.DEV_DB_NAME
        })
    }
    return pool;
}

export async function testDbConnection() {
    let pool = await createPool();
    if (pool != null) {

        try {
            const queryResults = await pool.query("Select NOW();")
            console.log("Tried connecting to the database")
            console.log("Connection successful")
        }
        catch (err) {
            console.log("Connection to db failed with an error " + err)
            process.exit();
        }
        finally {
            await destroyPool()
        }
    }
}

async function destroyPool() {
    if(pool){
        await pool.end()
    }
    pool = null
}

export default async function executeQuery (query: string) {
    let pool = await createPool()
    try{
        const res = await pool.query(query);
        return res.rows;
    }
    catch(e){
        console.log("Error encountered while executing the query: " + e)
    }
    finally{
        await destroyPool();
    }
}