/**
 * Migration 014: Supplier Payments Table
 * Fixes BUG-026: Creates supplier_payments table required by analytics and accounts.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 014: Supplier Payments Table...');

    await db.execute(`
        CREATE TABLE IF NOT EXISTS supplier_payments (
            id SERIAL PRIMARY KEY,
            supplier_id INT NOT NULL REFERENCES local_suppliers(id) ON DELETE CASCADE,
            amount NUMERIC(15,2) NOT NULL,
            payment_method VARCHAR(50) DEFAULT 'cash',
            reference_no VARCHAR(100),
            notes TEXT,
            branch_id INT REFERENCES branches(id),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);

    await db.execute(`CREATE INDEX IF NOT EXISTS idx_supplier_payments_supplier ON supplier_payments(supplier_id);`);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_supplier_payments_branch ON supplier_payments(branch_id);`);
    console.log('  ✓ supplier_payments table and indexes ready');

    console.log('✓ Migration 014 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 014 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
