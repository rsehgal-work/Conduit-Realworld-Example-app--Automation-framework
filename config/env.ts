import dotenv from 'dotenv';

const environment = process.env.ENV || 'dev';

dotenv.config({
  path: `.env.${environment}`,
});
