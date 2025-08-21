import { Pool } from 'pg';

// Replace these with your Neon DB credentials
const pool = new Pool({
    connectionString: "postgresql://neondb_owner:npg_8L4sUhfFenJB@ep-silent-wave-ad0yhrma-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
    ssl: {
        rejectUnauthorized: false,
    },
});

export default pool;
