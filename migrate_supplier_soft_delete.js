/**
 * Backwards-compatibility wrapper for Migration 015.
 * Canonical location: migrations/015_supplier_soft_delete.js
 */
'use strict';
const { up } = require('./migrations/015_supplier_soft_delete');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
