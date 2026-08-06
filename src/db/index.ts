import { drizzle } from "drizzle-orm/neon-http";
import { Pool } from "pg";

const pool = new Pool({
    connectionString: "REDACTED_POSTGRES_URI"
})

export const db = drizzle(pool);