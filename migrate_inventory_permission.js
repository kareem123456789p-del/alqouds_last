/**
 * Backwards-compatibility wrapper for Migration 010.
 * Canonical location: migrations/010_inventory_permission.js
 */
'use strict';
const { up } = require('./migrations/010_inventory_permission');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
