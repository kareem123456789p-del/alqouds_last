/**
 * Shared FIFO Inventory Valuation & Batch Cost-Layer Engine
 *
 * Ensures strict branch_id & warehouse_id isolation, oldest-batch-first
 * (created_at ASC, id ASC) consumption, exact per-batch cost allocation logging,
 * and exact reverse-consumption restoration on returns.
 */
'use strict';

function roundCurrency(value) {
    return Math.round(((Number(value) || 0) + Number.EPSILON) * 100) / 100;
}

/**
 * Estimate FIFO cost for `qty` units without locking or mutating inventory.
 * Used for Wholesale Order pricing previews and Pending order projections.
 */
async function estimateFifoCost(conn, { branchId, warehouseId = null, productId, qty = 1, fallbackUnitCost = 0 }) {
    const need = Math.max(parseInt(qty, 10) || 1, 1);
    const params = [branchId, productId];
    let whClause = '';
    if (warehouseId) {
        params.push(warehouseId);
        whClause = 'AND warehouse_id = $3';
    }

    const [batches] = await conn.execute(
        `SELECT id, warehouse_id, batch_number, expiry_date, current_stock, unit_price
         FROM warehouse_inventory
         WHERE branch_id = $1
           AND product_id = $2
           ${whClause}
           AND current_stock > 0
         ORDER BY created_at ASC NULLS LAST, id ASC`,
        params
    );

    const layers = [];
    let totalAvailable = 0;
    let remaining = need;
    let allocatedQty = 0;
    let rawCostTotal = 0;

    for (const batch of batches) {
        const stock = Number(batch.current_stock) || 0;
        totalAvailable += stock;
        const unitCost = batch.unit_price !== null && batch.unit_price !== undefined
            ? Number(batch.unit_price)
            : (Number(fallbackUnitCost) || 0);

        if (remaining > 0 && stock > 0) {
            const take = Math.min(stock, remaining);
            rawCostTotal += take * unitCost;
            allocatedQty += take;
            remaining -= take;
            layers.push({
                inventory_id: batch.id,
                warehouse_id: batch.warehouse_id,
                batch_number: batch.batch_number,
                expiry_date: batch.expiry_date,
                available_qty: stock,
                allocated_qty: take,
                unit_cost: roundCurrency(unitCost)
            });
        }
    }

    if (allocatedQty === 0) {
        const fb = Number(fallbackUnitCost) || 0;
        rawCostTotal = need * fb;
    } else if (remaining > 0) {
        const tailCost = layers[layers.length - 1].unit_cost || (Number(fallbackUnitCost) || 0);
        rawCostTotal += remaining * tailCost;
    }

    const estimatedCostTotal = roundCurrency(rawCostTotal);
    const weightedUnitCost = roundCurrency(rawCostTotal / need);

    return {
        totalAvailable,
        allocatedQty,
        estimatedCostTotal,
        weightedUnitCost,
        layers
    };
}

/**
 * Lock and consume `qty` units strictly within (branchId, warehouseId) in FIFO order,
 * recording exact per-batch cost layers in `inventory_batch_allocations`.
 */
async function consumeFifoStock(conn, {
    sourceType,
    sourceId,
    sourceItemId,
    branchId,
    warehouseId,
    productId,
    qty,
    sellingPrice = 0,
    specificInventoryId = null
}) {
    const need = parseInt(qty, 10);
    if (!need || need <= 0) {
        const err = new Error('Quantity must be greater than zero.');
        err.statusCode = 400;
        throw err;
    }

    let batches;
    if (specificInventoryId) {
        const [rows] = await conn.execute(
            `SELECT id, current_stock, COALESCE(unit_price, 0.00) AS unit_cost, batch_number, expiry_date
             FROM warehouse_inventory
             WHERE id = $1 AND warehouse_id = $2 AND product_id = $3 AND branch_id = $4
             FOR UPDATE`,
            [specificInventoryId, warehouseId, productId, branchId]
        );
        if (!rows.length || Number(rows[0].current_stock) < need) {
            const avail = rows.length ? Number(rows[0].current_stock) : 0;
            const err = new Error(`Insufficient stock in batch ID ${specificInventoryId} for Product ID ${productId}. Available: ${avail}, Requested: ${need}.`);
            err.statusCode = 400;
            throw err;
        }
        batches = rows;
    } else {
        const [rows] = await conn.execute(
            `SELECT id, current_stock, COALESCE(unit_price, 0.00) AS unit_cost, batch_number, expiry_date
             FROM warehouse_inventory
             WHERE warehouse_id = $1 AND product_id = $2 AND branch_id = $3 AND current_stock > 0
             ORDER BY created_at ASC NULLS LAST, id ASC
             FOR UPDATE`,
            [warehouseId, productId, branchId]
        );
        batches = rows;
    }

    const totalAvailable = batches.reduce((sum, b) => sum + (Number(b.current_stock) || 0), 0);
    if (totalAvailable < need) {
        const err = new Error(`Insufficient stock for Product ID ${productId}. Available: ${totalAvailable}, Requested: ${need}.`);
        err.statusCode = 400;
        throw err;
    }

    let remaining = need;
    let rawCostTotal = 0;
    const allocations = [];
    const sellPriceNum = Number(sellingPrice) || 0;

    for (const batch of batches) {
        if (remaining <= 0) break;
        const stock = Number(batch.current_stock) || 0;
        if (stock <= 0) continue;

        const deduct = Math.min(stock, remaining);
        const unitCost = Number(batch.unit_cost) || 0;

        await conn.execute(
            'UPDATE warehouse_inventory SET current_stock = current_stock - $1 WHERE id = $2',
            [deduct, batch.id]
        );

        await conn.execute(
            `INSERT INTO inventory_batch_allocations
                (source_type, source_id, source_item_id, branch_id, warehouse_id, product_id, inventory_id, qty, returned_qty, unit_cost, unit_selling_price)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10)`,
            [sourceType, sourceId, sourceItemId, branchId, warehouseId, productId, batch.id, deduct, unitCost, sellPriceNum]
        );

        rawCostTotal += deduct * unitCost;
        remaining -= deduct;
        allocations.push({
            inventory_id: batch.id,
            batch_number: batch.batch_number,
            expiry_date: batch.expiry_date,
            qty: deduct,
            unit_cost: unitCost
        });
    }

    return {
        costTotal: roundCurrency(rawCostTotal),
        weightedUnitCost: roundCurrency(rawCostTotal / need),
        hasAnyPositiveCost: allocations.some(a => a.unit_cost > 0),
        firstInventoryId: allocations[0]?.inventory_id || null,
        firstBatchNumber: allocations[0]?.batch_number || null,
        firstExpiryDate: allocations[0]?.expiry_date || null,
        allocations
    };
}

/**
 * Restore returned quantity back to the exact originally consumed warehouse batches
 * (in reverse consumption order so FIFO remains intact) and return exact restored cost total.
 * Safely falls back to branch/warehouse/cost-matched restoration for legacy rows lacking allocation records.
 */
async function restoreFifoAllocations(conn, {
    sourceType,
    sourceId,
    sourceItemId,
    branchId,
    fallbackWarehouseId = null,
    productId,
    returnQty,
    fallbackUnitCost = 0,
    preferredBatchId = null
}) {
    const qtyToRestore = parseInt(returnQty, 10);
    if (!qtyToRestore || qtyToRestore <= 0) {
        return { restoredCostTotal: 0, weightedRestoredUnitCost: 0, primaryBatchId: null };
    }

    const [allocRows] = await conn.execute(
        `SELECT id, inventory_id, warehouse_id, qty, returned_qty, unit_cost
         FROM inventory_batch_allocations
         WHERE source_type = $1
           AND source_id = $2
           AND source_item_id = $3
           AND branch_id = $4
           AND (qty - returned_qty) > 0
         ORDER BY id DESC
         FOR UPDATE`,
        [sourceType, sourceId, sourceItemId, branchId]
    );

    let remaining = qtyToRestore;
    let rawRestoredCost = 0;
    const restoredBatchIds = [];

    for (const alloc of allocRows) {
        if (remaining <= 0) break;
        const availableToReturn = (Number(alloc.qty) || 0) - (Number(alloc.returned_qty) || 0);
        if (availableToReturn <= 0) continue;

        const take = Math.min(availableToReturn, remaining);
        const unitCost = Number(alloc.unit_cost) || 0;

        await conn.execute(
            'UPDATE inventory_batch_allocations SET returned_qty = returned_qty + $1 WHERE id = $2',
            [take, alloc.id]
        );

        let targetBatchId = null;
        if (alloc.inventory_id) {
            const [existingBatch] = await conn.execute(
                'SELECT id FROM warehouse_inventory WHERE id = $1 AND branch_id = $2 FOR UPDATE',
                [alloc.inventory_id, branchId]
            );
            if (existingBatch.length > 0) {
                await conn.execute(
                    'UPDATE warehouse_inventory SET current_stock = current_stock + $1 WHERE id = $2',
                    [take, alloc.inventory_id]
                );
                targetBatchId = alloc.inventory_id;
            }
        }

        if (!targetBatchId) {
            const targetWhId = alloc.warehouse_id || fallbackWarehouseId;
            const [insBatch] = await conn.execute(
                `INSERT INTO warehouse_inventory (warehouse_id, product_id, current_stock, initial_stock, unit_price, branch_id)
                 VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
                [targetWhId, productId, take, take, unitCost, branchId]
            );
            targetBatchId = insBatch.insertId || (insBatch[0] && insBatch[0].id);
        }

        restoredBatchIds.push(targetBatchId);
        rawRestoredCost += take * unitCost;
        remaining -= take;
    }

    // Legacy fallback if the sale/order was created prior to inventory_batch_allocations tracking
    if (remaining > 0) {
        let targetWhId = fallbackWarehouseId;
        if (!targetWhId) {
            const [whRows] = await conn.execute(
                'SELECT id FROM warehouses WHERE branch_id = $1 ORDER BY id ASC LIMIT 1',
                [branchId]
            );
            if (whRows.length) targetWhId = whRows[0].id;
        }

        let targetBatch = null;
        if (preferredBatchId) {
            const [prefRows] = await conn.execute(
                'SELECT id, unit_price FROM warehouse_inventory WHERE id = $1 AND branch_id = $2 FOR UPDATE',
                [preferredBatchId, branchId]
            );
            if (prefRows.length) targetBatch = prefRows[0];
        }

        const fbCost = Number(fallbackUnitCost) || 0;
        if (!targetBatch && targetWhId) {
            const [candRows] = await conn.execute(
                `SELECT id, unit_price FROM warehouse_inventory
                 WHERE product_id = $1 AND warehouse_id = $2 AND branch_id = $3
                 ORDER BY CASE WHEN COALESCE(unit_price, 0.00) = $4::numeric THEN 0 ELSE 1 END ASC, id DESC
                 LIMIT 1 FOR UPDATE`,
                [productId, targetWhId, branchId, fbCost]
            );
            if (candRows.length) targetBatch = candRows[0];
        }

        if (targetBatch) {
            await conn.execute(
                'UPDATE warehouse_inventory SET current_stock = current_stock + $1 WHERE id = $2',
                [remaining, targetBatch.id]
            );
            restoredBatchIds.push(targetBatch.id);
        } else if (targetWhId) {
            const [insBatch] = await conn.execute(
                `INSERT INTO warehouse_inventory (warehouse_id, product_id, current_stock, initial_stock, unit_price, branch_id)
                 VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
                [targetWhId, productId, remaining, remaining, fbCost, branchId]
            );
            restoredBatchIds.push(insBatch.insertId || (insBatch[0] && insBatch[0].id));
        }

        rawRestoredCost += remaining * fbCost;
    }

    return {
        restoredCostTotal: roundCurrency(rawRestoredCost),
        weightedRestoredUnitCost: roundCurrency(rawRestoredCost / qtyToRestore),
        primaryBatchId: restoredBatchIds[0] || null
    };
}

module.exports = {
    roundCurrency,
    estimateFifoCost,
    consumeFifoStock,
    restoreFifoAllocations
};
