const { Pool } = require("pg");
require("dotenv").config();

const databaseUrl =
  process.env.DATABASE_URL ||
  process.env["Database-URL"];

const poolConfig = databaseUrl
  ? {
      connectionString: databaseUrl,
      ssl: {
        rejectUnauthorized: false
      }
    }
  : {
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT || 5432),
      database: process.env.DB_NAME || "sendegram",
      user: process.env.DB_USER || "postgres",
      password: process.env.DB_PASSWORD
    };

const pool = new Pool(poolConfig);

module.exports = pool;