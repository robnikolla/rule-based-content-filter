import mysql from 'mysql2/promise'

process.loadEnvFile()

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
})

// utf8mb4_bin keeps "Work" and "work" as two different groups. MySQL ignores case by default.
await db.execute(`
  CREATE TABLE IF NOT EXISTS rules (
    id         INT PRIMARY KEY AUTO_INCREMENT,
    keyword    VARCHAR(255) NOT NULL,
    matchType  VARCHAR(20) NOT NULL,
    actionType VARCHAR(20) NOT NULL,
    value      VARCHAR(255) NOT NULL,
    priority   INT NOT NULL,
    enabled    BOOLEAN NOT NULL,
    groupName  VARCHAR(255) NOT NULL
  ) COLLATE utf8mb4_bin
`)
