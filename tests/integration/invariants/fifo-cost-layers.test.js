'use strict';
/**
 * Integration Verification Suite: FIFO Inventory Valuation, Cost Layers & Profit Reconciliation
 *
 * Verifies all four end-to-end engineering invariants:
 *   1. Price increase on inbound shipment preserves existing batch & product cost layers.
 *   2. Cross-layer sales (both Retail POS and Wholesale Orders) allocate strictly in FIFO order
 *      and compute exact COGS = sum(qty_i * unit_cost_i) and profit = Revenue - COGS.
 *   3. Strict branch_id isolation across batches, cost previews, sales, returns, and analytics.
 *   4. Partial and full returns restore exact batches in reverse-consumption order and keep
 *      Analytics (Sales, COGS, Net Profit, Margin %, Branch Performance, Top Products, Categories)
 *      completely reconciled without double-counting Returned orders.
 */

const { resetDatabase, one, q } = require('../../helpers/db');
const { loginAs, clearSessions } = require('../../helpers/auth');

async function createIsolatedProduct(admin, name, sku, category, purchasePrice, sellingPrice) {
  const res = await admin.post('/api/products').send({
    name,
    base_uom: 'Piece',
    has_bulk: false,
  });
  expect(res.status).toBe(201);
  const prodId = res.body.product.id;
  await q(
    'UPDATE products SET sku = $1, category = $2, purchase_price = $3, price = $4 WHERE id = $5',
    [sku, category, purchasePrice, sellingPrice, prodId]
  );
  return prodId;
}

describe('FIFO Batch Cost Layers, Sales COGS, Returns & Analytics Reconciliation', () => {
  beforeEach(async () => {
    clearSessions();
    await resetDatabase();
  });

  test('Scenario 1: Price increase on inbound shipment preserves earlier batch costs and product prices', async () => {
    const admin = await loginAs('admin');
    const emp1 = await loginAs('emp1');
    const ana1 = await loginAs('ana1');

    const prodId = await createIsolatedProduct(admin, 'FIFO Serum A', 'FIFO-A-001', 'Injectable', 100, 200);

    const invBefore = await ana1.get('/api/analytics/summary?period=this_month');
    expect(invBefore.status).toBe(200);
    const baseInvVal = Number(invBefore.body.inventory_value.value);

    // Layer 1: 10 units @ 100
    const imp1 = await emp1.post('/api/imports').field('items', JSON.stringify([{
      product_id: prodId,
      warehouse_id: 1,
      supplier_id: 1,
      quantity: 10,
      unit_price: 100,
      batch_number: 'BATCH-OLD',
      expiry_date: '2029-12-31',
    }]));
    expect(imp1.status).toBe(201);

    // Layer 2: 10 units @ 150 (with same or even earlier expiry to verify pure FIFO order!)
    const imp2 = await emp1.post('/api/imports').field('items', JSON.stringify([{
      product_id: prodId,
      warehouse_id: 1,
      supplier_id: 1,
      quantity: 10,
      unit_price: 150,
      batch_number: 'BATCH-OLD',
      expiry_date: '2029-12-31',
    }]));
    expect(imp2.status).toBe(201);

    const batches = await q(
      'SELECT id, batch_number, current_stock, unit_price FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 AND branch_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(batches).toHaveLength(2);
    expect(Number(batches[0].current_stock)).toBe(10);
    expect(Number(batches[0].unit_price)).toBe(100);
    expect(Number(batches[1].current_stock)).toBe(10);
    expect(Number(batches[1].unit_price)).toBe(150);

    const prod = await one('SELECT quantity, purchase_price, price FROM products WHERE id = $1', [prodId]);
    expect(Number(prod.quantity)).toBe(20);
    expect(Number(prod.purchase_price)).toBe(100);
    expect(Number(prod.price)).toBe(200);

    const invAfter = await ana1.get('/api/analytics/summary?period=this_month');
    expect(Number(invAfter.body.inventory_value.value) - baseInvVal).toBeCloseTo(2500, 2);
  });

  test('Scenario 2A & 4B: Cross-layer Retail POS sale (COGS = 1300) and partial/full return reconciliation', async () => {
    const admin = await loginAs('admin');
    const emp1 = await loginAs('emp1');
    const pos1 = await loginAs('pos1');
    const ana1 = await loginAs('ana1');

    const prodId = await createIsolatedProduct(admin, 'FIFO Retail Med', 'FIFO-RET-01', 'Tablets', 100, 200);

    await emp1.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 1, supplier_id: 1, quantity: 10, unit_price: 100, batch_number: 'L1', expiry_date: '2029-06-01' },
    ]));
    await emp1.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 1, supplier_id: 1, quantity: 10, unit_price: 150, batch_number: 'L2', expiry_date: '2028-01-01' },
    ]));

    const openRes = await pos1.post('/api/retail/shifts/open').send({});
    expect(openRes.status).toBe(200);
    const shiftId = openRes.body.shift_id;

    // Sell 12 units @ 200 (revenue = 2400; spoofed frontend cost_price must be ignored)
    const saleRes = await pos1.post('/api/retail/sales').send({
      warehouse_id: 1,
      items: [{ product_id: prodId, qty: 12, unit_price: 200, cost_price: 999 }],
    });
    expect(saleRes.status).toBe(201);
    const saleId = saleRes.body.sale_id;

    // Verify FIFO batch depletion: 10 from 100-layer (0 left), 2 from 150-layer (8 left)
    const batchesAfterSale = await q(
      'SELECT id, batch_number, current_stock, unit_price FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(Number(batchesAfterSale[0].current_stock)).toBe(0);
    expect(Number(batchesAfterSale[1].current_stock)).toBe(8);

    const allocs = await q(
      "SELECT * FROM inventory_batch_allocations WHERE source_type = 'retail_sale' AND source_id = $1 ORDER BY id ASC",
      [saleId]
    );
    expect(allocs).toHaveLength(2);
    expect(Number(allocs[0].qty)).toBe(10);
    expect(Number(allocs[0].unit_cost)).toBe(100);
    expect(Number(allocs[1].qty)).toBe(2);
    expect(Number(allocs[1].unit_cost)).toBe(150);

    const saleItem = await one('SELECT * FROM retail_sale_items WHERE sale_id = $1 AND product_id = $2', [saleId, prodId]);
    expect(Number(saleItem.cost_total)).toBe(1300);
    expect(Number(saleItem.profit_amount)).toBe(1100);
    expect(Number(saleItem.cost_price)).toBeCloseTo(108.33, 2);

    const shiftRpt = await pos1.get(`/api/retail/shifts/${shiftId}/report`);
    expect(shiftRpt.status).toBe(200);
    expect(Number(shiftRpt.body.total_revenue)).toBe(2400);
    expect(Number(shiftRpt.body.total_cost)).toBe(1300);
    expect(Number(shiftRpt.body.total_profit)).toBe(1100);

    const summaryAfterSale = await ana1.get('/api/analytics/summary?period=this_month');
    expect(Number(summaryAfterSale.body.total_sales.value)).toBe(2400);
    expect(Number(summaryAfterSale.body.total_cogs.value)).toBe(1300);
    expect(Number(summaryAfterSale.body.total_net_profit.value)).toBe(1100);
    expect(Number(summaryAfterSale.body.total_net_profit.margin_pct)).toBeCloseTo(45.8, 1);

    // Partial POS Return of 4 units (restores 2 @ 150 + 2 @ 100 = 500 cost; refund = 800; returned profit = 300)
    const retRes = await pos1.post('/api/retail/returns').send({
      original_sale_id: saleId,
      warehouse_id: 1,
      items: [{ product_id: prodId, return_qty: 4, unit_price: 999, cost_price: 1 }],
    });
    expect(retRes.status).toBe(200);
    expect(Number(retRes.body.refund_total)).toBe(800);

    const batchesAfterRet = await q(
      'SELECT current_stock, unit_price FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(Number(batchesAfterRet[0].current_stock)).toBe(2);
    expect(Number(batchesAfterRet[1].current_stock)).toBe(10);

    const shiftRptAfterRet = await pos1.get(`/api/retail/shifts/${shiftId}/report`);
    expect(Number(shiftRptAfterRet.body.total_revenue)).toBe(1600);
    expect(Number(shiftRptAfterRet.body.total_cost)).toBe(800);
    expect(Number(shiftRptAfterRet.body.total_profit)).toBe(800);

    const summaryAfterRet = await ana1.get('/api/analytics/summary?period=this_month');
    expect(Number(summaryAfterRet.body.total_sales.value)).toBe(1600);
    expect(Number(summaryAfterRet.body.total_cogs.value)).toBe(800);
    expect(Number(summaryAfterRet.body.total_net_profit.value)).toBe(800);
    expect(Number(summaryAfterRet.body.total_net_profit.margin_pct)).toBe(50);
  });

  test('Scenario 2B & 4A: Cross-layer Wholesale Order (COGS = 1300), partial & full return + unified analytics', async () => {
    const admin = await loginAs('admin');
    const emp1 = await loginAs('emp1');
    const ana1 = await loginAs('ana1');

    const prodId = await createIsolatedProduct(admin, 'FIFO Order Med', 'FIFO-ORD-01', 'Devices', 100, 200);

    await emp1.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 1, supplier_id: 1, quantity: 10, unit_price: 100, batch_number: 'O1' },
    ]));
    await emp1.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 1, supplier_id: 1, quantity: 10, unit_price: 150, batch_number: 'O2' },
    ]));

    // FIFO preview check for 12 units
    const preview = await emp1.get(`/api/orders/product/${prodId}/cost-price?warehouse_id=1&qty=12&include_layers=1`);
    expect(preview.status).toBe(200);
    expect(Number(preview.body.estimated_cost_total)).toBe(1300);
    expect(preview.body.layers).toHaveLength(2);
    expect(preview.body.layers[0].allocated_qty).toBe(10);
    expect(preview.body.layers[1].allocated_qty).toBe(2);

    // Create wholesale order for doc-1
    const orderRes = await emp1.post('/api/orders').send({
      client_id: 'doc-1',
      warehouse_id: 1,
      items: [{ product_id: prodId, warehouse_id: 1, qty: 12, unit_price: 200 }],
    });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order_id;

    // Pending does not deduct stock yet
    const batchesPending = await q(
      'SELECT current_stock FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(Number(batchesPending[0].current_stock)).toBe(10);
    expect(Number(batchesPending[1].current_stock)).toBe(10);

    // Dispatch allocates FIFO layers cleanly
    const dispatchRes = await emp1.put(`/api/orders/${orderId}/dispatch`);
    expect(dispatchRes.status).toBe(200);

    const batchesDispatched = await q(
      'SELECT current_stock FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(Number(batchesDispatched[0].current_stock)).toBe(0);
    expect(Number(batchesDispatched[1].current_stock)).toBe(8);

    const oi = await one('SELECT * FROM order_items WHERE order_id = $1 AND product_id = $2', [orderId, prodId]);
    expect(oi.is_dispatched_allocated).toBe(true);
    expect(Number(oi.cost_total)).toBe(1300);
    expect(Number(oi.profit_amount)).toBe(1100);

    // Verify all Analytics endpoints match 2400 / 1300 / 1100
    const sumRes = await ana1.get('/api/analytics/summary?period=this_month');
    expect(Number(sumRes.body.total_sales.value)).toBe(2400);
    expect(Number(sumRes.body.total_cogs.value)).toBe(1300);
    expect(Number(sumRes.body.total_net_profit.value)).toBe(1100);
    expect(Number(sumRes.body.total_net_profit.margin_pct)).toBeCloseTo(45.8, 1);

    const bpRes = await ana1.get('/api/analytics/branch-performance?period=this_month');
    expect(bpRes.status).toBe(200);
    const b1 = bpRes.body.branches.find(b => b.branch_id === 1);
    expect(Number(b1.total_sales)).toBe(2400);
    expect(Number(b1.total_cogs)).toBe(1300);
    expect(Number(b1.total_profit)).toBe(1100);

    const topRes = await ana1.get('/api/analytics/top-products?period=this_month');
    expect(topRes.status).toBe(200);
    expect(Number(topRes.body.products[0].total_cogs)).toBe(1300);
    expect(Number(topRes.body.products[0].total_profit)).toBe(1100);

    const catRes = await ana1.get('/api/analytics/category-distribution?period=this_month');
    expect(catRes.status).toBe(200);
    expect(Number(catRes.body.categories[0].total_cogs)).toBe(1300);
    expect(Number(catRes.body.categories[0].total_profit)).toBe(1100);

    // Partial return of 4 units via POST /api/orders/:id/return
    const partRet = await emp1.post(`/api/orders/${orderId}/return`).send({
      items: [{ item_id: oi.id, return_qty: 4, return_reason: 'Damaged outer carton' }],
    });
    expect(partRet.status).toBe(200);
    expect(Number(partRet.body.refund_amount)).toBe(800);

    const batchesPartRet = await q(
      'SELECT current_stock FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(Number(batchesPartRet[0].current_stock)).toBe(2);
    expect(Number(batchesPartRet[1].current_stock)).toBe(10);

    const sumPartRet = await ana1.get('/api/analytics/summary?period=this_month');
    expect(Number(sumPartRet.body.total_sales.value)).toBe(1600);
    expect(Number(sumPartRet.body.total_cogs.value)).toBe(800);
    expect(Number(sumPartRet.body.total_net_profit.value)).toBe(800);
    expect(Number(sumPartRet.body.total_net_profit.margin_pct)).toBe(50);

    // Also place a second healthy order of 1 unit from remaining 2 @ 100 so we prove full return on Order #1 does NOT corrupt Order #2!
    const order2Res = await emp1.post('/api/orders').send({
      client_id: 'doc-1',
      warehouse_id: 1,
      items: [{ product_id: prodId, warehouse_id: 1, qty: 1, unit_price: 200 }],
    });
    expect(order2Res.status).toBe(201);
    const disp2 = await emp1.put(`/api/orders/${order2Res.body.order_id}/dispatch`);
    expect(disp2.status).toBe(200);

    // Now return the remaining 8 units of Order #1 via unified returns engine POST /api/returns/process
    const fullRet = await emp1.post('/api/returns/process').send({
      original_invoice_id: String(orderId),
      return_reason: 'Final order return',
      items: [{ item_id: oi.id, product_id: prodId, return_qty: 8 }],
    });
    expect(fullRet.status).toBe(200);
    expect(Number(fullRet.body.total_refund)).toBe(1600);

    const order1After = await one('SELECT status FROM orders WHERE id = $1', [orderId]);
    expect(order1After.status).toBe('Returned');

    // Only Order #2 (1 unit @ sell 200, cost 100) should remain cleanly in Analytics!
    const sumFinal = await ana1.get('/api/analytics/summary?period=this_month');
    expect(Number(sumFinal.body.total_sales.value)).toBe(200);
    expect(Number(sumFinal.body.total_cogs.value)).toBe(100);
    expect(Number(sumFinal.body.total_net_profit.value)).toBe(100);
    expect(Number(sumFinal.body.total_net_profit.margin_pct)).toBe(50);

    // Remaining stock: Batch O1 had 10 - 10 + 2 (ret4) - 1 (order2) + 8 (ret8) = 9 units; Batch O2 = 10 units
    const batchesFinal = await q(
      'SELECT current_stock FROM warehouse_inventory WHERE product_id = $1 AND warehouse_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(Number(batchesFinal[0].current_stock)).toBe(9);
    expect(Number(batchesFinal[1].current_stock)).toBe(10);
  });

  test('Scenario 3: Strict branch isolation keeps Branch 2 batches, costs, sales & analytics completely separate', async () => {
    const admin = await loginAs('admin');
    const emp1 = await loginAs('emp1');
    const emp2 = await loginAs('emp2');
    const pos2 = await loginAs('pos2');
    const ana1 = await loginAs('ana1');
    const ana2 = await loginAs('ana2');

    const prodId = await createIsolatedProduct(admin, 'Shared Catalog Med', 'FIFO-ISO-01', 'Consumables', 100, 200);

    // Branch 1 receives 10 @ 100 and 10 @ 150
    await emp1.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 1, supplier_id: 1, quantity: 10, unit_price: 100, batch_number: 'B1-100' },
    ]));
    await emp1.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 1, supplier_id: 1, quantity: 10, unit_price: 150, batch_number: 'B1-150' },
    ]));

    // Branch 2 receives 5 @ 80 in warehouse 3 (supplier 3)
    const impB2 = await emp2.post('/api/imports').field('items', JSON.stringify([
      { product_id: prodId, warehouse_id: 3, supplier_id: 3, quantity: 5, unit_price: 80, batch_number: 'B2-80' },
    ]));
    expect(impB2.status).toBe(201);

    // Branch 2 cost preview must see 80 (never Branch 1's 100/150)
    const prev2 = await emp2.get(`/api/orders/product/${prodId}/cost-price?warehouse_id=3&qty=3&include_layers=1`);
    expect(prev2.status).toBe(200);
    expect(Number(prev2.body.cost_price)).toBe(80);
    expect(Number(prev2.body.estimated_cost_total)).toBe(240);

    // Branch 2 Retail sale: 3 units @ 200 -> COGS = 240, Profit = 360
    const openB2 = await pos2.post('/api/retail/shifts/open').send({});
    expect(openB2.status).toBe(200);
    const saleB2 = await pos2.post('/api/retail/sales').send({
      warehouse_id: 3,
      items: [{ product_id: prodId, qty: 3, unit_price: 200 }],
    });
    expect(saleB2.status).toBe(201);

    // Branch 1 Analytics sees 0 sales (even if querying ?branch_id=2), Branch 2 Analytics sees 600 sales / 240 COGS / 360 profit
    const a1 = await ana1.get('/api/analytics/summary?period=this_month&branch_id=2');
    expect(Number(a1.body.total_sales.value)).toBe(0);
    expect(Number(a1.body.total_cogs.value)).toBe(0);
    expect(Number(a1.body.total_net_profit.value)).toBe(0);

    const a2 = await ana2.get('/api/analytics/summary?period=this_month&branch_id=1');
    expect(Number(a2.body.total_sales.value)).toBe(600);
    expect(Number(a2.body.total_cogs.value)).toBe(240);
    expect(Number(a2.body.total_net_profit.value)).toBe(360);

    // Verify Branch 1's 2 batches remained completely untouched
    const b1Batches = await q(
      'SELECT current_stock, unit_price FROM warehouse_inventory WHERE product_id = $1 AND branch_id = 1 ORDER BY id ASC',
      [prodId]
    );
    expect(b1Batches).toHaveLength(2);
    expect(Number(b1Batches[0].current_stock)).toBe(10);
    expect(Number(b1Batches[0].unit_price)).toBe(100);
    expect(Number(b1Batches[1].current_stock)).toBe(10);
    expect(Number(b1Batches[1].unit_price)).toBe(150);
  });
});
