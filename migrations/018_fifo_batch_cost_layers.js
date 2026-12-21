/**
 * Migration 018: FIFO Batch Cost Layers & Allocation Tracking
 *
 * Adds relational tracking for per-batch inventory cost layers across:
 *  - inbound shipments (`import_logs.warehouse_inventory_id`)
 *  - stock consumption allocations (`inventory_batch_allocations`)
 *  - exact line COGS & profit columns on `retail_sale_items`, `order_items`, `return_items`
 *  - FIFO index on `warehouse_inventory(branch_id, warehouse_id, product_id, created_at, id)`
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 018: FIFO Batch Cost Layers...');

    // 1. Ensure warehouse_inventory has valid created_at timestamps and FIFO lookup index
    await db.execute(`
        UPDATE warehouse_inventory
        SET created_at = CURRENT_TIMESTAMP
        WHERE created_at IS NULL
    `);
    await db.execute(`
        ALTER TABLE warehouse_inventory
        ADD COLUMN IF NOT EXISTS initial_stock INT DEFAULT 0
    `);
    await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_wi_fifo_lookup
        ON warehouse_inventory (branch_id, warehouse_id, product_id, created_at, id)
    `);
    console.log('  ✓ warehouse_inventory FIFO index ready');

    // 2. Link inbound import_logs to their target warehouse_inventory cost layer
    await db.execute(`
        ALTER TABLE import_logs
        ADD COLUMN IF NOT EXISTS warehouse_inventory_id INT
    `);
    await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_import_logs_wi_id
        ON import_logs (warehouse_inventory_id)
    `);
    console.log('  ✓ import_logs.warehouse_inventory_id ready');

    // 3. Retail sale items: warehouse_id and exact cost_total
    await db.execute(`
        ALTER TABLE retail_sale_items
        ADD COLUMN IF NOT EXISTS warehouse_id INT,
        ADD COLUMN IF NOT EXISTS cost_total NUMERIC(12, 2) DEFAULT 0.00
    `);
    await db.execute(`
        UPDATE retail_sale_items
        SET cost_total = ROUND((qty * cost_price)::numeric, 2)
        WHERE COALESCE(cost_total, 0) = 0 AND qty > 0 AND COALESCE(cost_price, 0) > 0
    `);
    console.log('  ✓ retail_sale_items warehouse_id & cost_total ready');

    // 4. Order items: exact COGS & profit tracking + dispatch allocation flag
    await db.execute(`
        ALTER TABLE order_items
        ADD COLUMN IF NOT EXISTS cost_total NUMERIC(12, 2) DEFAULT 0.00,
        ADD COLUMN IF NOT EXISTS profit_amount NUMERIC(12, 2) DEFAULT 0.00,
        ADD COLUMN IF NOT EXISTS is_dispatched_allocated BOOLEAN DEFAULT FALSE
    `);
    console.log('  ✓ order_items FIFO COGS & profit columns ready');

    // 5. Return items: exact restored cost_total across multi-batch partial returns
    await db.execute(`
        ALTER TABLE return_items
        ADD COLUMN IF NOT EXISTS cost_total NUMERIC(12, 2) DEFAULT 0.00
    `);
    await db.execute(`
        UPDATE return_items
        SET cost_total = ROUND((qty * cost_price)::numeric, 2)
        WHERE COALESCE(cost_total, 0) = 0 AND qty > 0 AND COALESCE(cost_price, 0) > 0
    `);
    console.log('  ✓ return_items.cost_total ready');

    // 6. Per-batch consumption allocation ledger
    await db.execute(`
        CREATE TABLE IF NOT EXISTS inventory_batch_allocations (
            id SERIAL PRIMARY KEY,
            source_type VARCHAR(20) NOT NULL CHECK (source_type IN ('retail_sale', 'order')),
            source_id INT NOT NULL,
            source_item_id INT NOT NULL,
            branch_id INT NOT NULL,
            warehouse_id INT NOT NULL,
            product_id INT NOT NULL,
            inventory_id INT REFERENCES warehouse_inventory(id) ON DELETE SET NULL,
            qty INT NOT NULL CHECK (qty > 0),
            returned_qty INT NOT NULL DEFAULT 0 CHECK (returned_qty >= 0),
            unit_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
            unit_selling_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
    await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_iba_source
        ON inventory_batch_allocations (source_type, source_id, source_item_id)
    `);
    await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_iba_inventory
        ON inventory_batch_allocations (inventory_id)
    `);
    await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_iba_branch_product
        ON inventory_batch_allocations (branch_id, product_id)
    `);
    console.log('  ✓ inventory_batch_allocations table and indexes ready');

    console.log('✓ Migration 018 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 018 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
