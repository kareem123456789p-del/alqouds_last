/**
 * Backwards-compatibility wrapper for Migration 019.
 * Canonical location: migrations/019_remove_warehouse_capacity.js
 */
'use strict';
const { up } = require('./migrations/019_remove_warehouse_capacity');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
