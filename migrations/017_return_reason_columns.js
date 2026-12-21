/**
 * Migration 017: Return Reason & Quantities
 * Ensures order_items and import_logs have return_reason and returned_qty columns.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 017: Return Reasons & Quantities...');

    // 1. order_items
    await db.execute(`
        ALTER TABLE order_items
        ADD COLUMN IF NOT EXISTS returned_qty INT DEFAULT 0,
        ADD COLUMN IF NOT EXISTS return_reason VARCHAR(255) DEFAULT NULL;
    `);
    console.log('  ✓ order_items return columns ready');

    // 2. import_logs
    await db.execute(`
        ALTER TABLE import_logs
        ADD COLUMN IF NOT EXISTS returned_qty INT DEFAULT 0,
        ADD COLUMN IF NOT EXISTS return_reason VARCHAR(255) DEFAULT NULL;
    `);
    console.log('  ✓ import_logs return columns ready');

    console.log('✓ Migration 017 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 017 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
