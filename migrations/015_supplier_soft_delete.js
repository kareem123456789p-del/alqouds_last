/**
 * Migration 015: Supplier Soft Delete
 * Fixes BUG-021: Adds is_active column to local_suppliers for safe archiving instead of hard SQL delete.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 015: Supplier Soft Delete...');

    await db.execute(`
        ALTER TABLE local_suppliers
        ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
    `);

    await db.execute(`UPDATE local_suppliers SET is_active = TRUE WHERE is_active IS NULL;`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_local_suppliers_is_active ON local_suppliers(is_active);`);
    console.log('  ✓ local_suppliers.is_active column and index ready');

    console.log('✓ Migration 015 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 015 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
