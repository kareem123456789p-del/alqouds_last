/**
 * Migration 016: Batch Thresholds & Order Item Inventory Linking
 * Adds qty_threshold and expiry_month_threshold to warehouse_inventory.
 * Adds inventory_id to order_items.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 016: Batch Thresholds & Inventory Linking...');

    // 1. Warehouse inventory thresholds
    await db.execute(`
        ALTER TABLE warehouse_inventory
        ADD COLUMN IF NOT EXISTS qty_threshold INT DEFAULT 20,
        ADD COLUMN IF NOT EXISTS expiry_month_threshold INT DEFAULT 3;
    `);
    console.log('  ✓ warehouse_inventory thresholds ready');

    // 2. Order items inventory_id
    await db.execute(`
        ALTER TABLE order_items
        ADD COLUMN IF NOT EXISTS inventory_id INT NULL REFERENCES warehouse_inventory(id) ON DELETE SET NULL;
    `);
    await db.execute(`CREATE INDEX IF NOT EXISTS idx_order_items_inventory_id ON order_items(inventory_id);`);
    console.log('  ✓ order_items.inventory_id ready');

    console.log('✓ Migration 016 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 016 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
