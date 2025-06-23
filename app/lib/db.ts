// Imports 
import { Pool } from 'pg';

/**
 * Creates and returns a new PostgreSQL connection pool based on the provided database name.
 * The connection details are fetched from environment variables and vary based on the database.
 *
 * @param {string} dbName - The name of the database to connect to.
 * 
 * @returns {Pool} - A PostgreSQL connection pool instance configured with the appropriate credentials.
 */
export function getPool(dbName: string): Pool {
    const isPlando = dbName === 'bd_plando';

    return new Pool({
        host: process.env.DB_HOST,
        user: isPlando ? process.env.DB_USER_PLANDO : process.env.DB_USER_THERMIE,
        password: isPlando ? process.env.DB_PASSWORD_PLANDO : process.env.DB_PASSWORD_THERMIE,
        database: dbName,
        port: Number(process.env.DB_PORT),
    });
}