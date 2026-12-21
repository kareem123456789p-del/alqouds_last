/**
 * Backwards-compatibility wrapper for Migration 013.
 * Canonical location: migrations/013_missing_branch_columns.js
 */
'use strict';
const { up } = require('./migrations/013_missing_branch_columns');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
