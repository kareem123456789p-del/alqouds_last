/**
 * Backwards-compatibility wrapper for Migration 007.
 * Canonical location: migrations/007_collections_permission.js
 */
'use strict';
const { up } = require('./migrations/007_collections_permission');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
