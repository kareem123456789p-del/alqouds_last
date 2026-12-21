/**
 * Migration 008: Analytics Permission
 * Seeds 'can_manage_analytics' permission and assigns to admins.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 008: Analytics Permission...');

    await db.query(`
        INSERT INTO permissions (key, description, category)
        VALUES ($1, $2, $3)
        ON CONFLICT (key) DO NOTHING
    `, ['can_manage_analytics', 'عرض وإدارة التقارير والتحليلات (Analytics Access)', 'Analytics']);

    try {
        const [admins] = await db.query(`SELECT id FROM staff WHERE role = 'ADMIN'`);
        for (const admin of admins) {
            await db.query(
                `INSERT INTO staff_permissions (staff_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                [admin.id, 'can_manage_analytics']
            );
        }
    } catch (e) {
        // Non-fatal
    }

    console.log('✓ Migration 008 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 008 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
