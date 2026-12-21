/**
 * Migration 007: Collections Permission
 * Seeds 'can_manage_collections' permission and assigns to admins.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 007: Collections Permission...');

    await db.query(`
        INSERT INTO permissions (key, description, category)
        VALUES ($1, $2, $3)
        ON CONFLICT (key) DO NOTHING
    `, ['can_manage_collections', 'إدارة وتحصيل المديونيات (Collections Access)', 'Collections']);

    try {
        const [admins] = await db.query(`SELECT id FROM staff WHERE role = 'ADMIN'`);
        for (const admin of admins) {
            await db.query(
                `INSERT INTO staff_permissions (staff_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                [admin.id, 'can_manage_collections']
            );
        }
    } catch (e) {
        // Non-fatal
    }

    console.log('✓ Migration 007 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 007 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
