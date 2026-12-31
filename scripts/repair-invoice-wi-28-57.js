/**
 * Al-Quds Medical ERP — Safe Targeted Invoice Repair Script (wi_id 28..57)
 *
 * Defaults to --dry-run (read-only preview of all proposed changes).
 * Requires explicit --apply to execute inside a single BEGIN ... COMMIT transaction.
 *
 * Usage:
 *   node scripts/repair-invoice-wi-28-57.js           # Dry-run (default)
 *   node scripts/repair-invoice-wi-28-57.js --dry-run # Explicit dry-run
 *   node scripts/repair-invoice-wi-28-57.js --apply   # Apply inside transaction
 */

const db = require('../db');

const TARGET_WI_IDS = [30, 31, 33, 38, 41, 55];
const TARGET_PROD_IDS = [306, 310, 311, 313, 314, 321, 336];

async function main() {
    const args = process.argv.slice(2);
    const isApply = args.includes('--apply');
    const mode = isApply ? 'APPLY' : 'DRY-RUN';

    console.log(`\n=== Targeted Invoice Repair (wi_id 28..57) [${mode}] ===`);

    const [dbInfo] = await db.query('SELECT current_database() AS db_name');
    console.log(`Target database: ${dbInfo[0].db_name}`);

    // 1. Branch/Warehouse context check for wi_id 28..57
    const [scopeRows] = await db.query(`
        SELECT wi.warehouse_id, w.name AS warehouse_name, wi.branch_id,
               COUNT(*)::int AS row_count, COALESCE(SUM(wi.current_stock), 0)::int AS total_qty
        FROM warehouse_inventory wi
        LEFT JOIN warehouses w ON w.id = wi.warehouse_id
        WHERE wi.id BETWEEN 28 AND 57
        GROUP BY wi.warehouse_id, w.name, wi.branch_id
        ORDER BY wi.warehouse_id
    `);
    console.log('\n--- Branch / Warehouse Context (wi_id 28..57) ---');
    console.table(scopeRows);
    console.log('Note: Rows remain in warehouse_id=19 / branch_id=2 (no cross-branch move performed).');

    // 2. Audit import_logs source for prod_id=314 (1900 stock)
    const [logs314] = await db.query(`
        SELECT id, product_id, warehouse_id, branch_id, quantity, unit_price, status, created_at
        FROM import_logs
        WHERE product_id = 314
        ORDER BY id ASC
    `);
    console.log('\n--- Audit: import_logs source for prod_id=314 ("جوانتي معقم م 7 الترا") ---');
    console.table(logs314);

    // 3. Fetch current state of target warehouse_inventory & products rows
    const [currentWi] = await db.query(`
        SELECT wi.id AS wi_id, wi.product_id, p.name AS prod_name, wi.warehouse_id, wi.branch_id,
               wi.current_stock, wi.unit_price::text AS wi_unit_price, wi.expiry_date::text AS expiry_date
        FROM warehouse_inventory wi
        JOIN products p ON p.id = wi.product_id
        WHERE wi.id = ANY($1)
        ORDER BY wi.id
    `, [TARGET_WI_IDS]);

    const [currentProds] = await db.query(`
        SELECT id AS product_id, name, quantity, price::text, purchase_price::text
        FROM products
        WHERE id = ANY($1)
        ORDER BY id
    `, [TARGET_PROD_IDS]);

    const wiById = new Map(currentWi.map((r) => [r.wi_id, r]));
    const prodById = new Map(currentProds.map((r) => [r.product_id, r]));

    // Build proposed diff list
    const diffs = [];

    // Fix 1: قسطرة CVB م 7 (wi_id=33, prod_id=313) -> unit_price 52.00
    const wi33 = wiById.get(33);
    const p313 = prodById.get(313);
    if (wi33 && p313 && (parseFloat(wi33.wi_unit_price) !== 52 || parseFloat(p313.purchase_price) !== 52)) {
        diffs.push({
            item: 'قسطرة CVB م 7',
            table: 'warehouse_inventory (wi_id=33) + products (id=313)',
            before: `wi.unit_price=${wi33.wi_unit_price}, p.purchase_price=${p313.purchase_price}, qty=${wi33.current_stock}`,
            after: `wi.unit_price=52.00, p.purchase_price=52.00, qty=${wi33.current_stock} (14 × 52 = 728.00)`
        });
    }

    // Fix 2: فرشة الات / طقم فرشة ألات (wi_id=55, prod_id=336) -> qty 190, unit_price 12.00
    const wi55 = wiById.get(55);
    const p336 = prodById.get(336);
    if (wi55 && p336 && (wi55.current_stock !== 190 || parseFloat(wi55.wi_unit_price) !== 12 || parseFloat(p336.purchase_price) !== 12)) {
        diffs.push({
            item: 'طقم فرشة ألات (فرشة الات)',
            table: 'warehouse_inventory (wi_id=55) + products (id=336)',
            before: `qty=${wi55.current_stock}, wi.unit_price=${wi55.wi_unit_price}, p.purchase_price=${p336.purchase_price}`,
            after: `qty=190, wi.unit_price=12.00, p.purchase_price=12.00 (190 × 12 = 2280.00)`
        });
    }

    // Fix 3: درسينج 10×25 معقم بالعلبة (prod_id=311) separated from درسينج 10×20 معقم بالعلبة (wi_id=31, prod_id=306)
    const wi31 = wiById.get(31);
    const p306 = prodById.get(306);
    const p311 = prodById.get(311);
    if (wi31 && p306 && p311 && wi31.product_id !== 311) {
        diffs.push({
            item: 'درسينج 10×25 معقم بالعلبة (فصل عن 10×20)',
            table: 'warehouse_inventory (wi_id=31) + products (306 -> 311)',
            before: `wi_id=31 on prod_id=${wi31.product_id} (${p306.name}), p306.qty=${p306.quantity}, p311.qty=${p311.quantity}`,
            after: `wi_id=31 on prod_id=311 (${p311.name}), qty=30, unit_price=40.00; p306.qty=0, p311.qty=30, p311.purchase_price=40.00`
        });
    }

    // Fix 4: جوانتي معقم م 7 + م 7 ألترا (wi_id=38, prod_id=314) -> 1900 -> 360 (200 + 160) at 11.00
    const wi38 = wiById.get(38);
    const p314 = prodById.get(314);
    if (wi38 && p314 && (wi38.current_stock !== 360 || p314.quantity !== 360 || parseFloat(wi38.wi_unit_price) !== 11)) {
        diffs.push({
            item: 'جوانتي معقم م 7 الترا (200 + 160)',
            table: 'warehouse_inventory (wi_id=38) + products (id=314)',
            before: `qty=${wi38.current_stock} (import_logs: 1600 + 300), wi.unit_price=${wi38.wi_unit_price}`,
            after: `qty=360 (200 + 160), wi.unit_price=11.00, p314.qty=360`
        });
    }

    // Fix 5: جمع بول كبار الترا (wi_id=30, prod_id=310) -> qty 600 -> 60, keep unit_price 8.50
    const wi30 = wiById.get(30);
    const p310 = prodById.get(310);
    if (wi30 && p310 && (wi30.current_stock !== 60 || p310.quantity !== 60)) {
        diffs.push({
            item: 'جمع بول كبار الترا',
            table: 'warehouse_inventory (wi_id=30) + products (id=310)',
            before: `qty=${wi30.current_stock}, p310.qty=${p310.quantity}, wi.unit_price=${wi30.wi_unit_price}`,
            after: `qty=60, p310.qty=60, wi.unit_price=8.50`
        });
    }

    // Fix 6: شفاط جراحي م 12 ألترا (wi_id=41, prod_id=321) -> expiry_date 0030-04-12 -> 2030-04-01
    const wi41 = wiById.get(41);
    if (wi41 && wi41.expiry_date !== '2030-04-01') {
        diffs.push({
            item: 'شفاط جراحي م 12 ألترا',
            table: 'warehouse_inventory (wi_id=41)',
            before: `expiry_date=${wi41.expiry_date}`,
            after: `expiry_date=2030-04-01`
        });
    }

    console.log(`\n--- Proposed Repairs Diff (${diffs.length} remaining) ---`);
    if (diffs.length > 0) {
        console.table(diffs);
    } else {
        console.log('No remaining discrepancies found (0 repairs needed).');
    }

    const [beforeTotals] = await db.query(`
        SELECT COUNT(*)::int AS wi_rows,
               COALESCE(SUM(current_stock), 0)::int AS total_units,
               COALESCE(SUM(current_stock * unit_price), 0)::numeric(12,2) AS total_batch_value
        FROM warehouse_inventory
        WHERE id BETWEEN 28 AND 57
    `);
    console.log('Before (wi_id 28..57):', beforeTotals[0]);

    if (!isApply) {
        console.log('\n[DRY-RUN] No changes written to PostgreSQL. Re-run with --apply to commit.');
        process.exit(0);
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();

        // 1. قسطرة CVB م 7
        await conn.execute('UPDATE warehouse_inventory SET unit_price = 52.00 WHERE id = 33 AND product_id = 313');
        await conn.execute('UPDATE products SET purchase_price = 52.00 WHERE id = 313');

        // 2. طقم فرشة ألات (فرشة الات)
        await conn.execute('UPDATE warehouse_inventory SET current_stock = 190, unit_price = 12.00 WHERE id = 55 AND product_id = 336');
        await conn.execute('UPDATE products SET quantity = 190, purchase_price = 12.00 WHERE id = 336');

        // 3. درسينج 10×25 معقم بالعلبة (re-point wi_id=31 from 306 to 311, sync quantities from warehouse_inventory)
        await conn.execute('UPDATE warehouse_inventory SET product_id = 311 WHERE id = 31 AND product_id = 306');
        await conn.execute('UPDATE products SET quantity = COALESCE((SELECT SUM(current_stock) FROM warehouse_inventory WHERE product_id = 306), 0), purchase_price = 0.00 WHERE id = 306');
        await conn.execute('UPDATE products SET quantity = COALESCE((SELECT SUM(current_stock) FROM warehouse_inventory WHERE product_id = 311), 0), purchase_price = 40.00 WHERE id = 311');

        // 4. جوانتي معقم م 7 الترا (reconcile 1900 -> 360)
        await conn.execute('UPDATE warehouse_inventory SET current_stock = 360, unit_price = 11.00 WHERE id = 38 AND product_id = 314');
        await conn.execute('UPDATE products SET quantity = 360 WHERE id = 314');

        // 5. جمع بول كبار الترا (reconcile 600 -> 60)
        await conn.execute('UPDATE warehouse_inventory SET current_stock = 60 WHERE id = 30 AND product_id = 310');
        await conn.execute('UPDATE products SET quantity = 60 WHERE id = 310');

        // 6. شفاط جراحي م 12 ألترا (fix expiry_date)
        await conn.execute("UPDATE warehouse_inventory SET expiry_date = '2030-04-01' WHERE id = 41 AND product_id = 321");

        await conn.commit();
        console.log('\n[APPLY] Committed transaction successfully.');
    } catch (err) {
        await conn.rollback();
        console.error('\n[APPLY] Error occurred, transaction rolled back:', err.message);
        process.exit(1);
    } finally {
        conn.release();
    }

    const [afterTotals] = await db.query(`
        SELECT COUNT(*)::int AS wi_rows,
               COALESCE(SUM(current_stock), 0)::int AS total_units,
               COALESCE(SUM(current_stock * unit_price), 0)::numeric(12,2) AS total_batch_value
        FROM warehouse_inventory
        WHERE id BETWEEN 28 AND 57
    `);
    console.log('After (wi_id 28..57):', afterTotals[0]);
    process.exit(0);
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
