import { Pool } from "pg";

interface QueryResult {
    rows: any[];
    rowCount: number;
    fields?: any[];
}

const globalForPg = globalThis as unknown as { pgPool?: Pool };

function getPool(): Pool {
    if (!globalForPg.pgPool) {
        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) {
            throw new Error(
                "Missing DATABASE_URL environment variable for PostgreSQL connection."
            );
        }

        globalForPg.pgPool = new Pool({
            connectionString,
            ssl: { rejectUnauthorized: false },
            max: 10,
        });
    }
    return globalForPg.pgPool;
}

/**
 * Execute a parameterized SQL query against the Supabase PostgreSQL database.
 */
export async function query(sql: string, params: any[] = []): Promise<QueryResult> {
    const pool = getPool();
    const result = await pool.query(sql, params);
    return {
        rows: result.rows,
        rowCount: result.rowCount ?? result.rows.length,
        fields: result.fields,
    };
}
