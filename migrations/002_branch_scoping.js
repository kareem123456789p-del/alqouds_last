/**
 * Migration 002: Branch Scoping
 * Adds branch_id foreign keys and indexes to core operational tables.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 002: Branch Scoping...');

    const targetTables = [
        'warehouse_inventory', 
        'import_logs', 
        'orders', 
        'retail_sales', 
        'retail_shifts', 
        'pharmacies', 
        'doctors', 
        'payments', 
        'employee_withdrawals'
    ];

    for (const table of targetTables) {
        // Add branch_id column if missing
        await db.execute(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS branch_id INT DEFAULT 1;`);

        // Backfill NULL values to default branch 1
        await db.execute(`UPDATE ${table} SET branch_id = 1 WHERE branch_id IS NULL;`);

        // Add foreign key constraint safely
        try {
            await db.execute(`ALTER TABLE ${table} DROP CONSTRAINT IF EXISTS fk_${table}_branch;`);
            await db.execute(`
                ALTER TABLE ${table}
                ADD CONSTRAINT fk_${table}_branch
                FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT;
            `);
        } catch (err) {
            console.log(`  FK warning for ${table}: ${err.message}`);
        }

        // Add index on branch_id
        await db.execute(`CREATE INDEX IF NOT EXISTS idx_${table}_branch ON ${table}(branch_id);`);
        console.log(`  ✓ ${table}.branch_id scoped`);
    }

    console.log('✓ Migration 002 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 002 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
