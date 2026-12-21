/**
 * Backwards-compatibility wrapper for Migration 018.
 * Canonical location: migrations/018_fifo_batch_cost_layers.js
 */
'use strict';
const { up } = require('./migrations/018_fifo_batch_cost_layers');

if (require.main === module) {
    up().then(() => process.exit(0)).catch(err => {
        console.error(err);
        process.exit(1);
    });
}

module.exports = up;
