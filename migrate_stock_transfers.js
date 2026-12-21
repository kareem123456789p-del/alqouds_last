/**
 * Backwards-compatibility wrapper for Migration 003.
 * Canonical location: migrations/003_stock_transfers.js
 */
'use strict';
const { up } = require('./migrations/003_stock_transfers');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
