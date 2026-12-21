/**
 * Backwards-compatibility wrapper for Migration 012.
 * Canonical location: migrations/012_strict_isolation.js
 */
'use strict';
const { up } = require('./migrations/012_strict_isolation');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
