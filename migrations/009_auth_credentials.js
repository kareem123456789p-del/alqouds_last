/**
 * Migration 009: Staff Auth Credentials & Branch Association
 * Adds registration_number, password_hash, and branch_id to staff table.
 * Safely initializes default credentials only for unprovisioned accounts.
 */
'use strict';

const bcrypt = require('bcrypt');

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 009: Staff Auth Credentials...');

    // 1. Add columns to staff table
    await db.execute(`
        ALTER TABLE staff 
        ADD COLUMN IF NOT EXISTS registration_number VARCHAR(100) UNIQUE,
        ADD COLUMN IF NOT EXISTS password_hash TEXT,
        ADD COLUMN IF NOT EXISTS branch_id INT DEFAULT 1;
    `);

    // 2. Allow email to be nullable
    try {
        await db.execute(`ALTER TABLE staff ALTER COLUMN email DROP NOT NULL;`);
    } catch (e) {
        // Ignored if email is already nullable or does not have NOT NULL constraint
    }

    // 3. Find staff accounts that lack credentials
    const [unprovisioned] = await db.execute(`
        SELECT id, name FROM staff 
        WHERE registration_number IS NULL OR registration_number = '' OR password_hash IS NULL
    `);

    if (unprovisioned.length > 0) {
        console.log(`  Provisioning credentials for ${unprovisioned.length} staff member(s)...`);
        
        // Find maximum numeric registration number to avoid collision
        const [maxRes] = await db.query(`
            SELECT MAX(CAST(registration_number AS INTEGER)) as max_reg
            FROM staff
            WHERE registration_number ~ '^[0-9]+$'
        `);
        let nextReg = (maxRes[0]?.max_reg ? parseInt(maxRes[0].max_reg, 10) + 1 : 1101);

        const salt = await bcrypt.genSalt(10);
        const defaultHash = await bcrypt.hash('123456', salt);

        for (const user of unprovisioned) {
            await db.execute(
                `UPDATE staff SET registration_number = $1, password_hash = $2 WHERE id = $3`,
                [nextReg.toString(), defaultHash, user.id]
            );
            console.log(`  ✓ Provisioned staff id ${user.id} (${user.name}) with reg #${nextReg}`);
            nextReg++;
        }
    }

    // 4. Ensure branch_id has foreign key constraint
    try {
        await db.execute(`ALTER TABLE staff DROP CONSTRAINT IF EXISTS fk_staff_branch;`);
        await db.execute(`
            ALTER TABLE staff
            ADD CONSTRAINT fk_staff_branch
            FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT;
        `);
    } catch (e) {
        // Non-fatal
    }

    console.log('✓ Migration 009 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 009 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
