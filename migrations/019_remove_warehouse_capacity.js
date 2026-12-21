/**
 * Migration 019: Remove Warehouse Capacity Feature
 *
 * Drops the obsolete `capacity` column from `warehouses` so warehouses only track
 * operational metadata (name, location, branch_id, timestamps).
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 019: Remove Warehouse Capacity...');

    await db.execute(`
        ALTER TABLE warehouses
        DROP COLUMN IF EXISTS capacity
    `);
    console.log('  ✓ dropped warehouses.capacity column (if it existed)');

    console.log('✓ Migration 019 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 019 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
