#!/usr/bin/env node
/**
 * Deploy local schema + seeded data (db/full_dump.sql) to a target PostgreSQL database
 * (e.g., Render PostgreSQL External Database URL).
 *
 * Usage:
 *   DATABASE_URL="postgresql://user:pass@host/dbname" node db/deploy.js
 *   node db/deploy.js "postgresql://user:pass@host/dbname"
 */
'use strict';

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const args = process.argv.slice(2);
const resetSchema = args.includes('--reset');
const urlArg = args.find((a) => !a.startsWith('--'));
const targetUrl = urlArg || process.env.RENDER_DATABASE_URL || process.env.DATABASE_URL;
if (!targetUrl) {
    console.error('✖ Missing target database URL. Pass as argument or set RENDER_DATABASE_URL / DATABASE_URL.');
    process.exit(1);
}

const isLocal = /localhost|127\.0\.0\.1|::1/i.test(targetUrl);

async function deploy() {
    const dumpPath = path.join(__dirname, 'full_dump.sql');
    if (!fs.existsSync(dumpPath)) {
        throw new Error(`Missing ${dumpPath}. Run "npm run db:export" first.`);
    }

    const sql = fs.readFileSync(dumpPath, 'utf8')
        .split(/\r?\n/)
        .filter((line) => !/^\\(restrict|unrestrict)\b/.test(line) && !/^SET\s+transaction_timeout\s*=/.test(line))
        .join('\n');

    const client = new Client({
        connectionString: targetUrl,
        ...(isLocal ? {} : { ssl: { rejectUnauthorized: false } }),
    });

    console.log(`Connecting to target PostgreSQL (${isLocal ? 'local' : 'remote SSL'})...`);
    await client.connect();

    try {
        if (resetSchema) {
            console.log('Resetting public schema (--reset)...');
            await client.query('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;');
        }
        await client.query(sql);
        await client.query('SET search_path TO public');

        const { rows: tables } = await client.query(
            `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
        );
        console.log(`✓ Deployed schema & seeded data (${tables.length} tables).`);

        for (const keyTable of ['branches', 'staff', 'products', 'warehouses', 'retail_sales', 'schema_migrations']) {
            const exists = tables.some((t) => t.tablename === keyTable);
            if (exists) {
                const { rows } = await client.query(`SELECT COUNT(*)::int AS cnt FROM public."${keyTable}"`);
                console.log(`  - ${keyTable}: ${rows[0].cnt} rows`);
            }
        }
    } finally {
        await client.end();
    }
}

deploy()
    .then(() => {
        console.log('✓ Database deployment completed successfully.');
        process.exit(0);
    })
    .catch((err) => {
        console.error('✖ Database deployment failed:', err.message);
        process.exit(1);
    });
