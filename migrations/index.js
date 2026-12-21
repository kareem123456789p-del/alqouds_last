/**
 * Master Migration Runner
 * Manages tracking and execution of all database migrations.
 *
 * Usage:
 *   node migrations/index.js            # Run pending migrations
 *   node migrations/index.js --status   # Check status of all migrations
 *   node migrations/index.js --force    # Re-run all migrations idempotently
 */
'use strict';

const fs = require('fs');
const path = require('path');
const db = require('../db');

const MIGRATIONS_DIR = __dirname;

async function ensureMigrationTable(client = db) {
    await client.execute(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) UNIQUE NOT NULL,
            applied_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
    `);
}

function getMigrationFiles() {
    return fs.readdirSync(MIGRATIONS_DIR)
        .filter(f => /^\d{3}_.*\.js$/.test(f))
        .sort();
}

async function getAppliedMigrations(client = db) {
    await ensureMigrationTable(client);
    const [rows] = await client.query(`SELECT name, applied_at FROM schema_migrations ORDER BY name ASC;`);
    const map = new Map();
    for (const r of rows) {
        map.set(r.name, r.applied_at);
    }
    return map;
}

async function showStatus() {
    console.log('\n=================== MIGRATION STATUS ===================');
    const applied = await getAppliedMigrations();
    const files = getMigrationFiles();

    console.log('Status'.padEnd(12) + 'Migration Name'.padEnd(40) + 'Applied At');
    console.log('-'.repeat(75));

    for (const f of files) {
        const isApplied = applied.has(f);
        const appliedAt = isApplied ? new Date(applied.get(f)).toLocaleString() : '---';
        const statusStr = isApplied ? '✅ APPLIED' : '⏳ PENDING';
        console.log(statusStr.padEnd(12) + f.padEnd(40) + appliedAt);
    }
    console.log('========================================================\n');
}

async function runMigrations({ force = false, client = db } = {}) {
    console.log('\n🚀 Starting Database Migrations...');
    await ensureMigrationTable(client);
    const applied = await getAppliedMigrations(client);
    const files = getMigrationFiles();

    let appliedCount = 0;
    let skippedCount = 0;

    for (const file of files) {
        if (applied.has(file) && !force) {
            console.log(`  · skip (already applied): ${file}`);
            skippedCount++;
            continue;
        }

        const filePath = path.join(MIGRATIONS_DIR, file);
        const migration = require(filePath);

        console.log(`\n▶ Applying: ${file}`);
        try {
            if (typeof migration.up === 'function') {
                await migration.up(client);
            } else if (typeof migration === 'function') {
                await migration(client);
            } else {
                throw new Error(`Migration ${file} does not export an up() or function`);
            }

            await client.query(`
                INSERT INTO schema_migrations (name, applied_at)
                VALUES ($1, CURRENT_TIMESTAMP)
                ON CONFLICT (name) DO UPDATE SET applied_at = CURRENT_TIMESTAMP;
            `, [file]);

            console.log(`✔ Applied successfully: ${file}`);
            appliedCount++;
        } catch (err) {
            console.error(`\n✖ FAILED MIGRATION: ${file}`);
            console.error(err);
            throw err;
        }
    }

    console.log('\n================ MIGRATION RUN COMPLETED ================');
    console.log(`Total Migrations : ${files.length}`);
    console.log(`Newly Applied    : ${appliedCount}`);
    console.log(`Already Applied  : ${skippedCount}`);
    console.log('========================================================\n');
}

if (require.main === module) {
    const args = process.argv.slice(2);
    if (args.includes('--status')) {
        showStatus()
            .then(() => process.exit(0))
            .catch(err => {
                console.error(err);
                process.exit(1);
            });
    } else {
        const force = args.includes('--force');
        runMigrations({ force })
            .then(() => process.exit(0))
            .catch(err => {
                console.error(err);
                process.exit(1);
            });
    }
}

module.exports = {
    runMigrations,
    getAppliedMigrations,
    showStatus,
    getMigrationFiles
};
