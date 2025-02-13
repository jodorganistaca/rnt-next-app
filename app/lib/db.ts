// Imports 
import { Pool } from 'pg';

/**
 * Creates and returns a new PostgreSQL connection pool based on the provided database name.
 * The connection details are fetched from environment variables.
 *
 * @param dbName The name of the database to connect to.
 * @returns A PostgreSQL connection pool instance.
 */
export function getPool(dbName: string) {
    return new Pool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: dbName,
        port: Number(process.env.DB_PORT),
    });
}
