/**
 * Backwards-compatibility wrapper for Migration 014.
 * Canonical location: migrations/014_supplier_payments.js
 */
'use strict';
const { up } = require('./migrations/014_supplier_payments');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
