const pool = require('../db');
const {
    roundCurrency,
    estimateFifoCost,
    consumeFifoStock,
    restoreFifoAllocations
} = require('../utils/fifoInventory');

// ── Branch Configuration Dictionary (fallback when DB branch data is incomplete) ──
const BRANCH_CONFIG = {
    1: {
        name: 'مركز القدس 1 للمستلزمات والاجهزة الطبية',
        address: 'اسوان - النفق - عماره الدكتور عبد الحميد',
        phones: '01114459296 - 01152950806'
    },
    2: {
        name: 'مركز القدس 2 للمستلزمات والأجهزة الطبية',
        address: 'اسوان - السيل - شارع المشرحه بجوار مستشفي اسوان الجامعي - مركز القدس 2',
        phones: '01155675246- 01221884709- 01220212028 - 01227831253'
    }
};

// Generate Next Order Code
async function nextOrderCode() {
    const [[{ maxCode }]] = await pool.execute(
        `SELECT MAX(CAST(SPLIT_PART(order_number, '-', 3) AS INTEGER)) AS "maxCode" FROM orders`
    );
    const next = (maxCode || 1000) + 1;
    const year = new Date().getFullYear();
    return `#ORD-${year}-${next}`;
}

// ── Helper: resolve client from rawId (e.g. "doc-5", "pharm-3") ──────────────
async function resolveClient(connection, rawClientId) {
    const [type, actualId] = rawClientId.split(/[-_]/);
    const typeClean = type ? type.trim() : '';
    const numId = actualId ? actualId.trim() : null;

    let client = null;
    let isDoctor = false;
    let dbClientId = null;
    let dbPharmacyId = null;

    if (typeClean === 'doc') {
        const [[doc]] = await connection.execute(
            'SELECT id, name, COALESCE(credit_limit, 60000) as credit_limit, COALESCE(total_debt, 0) as total_debt FROM doctors WHERE id = ?',
            [numId]
        );
        client = doc;
        isDoctor = true;
        dbClientId = numId;
    } else if (typeClean === 'pharm') {
        const [[pharm]] = await connection.execute(
            'SELECT id, name, COALESCE(credit_limit, 20000) as credit_limit, COALESCE(total_debt, 0) as total_debt FROM pharmacies WHERE id = ?',
            [numId]
        );
        client = pharm;
        isDoctor = false;
        dbPharmacyId = numId;
    }

    return { client, isDoctor, dbClientId, dbPharmacyId };
}

// ── Helper: update client debt and log transaction ────────────────────────────
async function updateClientDebt(connection, client, isDoctor, amount, type, orderId, branchId) {
    if (isDoctor) {
        await connection.execute(
            'UPDATE doctors SET total_debt = COALESCE(total_debt, 0) + ? WHERE id = ?',
            [amount, client.id]
        );
        await connection.execute(
            'INSERT INTO client_transactions (client_id, type, amount, reference_id, branch_id) VALUES (?, ?, ?, ?, ?)',
            [client.id, type, amount, orderId, branchId]
        );
    } else {
        await connection.execute(
            'UPDATE pharmacies SET total_debt = COALESCE(total_debt, 0) + ? WHERE id = ?',
            [amount, client.id]
        );
        await connection.execute(
            'INSERT INTO client_transactions (pharmacy_id, type, amount, reference_id, branch_id) VALUES (?, ?, ?, ?, ?)',
            [client.id, type, amount, orderId, branchId]
        );
    }
}

// ── GET /api/orders/product/:id/cost-price ─────────────────────────────────────
// Returns branch-scoped FIFO cost preview for the requested quantity/warehouse.
const getCostPrice = async (req, res, next) => {
    try {
        const { id } = req.params;
        const warehouseId = req.query.warehouse_id ? parseInt(req.query.warehouse_id, 10) : null;
        const qty = req.query.qty ? Math.max(parseInt(req.query.qty, 10) || 1, 1) : 1;

        if (warehouseId) {
            const [[wh]] = await pool.execute(
                'SELECT id FROM warehouses WHERE id = ? AND branch_id = ?',
                [warehouseId, req.branchId]
            );
            if (!wh) {
                return res.status(400).json({ error: 'Selected warehouse does not belong to the active branch.' });
            }
        }

        const [[product]] = await pool.execute(
            'SELECT id, name, purchase_price, price FROM products WHERE id = ? AND is_deleted = 0',
            [id]
        );
        if (!product) return res.status(404).json({ error: 'Product not found' });

        const fifoPreview = await estimateFifoCost(pool, {
            branchId: req.branchId,
            warehouseId,
            productId: product.id,
            qty,
            fallbackUnitCost: parseFloat(product.purchase_price) || 0
        });

        const payload = {
            product_id: product.id,
            name: product.name,
            cost_price: fifoPreview.weightedUnitCost,
            selling_price: parseFloat(product.price) || 0
        };

        if (req.query.warehouse_id || req.query.qty || req.query.include_layers) {
            payload.estimated_cost_total = fifoPreview.estimatedCostTotal;
            payload.available_stock = fifoPreview.totalAvailable;
            payload.layers = fifoPreview.layers;
            payload.reference_purchase_price = parseFloat(product.purchase_price) || 0;
        }

        res.json(payload);
    } catch (err) { next(err); }
};

// GET /api/orders/clients
const getClients = async (req, res, next) => {
    try {
        const branchId = req.branchId;
        const [docs] = await pool.execute(
            "SELECT CONCAT('doc-', id) as id, name FROM doctors WHERE branch_id = ? ORDER BY name ASC",
            [branchId]
        );
        const [pharms] = await pool.execute(
            "SELECT CONCAT('pharm-', id) as id, name FROM pharmacies WHERE branch_id = ? ORDER BY name ASC",
            [branchId]
        );
        const clients = [...docs, ...pharms].sort((a, b) => a.name.localeCompare(b.name));
        res.json(clients);
    } catch (err) { next(err); }
};

// GET /api/clients/:id/summary
const getClientSummary = async (req, res, next) => {
    try {
        const rawId = req.params.id;
        const [type, id] = rawId.split(/[-_]/);

        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');
        let branchId = req.branchId;
        if (isAdmin && req.query.branch_id) {
            const parsed = parseInt(req.query.branch_id);
            if (!isNaN(parsed) && parsed > 0) branchId = parsed;
        }
        if (!branchId && req.user) {
            branchId = req.user.active_branch_id || req.user.assigned_branch_id;
        }

        let clientQuery = '';
        let txQuery = '';
        let clientParams = [id];
        let txParams = [id];

        if (type === 'doc') {
            if (branchId) {
                clientQuery = 'SELECT *, location as address, COALESCE(credit_limit, 60000) as credit_limit, COALESCE(total_debt, 0) as total_debt FROM doctors WHERE id = ? AND branch_id = ?';
                clientParams.push(branchId);
                txQuery = 'SELECT type, amount, date, reference_id FROM client_transactions WHERE client_id = ? AND branch_id = ? ORDER BY date DESC LIMIT 5';
                txParams.push(branchId);
            } else {
                clientQuery = 'SELECT *, location as address, COALESCE(credit_limit, 60000) as credit_limit, COALESCE(total_debt, 0) as total_debt FROM doctors WHERE id = ?';
                txQuery = 'SELECT type, amount, date, reference_id FROM client_transactions WHERE client_id = ? ORDER BY date DESC LIMIT 5';
            }
        } else if (type === 'pharm') {
            if (branchId) {
                clientQuery = 'SELECT *, area as address, COALESCE(credit_limit, 20000) as credit_limit, COALESCE(total_debt, 0) as total_debt FROM pharmacies WHERE id = ? AND branch_id = ?';
                clientParams.push(branchId);
                txQuery = 'SELECT type, amount, date, reference_id FROM client_transactions WHERE pharmacy_id = ? AND branch_id = ? ORDER BY date DESC LIMIT 5';
                txParams.push(branchId);
            } else {
                clientQuery = 'SELECT *, area as address, COALESCE(credit_limit, 20000) as credit_limit, COALESCE(total_debt, 0) as total_debt FROM pharmacies WHERE id = ?';
                txQuery = 'SELECT type, amount, date, reference_id FROM client_transactions WHERE pharmacy_id = ? ORDER BY date DESC LIMIT 5';
            }
        } else {
            return res.status(400).json({ error: 'Invalid client prefix format' });
        }

        const [[client]] = await pool.execute(clientQuery, clientParams);
        if (!client) return res.status(404).json({ error: 'Client not found in the active branch' });

        const [transactions] = await pool.execute(txQuery, txParams);

        res.json({ client, transactions });
    } catch (err) { next(err); }
};

// GET /api/orders
const getOrders = async (req, res, next) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 50, 100);
        const offset = Math.max(parseInt(req.query.offset) || 0, 0);
        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');

        let whereClause = '';
        let params = [];
        if (!isAdmin) {
            whereClause = 'WHERE o.branch_id = ?';
            params.push(req.branchId);
        }

        const countQuery = `SELECT COUNT(*) AS total FROM orders ${whereClause ? 'WHERE branch_id = ?' : ''}`;
        const [[{ total }]] = await pool.execute(countQuery, params);

        const [orders] = await pool.execute(`
            SELECT 
                o.id, o.order_number, o.created_at, o.total_amount, o.status, o.branch_id,
                COALESCE(d.name, p.name) as client_name,
                COALESCE(o.client_id, o.pharmacy_id) as client_id
            FROM orders o
            LEFT JOIN doctors d ON o.client_id = d.id
            LEFT JOIN pharmacies p ON o.pharmacy_id = p.id
            ${whereClause}
            ORDER BY o.created_at DESC
            LIMIT ${limit} OFFSET ${offset}
        `, params);

        res.json({ orders, total, limit, offset });
    } catch (err) { next(err); }
};

// GET /api/orders/:id/details — full order with client info + items + branch + employee (for PDF export)
const getOrderById = async (req, res, next) => {
    try {
        const orderId = req.params.id;
        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');

        const [[order]] = await pool.execute(`
            SELECT o.*,
                   COALESCE(d.name, p.name) AS client_name,
                   COALESCE(d.phone, p.phone, '') AS client_phone,
                   COALESCE(d.email, '') AS client_email,
                   COALESCE(d.location, p.area, '') AS client_address,
                   b.name AS branch_db_name,
                   b.address AS branch_db_address,
                   b.phone AS branch_db_phones,
                   s.name AS employee_name
            FROM orders o
            LEFT JOIN doctors d ON o.client_id = d.id
            LEFT JOIN pharmacies p ON o.pharmacy_id = p.id
            LEFT JOIN branches b ON o.branch_id = b.id
            LEFT JOIN staff s ON o.created_by = s.id
            WHERE o.id = ?
        `, [orderId]);

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        if (!isAdmin && order.branch_id !== req.branchId) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Resolve branch metadata: prefer DB values, fall back to config dictionary
        const branchId = order.branch_id || 1;
        const fallback = BRANCH_CONFIG[branchId] || BRANCH_CONFIG[2];
        order.branch_display_name = order.branch_db_name || fallback.name;
        order.branch_display_address = order.branch_db_address || fallback.address;
        order.branch_display_phones = order.branch_db_phones || fallback.phones;
        order.employee_display_name = order.employee_name || '';

        const [items] = await pool.execute(`
            SELECT oi.*, p.name as product_name
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [orderId]);

        order.items = items;
        res.json({ success: true, order });
    } catch (err) { next(err); }
};

// GET /api/orders/:id/items
const getOrderItems = async (req, res, next) => {
    try {
        const orderId = req.params.id;
        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');

        const [[order]] = await pool.execute('SELECT id, branch_id FROM orders WHERE id = ?', [orderId]);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (!isAdmin && order.branch_id !== req.branchId) {
            return res.status(404).json({ error: 'Order not found' });
        }

        const [items] = await pool.execute(`
            SELECT oi.*, p.name as product_name
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        `, [orderId]);
        res.json(items);
    } catch (err) { next(err); }
};

// POST /api/orders
// Creates the order, inserts items, and immediately records debt on the customer ledger.
const createOrder = async (req, res, next) => {
    const { client_id: rawClientId, warehouse_id, expected_delivery, items } = req.body;

    if (!rawClientId || !warehouse_id || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Client, warehouse, and items are required.' });
    }

    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Validate header warehouse strictly belongs to caller branch
        const [[headerWh]] = await connection.execute(
            'SELECT id FROM warehouses WHERE id = ? AND branch_id = ?',
            [warehouse_id, req.branchId]
        );
        if (!headerWh) {
            await connection.rollback();
            return res.status(400).json({ error: 'Selected warehouse does not belong to the active branch.' });
        }

        // Resolve client
        const { client, isDoctor, dbClientId, dbPharmacyId } = await resolveClient(connection, rawClientId);
        if (!client) {
            await connection.rollback();
            return res.status(404).json({ error: 'Client not found in database.' });
        }

        // Validate items and compute total + projected FIFO cost per line
        let totalAmount = 0;
        const preparedItems = [];
        for (const item of items) {
            const qty = parseInt(item.qty, 10);
            const unitPrice = parseFloat(item.unit_price);
            const itemWhId = parseInt(item.warehouse_id || warehouse_id, 10);

            if (!qty || qty <= 0 || isNaN(unitPrice) || unitPrice < 0) {
                await connection.rollback();
                return res.status(400).json({ error: 'Valid item qty (> 0) and unit_price (>= 0) are required.' });
            }

            if (itemWhId !== parseInt(warehouse_id, 10)) {
                const [[itemWh]] = await connection.execute(
                    'SELECT id FROM warehouses WHERE id = ? AND branch_id = ?',
                    [itemWhId, req.branchId]
                );
                if (!itemWh) {
                    await connection.rollback();
                    return res.status(400).json({ error: 'Item warehouse does not belong to the active branch.' });
                }
            }

            const [[prod]] = await connection.execute(
                'SELECT id, purchase_price FROM products WHERE id = ? AND is_deleted = 0',
                [item.product_id]
            );
            if (!prod) {
                await connection.rollback();
                return res.status(404).json({ error: `Product ID ${item.product_id} not found.` });
            }

            const subtotal = roundCurrency(qty * unitPrice);
            totalAmount = roundCurrency(totalAmount + subtotal);

            let projectedBasePrice = 0;
            let projectedCostTotal = 0;
            let projectedProfit = 0;

            if (item.inventory_id) {
                const [[batch]] = await connection.execute(
                    'SELECT id, COALESCE(unit_price, 0.00) AS unit_cost FROM warehouse_inventory WHERE id = ? AND warehouse_id = ? AND product_id = ? AND branch_id = ?',
                    [item.inventory_id, itemWhId, item.product_id, req.branchId]
                );
                if (!batch) {
                    await connection.rollback();
                    return res.status(400).json({ error: `Selected batch ID ${item.inventory_id} was not found in the active branch/warehouse.` });
                }
                projectedBasePrice = roundCurrency(Number(batch.unit_cost) || 0);
                projectedCostTotal = roundCurrency(projectedBasePrice * qty);
                projectedProfit = projectedCostTotal > 0 ? roundCurrency(subtotal - projectedCostTotal) : 0;
            } else {
                const fifoEst = await estimateFifoCost(connection, {
                    branchId: req.branchId,
                    warehouseId: itemWhId,
                    productId: item.product_id,
                    qty,
                    fallbackUnitCost: 0
                });

                if (fifoEst.allocatedQty > 0) {
                    projectedBasePrice = fifoEst.weightedUnitCost;
                    projectedCostTotal = fifoEst.estimatedCostTotal;
                    projectedProfit = projectedCostTotal > 0 ? roundCurrency(subtotal - projectedCostTotal) : 0;
                } else {
                    projectedBasePrice = parseFloat(prod.purchase_price) || parseFloat(item.base_price) || 0;
                    projectedCostTotal = roundCurrency(projectedBasePrice * qty);
                    projectedProfit = projectedCostTotal > 0
                        ? roundCurrency(subtotal - projectedCostTotal)
                        : roundCurrency((parseFloat(item.profit_margin) || 0) * qty);
                }
            }

            const margin = projectedBasePrice > 0
                ? roundCurrency(unitPrice - projectedBasePrice)
                : (parseFloat(item.profit_margin) || 0);

            preparedItems.push({
                product_id: item.product_id,
                warehouse_id: itemWhId,
                qty,
                basePrice: projectedBasePrice,
                unitPrice,
                margin,
                subtotal,
                costTotal: projectedCostTotal,
                profitAmount: projectedProfit,
                inventory_id: item.inventory_id || null
            });
        }

        const orderNumber = await nextOrderCode();

        // Credit limit check BEFORE creating the order
        const newDebt = parseFloat(client.total_debt) + totalAmount;
        if (newDebt > parseFloat(client.credit_limit)) {
            throw new Error(
                `Credit Limit Exceeded. ` +
                `Limit: $${Number(client.credit_limit).toFixed(2)}, ` +
                `Current Debt: $${Number(client.total_debt).toFixed(2)}, ` +
                `This Order: $${totalAmount.toFixed(2)}. ` +
                `New Total Would Be: $${newDebt.toFixed(2)}.`
            );
        }

        const createdByStaffId = req.user?.userId || req.user?.id || null;

        // Insert order
        const [orderResult] = await connection.execute(
            `INSERT INTO orders (order_number, client_id, pharmacy_id, warehouse_id, expected_delivery, total_amount, status, branch_id, created_by) VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?)`,
            [orderNumber, dbClientId, dbPharmacyId, warehouse_id, expected_delivery || null, totalAmount, req.branchId || 1, createdByStaffId]
        );
        const orderId = orderResult.insertId;

        // Insert order items with projected FIFO cost & profit (locked cleanly to exact batch layers on dispatch)
        for (const pItem of preparedItems) {
            await connection.execute(
                `INSERT INTO order_items (order_id, product_id, warehouse_id, qty, base_price, unit_price, profit_margin, subtotal, cost_total, profit_amount, is_dispatched_allocated, inventory_id, branch_id)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE, ?, ?)`,
                [
                    orderId,
                    pItem.product_id,
                    pItem.warehouse_id,
                    pItem.qty,
                    pItem.basePrice,
                    pItem.unitPrice,
                    pItem.margin,
                    pItem.subtotal,
                    pItem.costTotal,
                    pItem.profitAmount,
                    pItem.inventory_id,
                    req.branchId || 1
                ]
            );
        }

        // Update customer ledger immediately on order creation (Pending status)
        await updateClientDebt(connection, client, isDoctor, totalAmount, 'ORDER', orderId, req.branchId);

        await connection.commit();
        res.status(201).json({ success: true, order_id: orderId, order_number: orderNumber, total_amount: totalAmount });
    } catch (err) {
        await connection.rollback();
        // Use 400 for business logic errors so frontend can display the message
        res.status(400).json({ error: err.message });
    } finally {
        connection.release();
    }
};

// PUT /api/orders/:id/dispatch
// Dispatches order: deducts stock only (debt was already recorded on creation).
const dispatchOrder = async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const orderId = req.params.id;

        const [[order]] = await connection.execute('SELECT * FROM orders WHERE id = ? FOR UPDATE', [orderId]);
        if (!order) throw new Error('Order not found');
        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');
        if (!isAdmin && order.branch_id !== req.branchId) {
            await connection.rollback();
            return res.status(404).json({ error: 'Order not found in caller branch.' });
        }
        if (order.status !== 'Pending') throw new Error('Order is not in Pending status');

        // Inventory deduction (strictly branch-scoped FIFO or strict batch) + exact batch COGS allocation
        const targetBranchId = order.branch_id || req.branchId;
        const [items] = await connection.execute('SELECT * FROM order_items WHERE order_id = ? FOR UPDATE', [orderId]);

        for (const item of items) {
            const reqWarehouseId = item.warehouse_id || order.warehouse_id;
            if (!reqWarehouseId) throw new Error('Order item does not have an assigned warehouse_id for dispatch.');

            const [[whRow]] = await connection.execute(
                'SELECT id FROM warehouses WHERE id = ? AND branch_id = ?',
                [reqWarehouseId, targetBranchId]
            );
            if (!whRow) throw new Error(`Warehouse ID ${reqWarehouseId} does not belong to order branch.`);

            const fifoRes = await consumeFifoStock(connection, {
                sourceType: 'order',
                sourceId: order.id,
                sourceItemId: item.id,
                branchId: targetBranchId,
                warehouseId: reqWarehouseId,
                productId: item.product_id,
                qty: item.qty,
                sellingPrice: parseFloat(item.unit_price) || 0,
                specificInventoryId: item.inventory_id || null
            });

            const lineSubtotal = roundCurrency(
                parseFloat(item.subtotal) || ((parseFloat(item.unit_price) || 0) * (parseInt(item.qty, 10) || 0))
            );
            const exactCostTotal = fifoRes.costTotal;
            const exactBasePrice = fifoRes.weightedUnitCost;
            const exactProfitAmount = fifoRes.hasAnyPositiveCost
                ? roundCurrency(lineSubtotal - exactCostTotal)
                : 0;
            const exactMargin = exactBasePrice > 0
                ? roundCurrency((parseFloat(item.unit_price) || 0) - exactBasePrice)
                : 0;

            await connection.execute(
                `UPDATE order_items
                 SET warehouse_id = ?,
                     inventory_id = COALESCE(inventory_id, ?),
                     batch_no = COALESCE(batch_no, ?),
                     expiry_date = COALESCE(expiry_date, ?),
                     base_price = ?,
                     profit_margin = ?,
                     cost_total = ?,
                     profit_amount = ?,
                     is_dispatched_allocated = TRUE
                 WHERE id = ?`,
                [
                    reqWarehouseId,
                    fifoRes.firstInventoryId,
                    fifoRes.firstBatchNumber,
                    fifoRes.firstExpiryDate,
                    exactBasePrice,
                    exactMargin,
                    exactCostTotal,
                    exactProfitAmount,
                    item.id
                ]
            );

            // Sync aggregate stock on products table
            await connection.execute('UPDATE products SET quantity = quantity - ? WHERE id = ?', [item.qty, item.product_id]);
        }

        // Mark as dispatched — debt was already added at order creation, no double-count
        await connection.execute("UPDATE orders SET status = 'Dispatched' WHERE id = ?", [orderId]);

        await connection.commit();
        res.json({ success: true, message: 'Order dispatched successfully.' });
    } catch (err) {
        await connection.rollback();
        res.status(400).json({ error: err.message });
    } finally {
        connection.release();
    }
};

// POST /api/orders/:id/return
const processReturn = async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const orderId = req.params.id;
        const { items } = req.body;

        if (!items || items.length === 0) throw new Error('No items provided for return.');

        const [[order]] = await connection.execute('SELECT * FROM orders WHERE id = ? FOR UPDATE', [orderId]);
        if (!order) throw new Error('Order not found');

        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');
        if (!isAdmin && order.branch_id !== req.branchId) {
            await connection.rollback();
            return res.status(404).json({ error: 'Order not found in caller branch.' });
        }

        if (order.status !== 'Dispatched') throw new Error('Only dispatched orders can be returned');

        const targetBranchId = order.branch_id || req.branchId;
        const { client, isDoctor } = await resolveClient(
            connection,
            order.client_id ? `doc-${order.client_id}` : `pharm-${order.pharmacy_id}`
        );
        if (!client) throw new Error('Linked client/pharmacy no longer exists in database.');

        let totalReturnAmount = 0;
        let totalReturnProfit = 0;
        const processedReturnItems = [];

        for (const returnItem of items) {
            const returnQty = parseInt(returnItem.return_qty, 10) || 0;
            if (returnQty <= 0) continue;

            const [[orderItem]] = await connection.execute(
                'SELECT * FROM order_items WHERE id = ? AND order_id = ? FOR UPDATE',
                [returnItem.item_id, orderId]
            );
            if (!orderItem) throw new Error(`Order item ID ${returnItem.item_id} not found.`);

            const maxReturnable = orderItem.qty - (orderItem.returned_qty || 0);
            if (returnQty > maxReturnable) throw new Error(`Cannot return ${returnQty} for item ID ${returnItem.item_id}. Max returnable: ${maxReturnable}.`);

            const unitPrice = parseFloat(orderItem.unit_price) || 0;
            const itemReturnValue = roundCurrency(returnQty * unitPrice);
            const itemWarehouseId = orderItem.warehouse_id || order.warehouse_id;

            const restoreRes = await restoreFifoAllocations(connection, {
                sourceType: 'order',
                sourceId: order.id,
                sourceItemId: orderItem.id,
                branchId: targetBranchId,
                fallbackWarehouseId: itemWarehouseId,
                productId: orderItem.product_id,
                returnQty,
                fallbackUnitCost: parseFloat(orderItem.base_price) || 0,
                preferredBatchId: orderItem.inventory_id || null
            });

            const returnedCostTotal = restoreRes.restoredCostTotal;
            const origWasZeroCost = (parseFloat(orderItem.base_price) || 0) <= 0
                && (parseFloat(orderItem.cost_total) || 0) <= 0
                && (parseFloat(orderItem.profit_amount) || 0) === 0
                && (parseFloat(orderItem.profit_margin) || 0) === 0;
            const itemReturnProfit = origWasZeroCost ? 0 : roundCurrency(itemReturnValue - returnedCostTotal);

            totalReturnAmount = roundCurrency(totalReturnAmount + itemReturnValue);
            totalReturnProfit = roundCurrency(totalReturnProfit + itemReturnProfit);

            await connection.execute('UPDATE products SET quantity = COALESCE(quantity, 0) + ? WHERE id = ?', [returnQty, orderItem.product_id]);

            await connection.execute(
                'UPDATE order_items SET returned_qty = COALESCE(returned_qty, 0) + ?, return_reason = ? WHERE id = ?',
                [returnQty, returnItem.return_reason || null, orderItem.id]
            );

            processedReturnItems.push({
                order_item_id: orderItem.id,
                product_id: orderItem.product_id,
                batch_id: restoreRes.primaryBatchId || orderItem.inventory_id || null,
                qty: returnQty,
                unit_price: unitPrice,
                cost_price: restoreRes.weightedRestoredUnitCost,
                cost_total: returnedCostTotal,
                total: itemReturnValue,
                profit_amount: itemReturnProfit,
                branch_id: targetBranchId
            });
        }

        if (totalReturnAmount > 0 || processedReturnItems.length > 0) {
            // Log unified return record so Analytics & Returns History remain synchronized
            const [[maxRow]] = await connection.execute(
                `SELECT COALESCE(MAX(CAST(SPLIT_PART(return_number, '-', 3) AS INTEGER)), 1000) AS "maxRetCode"
                 FROM returns
                 WHERE return_number ~ '^RET-[0-9]{4}-[0-9]+$'`
            );
            const returnNumber = `RET-${new Date().getFullYear()}-${((maxRow && maxRow.maxRetCode) || 1000) + 1}`;
            const [retRes] = await connection.execute(
                `INSERT INTO returns (
                    return_number, order_id, retail_sale_id, branch_id,
                    client_id, pharmacy_id, total_amount, total_profit,
                    return_reason, created_by, created_at
                ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, NOW())`,
                [
                    returnNumber,
                    order.id,
                    targetBranchId,
                    order.client_id || null,
                    order.pharmacy_id || null,
                    totalReturnAmount,
                    totalReturnProfit,
                    req.body.return_reason || 'مرتجع طلب عميل',
                    req.user?.userId || req.user?.id || null
                ]
            );
            const returnId = retRes.insertId;

            for (const pItem of processedReturnItems) {
                await connection.execute(
                    `INSERT INTO return_items (
                        return_id, order_item_id, retail_sale_item_id, product_id,
                        batch_id, qty, unit_price, cost_price, cost_total, total, profit_amount,
                        branch_id, created_at
                    ) VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
                    [
                        returnId,
                        pItem.order_item_id,
                        pItem.product_id,
                        pItem.batch_id,
                        pItem.qty,
                        pItem.unit_price,
                        pItem.cost_price,
                        pItem.cost_total,
                        pItem.total,
                        pItem.profit_amount,
                        pItem.branch_id
                    ]
                );
            }

            // Negative amount = debt reduction
            if (totalReturnAmount > 0) {
                await updateClientDebt(connection, client, isDoctor, -totalReturnAmount, 'RETURN', orderId, targetBranchId);
            }

            const [allItems] = await connection.execute(
                'SELECT qty, COALESCE(returned_qty, 0) as returned_qty FROM order_items WHERE order_id = ?',
                [orderId]
            );
            if (allItems.every(i => i.qty === i.returned_qty)) {
                await connection.execute("UPDATE orders SET status = 'Returned' WHERE id = ?", [orderId]);
            }
        }

        await connection.commit();
        res.json({ success: true, message: 'Return processed successfully.', refund_amount: totalReturnAmount });
    } catch (err) {
        await connection.rollback();
        res.status(400).json({ error: err.message });
    } finally {
        connection.release();
    }
};

// PUT /api/orders/:id/cancel
// Cancels a Pending order and reverses the debt that was added on creation.
const cancelOrder = async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const orderId = req.params.id;

        const [[order]] = await connection.execute('SELECT * FROM orders WHERE id = ? FOR UPDATE', [orderId]);
        if (!order) throw new Error('Order not found');
        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');
        if (!isAdmin && order.branch_id !== req.branchId) {
            await connection.rollback();
            return res.status(404).json({ error: 'Order not found in caller branch.' });
        }
        if (order.status !== 'Pending') throw new Error('Only Pending orders can be cancelled. Dispatched orders must be returned instead.');

        // Resolve client to reverse the debt
        const rawId = order.client_id ? `doc-${order.client_id}` : `pharm-${order.pharmacy_id}`;
        const { client, isDoctor } = await resolveClient(connection, rawId);

        // Reverse the debt that was charged on order creation
        if (client && parseFloat(order.total_amount) > 0) {
            await updateClientDebt(connection, client, isDoctor, -parseFloat(order.total_amount), 'CANCEL', orderId, req.branchId);
        }

        await connection.execute("UPDATE orders SET status = 'Cancelled' WHERE id = ?", [orderId]);

        await connection.commit();
        res.json({ success: true, message: 'Order cancelled and debt reversed successfully.' });
    } catch (err) {
        await connection.rollback();
        res.status(400).json({ error: err.message });
    } finally {
        connection.release();
    }
};



// ── GET /api/orders/history/:clientType/:clientId ─────────────────────────
// clientType: 'doctor' | 'pharmacy'
// Returns orders grouped by month, plus aggregate totals.
// Response shape mirrors the supplier /history endpoint for UI reuse.
async function getClientHistory(req, res, next) {
    try {
        const { clientType, clientId } = req.params;
        const id = parseInt(clientId);
        if (!id || !['doctor', 'pharmacy'].includes(clientType)) {
            return res.status(400).json({ error: 'Invalid clientType or clientId' });
        }

        // Build WHERE clause
        const whereCol = clientType === 'doctor' ? 'o.client_id' : 'o.pharmacy_id';

        const [orders] = await pool.execute(`
            SELECT
                o.id,
                o.order_number,
                o.created_at,
                o.total_amount,
                o.status,
                (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
                (SELECT p.name FROM order_items oi2 
                 JOIN products p ON oi2.product_id = p.id 
                 WHERE oi2.order_id = o.id 
                 ORDER BY oi2.id ASC LIMIT 1) AS main_item_name
            FROM orders o
            WHERE ${whereCol} = ${id}
            ORDER BY o.created_at DESC
        `);

        // ── Outstanding balance (from client's actual total_debt) ──────────────
        const clientTable = clientType === 'doctor' ? 'doctors' : 'pharmacies';
        const [[clientRow]] = await pool.execute(`SELECT COALESCE(total_debt, 0) as total_debt FROM ${clientTable} WHERE id = ?`, [id]);
        const totalBalance = clientRow ? parseFloat(clientRow.total_debt) : 0;

        // ── Group by Month Year ────────────────────────────────────────────
        const monthMap = new Map();
        for (const order of orders) {
            const date = new Date(order.created_at);
            const monthYear = date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
            if (!monthMap.has(monthYear)) {
                monthMap.set(monthYear, { monthLabel: monthYear, shipments: [] });
            }
            monthMap.get(monthYear).shipments.push({
                id: order.id,
                order_number: order.order_number,
                created_at: order.created_at,
                shipment_total: parseFloat(order.total_amount || 0),
                status: order.status,
                item_count: order.item_count,
                main_item_name: order.main_item_name,
                items: [{ product_name: order.main_item_name || 'N/A', quantity: order.item_count }]
            });
        }

        res.json({
            total_transactions_count: orders.length,
            total_outstanding_balance: totalBalance,
            monthGroups: Array.from(monthMap.values())
        });
    } catch (err) { next(err); }
}

module.exports = { getClients, getOrders, getOrderItems, getOrderById, getCostPrice, createOrder, dispatchOrder, getClientSummary, processReturn, cancelOrder, getClientHistory };
