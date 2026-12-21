/**
 * Migration 021: Retail Receipt Fields
 * Adds cashier/payment/discount/tendered metadata columns to retail_sales
 * for dedicated POS thermal receipt printing.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 021: Retail Receipt Fields...');

    await db.query(`
        ALTER TABLE retail_sales
            ADD COLUMN IF NOT EXISTS created_by INTEGER REFERENCES staff(id) ON DELETE SET NULL,
            ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'cash',
            ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
            ADD COLUMN IF NOT EXISTS amount_paid NUMERIC(12, 2) DEFAULT NULL,
            ADD COLUMN IF NOT EXISTS change_due NUMERIC(12, 2) NOT NULL DEFAULT 0.00;
    `);

    console.log('✓ Migration 021 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 021 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
