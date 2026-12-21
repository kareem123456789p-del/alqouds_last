/**
 * Migration 011: Warehouses Strict Isolation
 * Ensures warehouses table has branch_id, foreign key, index, and NOT NULL constraint.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 011: Warehouses Strict Isolation...');

    // 1. Add branch_id column if not exists
    await db.execute('ALTER TABLE warehouses ADD COLUMN IF NOT EXISTS branch_id INT DEFAULT 1;');

    // 2. Add index
    await db.execute('CREATE INDEX IF NOT EXISTS idx_warehouses_branch ON warehouses(branch_id);');

    // 3. Foreign key constraint
    try {
        await db.execute('ALTER TABLE warehouses DROP CONSTRAINT IF EXISTS fk_warehouses_branch;');
        await db.execute('ALTER TABLE warehouses ADD CONSTRAINT fk_warehouses_branch FOREIGN KEY (branch_id) REFERENCES branches(id);');
    } catch (e) {
        console.log(`  FK constraint note: ${e.message}`);
    }

    // 4. Default any NULL branch_id to 1
    await db.execute('UPDATE warehouses SET branch_id = 1 WHERE branch_id IS NULL;');

    // 5. Enforce NOT NULL constraint
    try {
        await db.execute('ALTER TABLE warehouses ALTER COLUMN branch_id SET NOT NULL;');
    } catch (e) {
        console.log(`  NOT NULL constraint note: ${e.message}`);
    }

    console.log('✓ Migration 011 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 011 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
