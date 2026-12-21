/**
 * Backwards-compatibility wrapper for Migration 011.
 * Canonical location: migrations/011_warehouses_isolation.js
 */
'use strict';
const { up } = require('./migrations/011_warehouses_isolation');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
