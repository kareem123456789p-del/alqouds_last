/**
 * Backwards-compatibility wrapper for Migration 006.
 * Canonical location: migrations/006_doctor_pharmacy_permissions.js
 */
'use strict';
const { up } = require('./migrations/006_doctor_pharmacy_permissions');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
