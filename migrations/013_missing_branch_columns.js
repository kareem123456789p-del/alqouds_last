/**
 * Migration 013: Missing Branch Columns & Order Created By
 * Fixes BUG-001 and BUG-003.
 * Adds branch_id and FK/indexes to order_items, retail_sale_items, supplier_transactions, client_transactions.
 * Adds orders.created_by column with foreign key to staff(id).
 */
'use strict';

const TABLES = [
    'order_items',
    'retail_sale_items',
    'supplier_transactions',
    'client_transactions',
];

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 013: Missing Branch Columns & Order Creator...');

    for (const table of TABLES) {
        await db.execute(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS branch_id INT DEFAULT 1`);
        await db.execute(`UPDATE ${table} SET branch_id = 1 WHERE branch_id IS NULL`);
        await db.execute(`ALTER TABLE ${table} ALTER COLUMN branch_id SET DEFAULT 1`);

        try {
            await db.execute(`ALTER TABLE ${table} DROP CONSTRAINT IF EXISTS fk_${table}_branch`);
            await db.execute(`
                ALTER TABLE ${table}
                ADD CONSTRAINT fk_${table}_branch
                FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT
            `);
        } catch (err) {
            console.log(`  FK warning for ${table}: ${err.message}`);
        }

        await db.execute(`CREATE INDEX IF NOT EXISTS idx_${table}_branch ON ${table}(branch_id)`);
        console.log(`  ✓ ${table}.branch_id verified`);
    }

    // BUG-003: orders.created_by column referenced by getOrderById
    await db.execute(`
        ALTER TABLE orders 
        ADD COLUMN IF NOT EXISTS created_by INT REFERENCES staff(id) ON DELETE SET NULL
    `);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_orders_created_by ON orders(created_by)`);
    console.log(`  ✓ orders.created_by verified`);

    console.log('✓ Migration 013 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 013 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
