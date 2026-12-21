/**
 * Migration 005: Warehouse Permissions
 * Seeds warehouse management and audit permissions into permissions table.
 */
'use strict';

const WAREHOUSE_PERMISSIONS = [
    {
        key: 'MANAGE_WAREHOUSES_ADD',
        description: 'إضافة مخزن جديد',
        category: 'Warehouses & Inventory / إدارة المخازن والمخزون',
        branch_id: 1
    },
    {
        key: 'MANAGE_WAREHOUSES_EDIT',
        description: 'تعديل بيانات المخزن',
        category: 'Warehouses & Inventory / إدارة المخازن والمخزون',
        branch_id: 1
    },
    {
        key: 'MANAGE_WAREHOUSES_DELETE',
        description: 'حذف مخزن',
        category: 'Warehouses & Inventory / إدارة المخازن والمخزون',
        branch_id: 1
    },
    {
        key: 'DOWNLOAD_INVENTORY_AUDIT',
        description: 'تحميل تقرير الجرد',
        category: 'Warehouses & Inventory / إدارة المخازن والمخزون',
        branch_id: 1
    },
    {
        key: 'PRINT_OFFICIAL_DECLARATION',
        description: 'طباعة الإقرار / التقرير',
        category: 'Warehouses & Inventory / إدارة المخازن والمخزون',
        branch_id: 1
    },
    {
        key: 'VIEW_STOCK_QUANTITY_AND_PRICES',
        description: 'عرض كميات وأسعار البضاعة والقيمة المالية',
        category: 'Warehouses & Inventory / إدارة المخازن والمخزون',
        branch_id: 1
    }
];

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 005: Warehouse Permissions...');

    await db.execute(`ALTER TABLE permissions ADD COLUMN IF NOT EXISTS branch_id INT DEFAULT 1;`);

    const insertQuery = `
        INSERT INTO permissions (key, description, category, branch_id)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (key) DO NOTHING
    `;

    for (const perm of WAREHOUSE_PERMISSIONS) {
        await db.query(insertQuery, [
            perm.key,
            perm.description,
            perm.category,
            perm.branch_id
        ]);
        console.log(`  ✓ permission: ${perm.key}`);
    }

    // Automatically grant to admin staff
    try {
        const [admins] = await db.query(`SELECT id FROM staff WHERE role = 'ADMIN'`);
        for (const admin of admins) {
            for (const perm of WAREHOUSE_PERMISSIONS) {
                await db.query(
                    `INSERT INTO staff_permissions (staff_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
                    [admin.id, perm.key]
                );
            }
        }
    } catch (e) {
        // Non-fatal if staff table isn't populated yet
    }

    console.log('✓ Migration 005 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 005 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
