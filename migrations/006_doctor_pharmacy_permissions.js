/**
 * Migration 006: Doctor & Pharmacy CRUD Permissions
 * Seeds doctor and pharmacy management permissions and assigns them to admins.
 */
'use strict';

const PERMISSIONS = [
    ['CREATE_DOCTOR', 'إضافة طبيب جديد', 'Doctors'],
    ['EDIT_DOCTOR', 'تعديل بيانات طبيب', 'Doctors'],
    ['DELETE_DOCTOR', 'حذف طبيب', 'Doctors'],
    ['CREATE_PHARMACY', 'إضافة صيدلية جديدة', 'Pharmacies'],
    ['EDIT_PHARMACY', 'تعديل بيانات صيدلية', 'Pharmacies'],
    ['DELETE_PHARMACY', 'حذف صيدلية', 'Pharmacies']
];

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 006: Doctor & Pharmacy Permissions...');

    for (const [key, description, category] of PERMISSIONS) {
        await db.query(`
            INSERT INTO permissions (key, description, category)
            VALUES ($1, $2, $3)
            ON CONFLICT (key) DO NOTHING
        `, [key, description, category]);
        console.log(`  ✓ permission: ${key}`);
    }

    // Automatically grant to admin staff
    try {
        const [admins] = await db.query(`SELECT id FROM staff WHERE role = 'ADMIN'`);
        for (const admin of admins) {
            for (const [key] of PERMISSIONS) {
                await db.query(
                    `INSERT INTO staff_permissions (staff_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                    [admin.id, key]
                );
            }
        }
    } catch (e) {
        // Non-fatal
    }

    console.log('✓ Migration 006 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 006 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
