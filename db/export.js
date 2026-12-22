#!/usr/bin/env node
'use strict';

require('dotenv').config();
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DB_DIR = __dirname;
const dbUrl = process.env.DATABASE_URL || 'postgresql://postgres@127.0.0.1:5433/alquods_db';

function findPgDump() {
    if (process.env.PG_DUMP_PATH && fs.existsSync(process.env.PG_DUMP_PATH)) {
        return process.env.PG_DUMP_PATH;
    }
    const candidates = [
        'C:\\Program Files\\PostgreSQL\\18\\bin\\pg_dump.exe',
        'C:\\Program Files\\PostgreSQL\\17\\bin\\pg_dump.exe',
        'C:\\Program Files\\PostgreSQL\\16\\bin\\pg_dump.exe',
    ];
    for (const bin of candidates) {
        if (fs.existsSync(bin)) {
            return bin;
        }
    }
    return 'pg_dump';
}

function sanitizeDump(filePath) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const cleaned = raw
        .split(/\r?\n/)
        .filter((line) => {
            if (/^\\restrict\b/.test(line)) return false;
            if (/^\\unrestrict\b/.test(line)) return false;
            if (/^SET\s+transaction_timeout\s*=/.test(line)) return false;
            return true;
        })
        .join('\n');
    fs.writeFileSync(filePath, cleaned, 'utf8');
}

function run() {
    const pgDump = findPgDump();
    const schemaPath = path.join(DB_DIR, 'schema.sql');
    const seedPath = path.join(DB_DIR, 'seed.sql');
    const fullPath = path.join(DB_DIR, 'full_dump.sql');

    console.log('Exporting local PostgreSQL database to db/ ...');

    execFileSync(pgDump, [
        '--schema-only', '--no-owner', '--no-privileges',
        '--dbname', dbUrl, '-f', schemaPath
    ], { stdio: 'inherit' });

    execFileSync(pgDump, [
        '--data-only', '--inserts', '--no-owner', '--no-privileges',
        '--dbname', dbUrl, '-f', seedPath
    ], { stdio: 'inherit' });

    execFileSync(pgDump, [
        '--no-owner', '--no-privileges', '--inserts',
        '--dbname', dbUrl, '-f', fullPath
    ], { stdio: 'inherit' });

    sanitizeDump(schemaPath);
    sanitizeDump(seedPath);
    sanitizeDump(fullPath);

    console.log('✓ Exported and sanitized:');
    console.log(`  - db/schema.sql    (${fs.statSync(schemaPath).size} bytes)`);
    console.log(`  - db/seed.sql      (${fs.statSync(seedPath).size} bytes)`);
    console.log(`  - db/full_dump.sql (${fs.statSync(fullPath).size} bytes)`);
}

if (require.main === module) {
    run();
}

module.exports = { sanitizeDump };
