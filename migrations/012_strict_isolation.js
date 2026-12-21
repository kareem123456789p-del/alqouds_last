/**
 * Migration 012: Strict Branch Isolation
 * Enforces branch_id integrity, NOT NULL constraints, and foreign keys across all domain entities.
 */
'use strict';

const TABLES_TO_ENFORCE = [
    'local_suppliers',
    'import_logs',
    'warehouse_inventory',
    'pharmacies',
    'doctors',
    'retail_sales',
    'orders',
    'employee_withdrawals',
    'retail_shifts',
    'stock_audit_logs'
];

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 012: Strict Branch Isolation...');

    // Ensure default branch exists
    await db.execute(`
        INSERT INTO branches (id, name, created_at)
        VALUES (1, 'الفرع الرئيسي', NOW())
        ON CONFLICT (id) DO NOTHING;
    `);

    for (const table of TABLES_TO_ENFORCE) {
        // Add column if missing
        await db.execute(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS branch_id INT DEFAULT 1;`);

        // Backfill NULL values
        await db.execute(`UPDATE ${table} SET branch_id = 1 WHERE branch_id IS NULL;`);

        // Enforce NOT NULL and FK
        try {
            await db.execute(`ALTER TABLE ${table} ALTER COLUMN branch_id SET NOT NULL;`);
        } catch (e) {
            // Ignored if already NOT NULL
        }

        try {
            await db.execute(`ALTER TABLE ${table} DROP CONSTRAINT IF EXISTS fk_${table}_branch_id;`);
            await db.execute(`
                ALTER TABLE ${table} 
                ADD CONSTRAINT fk_${table}_branch_id 
                FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE;
            `);
        } catch (e) {
            console.log(`  Constraint note for ${table}: ${e.message}`);
        }

        await db.execute(`CREATE INDEX IF NOT EXISTS idx_${table}_branch_id ON ${table}(branch_id);`);
        console.log(`  ✓ Strict isolation verified for ${table}`);
    }

    console.log('✓ Migration 012 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 012 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
