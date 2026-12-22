/**
 * Migration 022: Persistent PostgreSQL User Sessions
 * Moves login sessions from in-memory Map to PostgreSQL so users remain
 * authenticated across server restarts and Railway redeploys.
 */
'use strict';

async function up(dbInstance) {
    const db = dbInstance || require('../db');
    console.log('Running Migration 022: Persistent User Sessions...');

    await db.query(`
        CREATE TABLE IF NOT EXISTS user_sessions (
            token               VARCHAR(128) PRIMARY KEY,
            user_id             INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
            registration_number VARCHAR(100) NOT NULL,
            name                VARCHAR(255),
            role                VARCHAR(100) NOT NULL DEFAULT 'EMPLOYEE',
            assigned_branch_id  INTEGER,
            active_branch_id    INTEGER,
            permissions         JSONB NOT NULL DEFAULT '[]'::jsonb,
            created_at          TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            expires_at          TIMESTAMPTZ NOT NULL
        );
    `);

    await db.query(`
        CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at
            ON user_sessions (expires_at);
    `);

    await db.query(`
        CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id
            ON user_sessions (user_id);
    `);

    console.log('✓ Migration 022 completed.');
}

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error('Migration 022 failed:', err);
        process.exit(1);
    });
}

module.exports = { up };
