/**
 * Backwards-compatibility wrapper for Migration 008.
 * Canonical location: migrations/008_analytics_permission.js
 */
'use strict';
const { up } = require('./migrations/008_analytics_permission');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
