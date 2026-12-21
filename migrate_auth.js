/**
 * Backwards-compatibility wrapper for Migration 009.
 * Canonical location: migrations/009_auth_credentials.js
 */
'use strict';
const { up } = require('./migrations/009_auth_credentials');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
