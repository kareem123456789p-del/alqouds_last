/**
 * Backwards-compatibility wrapper for Migration 001.
 * Canonical location: migrations/001_initial_rbac.js
 */
'use strict';
const { up } = require('./migrations/001_initial_rbac');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
