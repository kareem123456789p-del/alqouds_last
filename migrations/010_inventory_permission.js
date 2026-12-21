/**
 * Migration 010: Inventory Permission
 * Seeds 'VIEW_INVENTORY_CARD' permission into permissions table and assigns to admins.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 010: Inventory Permission...');

    await db.query(`
        INSERT INTO permissions (key, description, category, branch_id)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (key) DO NOTHING
    `, [
        'VIEW_INVENTORY_CARD',
        'عرض كارت المخزون والدخول لصفحة المخزون',
        'Inventory',
        1
    ]);

    try {
        const [admins] = await db.query(`SELECT id FROM staff WHERE role = 'ADMIN'`);
        for (const admin of admins) {
            await db.query(
                `INSERT INTO staff_permissions (staff_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                [admin.id, 'VIEW_INVENTORY_CARD']
            );
        }
    } catch (e) {
        // Non-fatal
    }

    console.log('✓ Migration 010 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 010 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
