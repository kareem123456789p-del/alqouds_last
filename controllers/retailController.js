const pool = require('../db');
const {
    roundCurrency,
    consumeFifoStock,
    restoreFifoAllocations
} = require('../utils/fifoInventory');
const { resolveBranchMetadata } = require('../utils/branchConfig');

// --- Products Fetch for POS ---
exports.searchProducts = async (req, res, next) => {
    try {
        const query = req.query.q || '';
        const warehouseId = req.query.warehouse_id ? parseInt(req.query.warehouse_id) : null;
        const searchPattern = `%${query}%`;
        
        // Build stock query based on whether a specific warehouse is selected
        let stockCondition, expiryCondition, params;
        if (warehouseId) {
            // Filter by specific warehouse and branch
            stockCondition = 'WHERE product_id = p.id AND warehouse_id = ? AND branch_id = ?';
            expiryCondition = 'WHERE product_id = p.id AND warehouse_id = ? AND branch_id = ? AND current_stock > 0';
            params = [warehouseId, req.branchId, warehouseId, req.branchId, searchPattern, searchPattern];
        } else {
            // Aggregate across ALL warehouses for the branch
            stockCondition = 'WHERE product_id = p.id AND branch_id = ?';
            expiryCondition = 'WHERE product_id = p.id AND branch_id = ? AND current_stock > 0';
            params = [req.branchId, req.branchId, searchPattern, searchPattern];
        }

        const [products] = await pool.execute(`
            SELECT 
                p.id, p.name, p.sku, p.price, p.purchase_price,
                COALESCE((
                    SELECT SUM(current_stock) 
                    FROM warehouse_inventory 
                    ${stockCondition}
                ), 0) as total_stock,
                (
                    SELECT expiry_date 
                    FROM warehouse_inventory 
                    ${expiryCondition}
                    ORDER BY expiry_date ASC LIMIT 1
                ) as nearest_expiry
            FROM products p
            WHERE p.is_deleted = 0 AND p.is_active = 1
            AND (p.name LIKE ? OR p.sku LIKE ?)
            LIMIT 50
        `, params);

        res.json(products);
    } catch (err) { next(err); }
};

// Shift Management
exports.getCurrentShift = async (req, res, next) => {
    try {
        const [shifts] = await pool.execute("SELECT * FROM retail_shifts WHERE status = 'OPEN' AND branch_id = ? ORDER BY id DESC LIMIT 1", [req.branchId || 1]);
        if (shifts.length === 0) {
            return res.json({ shift: null });
        }
        res.json({ shift: shifts[0] });
    } catch (err) { next(err); }
};

exports.openShift = async (req, res, next) => {
    try {
        const [shifts] = await pool.execute("SELECT * FROM retail_shifts WHERE status = 'OPEN' AND branch_id = ?", [req.branchId || 1]);
        if (shifts.length > 0) return res.status(400).json({ error: 'A shift is already open.' });

        const [result] = await pool.execute("INSERT INTO retail_shifts (status, branch_id) VALUES ('OPEN', ?)", [req.branchId || 1]);
        res.json({ success: true, shift_id: result.insertId });
    } catch (err) { next(err); }
};

exports.closeShift = async (req, res, next) => {
    try {
        const [shifts] = await pool.execute("SELECT * FROM retail_shifts WHERE status = 'OPEN' AND branch_id = ? ORDER BY id DESC LIMIT 1", [req.branchId || 1]);
        if (shifts.length === 0) return res.status(400).json({ error: 'No open shift to close.' });

        const shiftId = shifts[0].id;
        await pool.execute("UPDATE retail_shifts SET status = 'CLOSED', closed_at = CURRENT_TIMESTAMP WHERE id = ?", [shiftId]);

        res.json({ success: true, shift_id: shiftId });
    } catch (err) { next(err); }
};

exports.getShiftReport = async (req, res, next) => {
    try {
        const shiftId = req.params.id;
        const [[shift]] = await pool.execute("SELECT * FROM retail_shifts WHERE id = ?", [shiftId]);
        if (!shift) return res.status(404).json({ error: 'Shift not found.' });

        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');
        if (!isAdmin && shift.branch_id !== req.branchId) {
            return res.status(404).json({ error: 'Shift not found.' });
        }

        const [sales] = await pool.execute("SELECT * FROM retail_sales WHERE shift_id = ?", [shiftId]);
        
        // Explicit column selection — rely on historical batch-allocated cost_total / cost_price, NOT latest product purchase_price
        const [items] = await pool.execute(`
            SELECT 
                rsi.id,
                rsi.product_id,
                rsi.qty,
                rsi.selling_price,
                rsi.cost_price,
                rsi.cost_total,
                rsi.profit_amount,
                p.name AS product_name,
                rs.created_at AS sale_time
            FROM retail_sale_items rsi
            LEFT JOIN products p ON rsi.product_id = p.id
            LEFT JOIN retail_sales rs ON rsi.sale_id = rs.id
            WHERE rs.shift_id = ?
            ORDER BY rs.created_at ASC, rsi.id ASC
        `, [shiftId]);

        let totalRevenue = 0;
        let totalCostOfSoldItems = 0;
        let totalProfit = 0;

        const rawReportItems = items.map(item => {
            const qty = parseInt(item.qty, 10) || 0;
            const unitPrice = parseFloat(item.selling_price) || 0;
            const recordedCostTotal = parseFloat(item.cost_total);
            const recordedCostPrice = parseFloat(item.cost_price) || 0;

            let itemCost = 0;
            if (!isNaN(recordedCostTotal) && Math.abs(recordedCostTotal) > 0) {
                itemCost = (qty < 0 ? -1 : 1) * Math.abs(recordedCostTotal);
            } else if (recordedCostPrice > 0) {
                itemCost = roundCurrency(recordedCostPrice * qty);
            }

            const absQty = Math.abs(qty);
            const costPrice = absQty > 0 ? roundCurrency(Math.abs(itemCost) / absQty) : 0;
            const costMissing = Math.abs(itemCost) <= 0;

            const itemRevenue = roundCurrency(unitPrice * qty);
            const itemProfit = costMissing ? 0 : roundCurrency(itemRevenue - itemCost);

            totalRevenue = roundCurrency(totalRevenue + itemRevenue);
            totalCostOfSoldItems = roundCurrency(totalCostOfSoldItems + (costMissing ? 0 : itemCost));
            totalProfit = roundCurrency(totalProfit + itemProfit);

            // Profit calculation based on exact historical consumed cost
            let profitPercentage = null;  // null = unknown
            if (!costMissing && Math.abs(itemCost) > 0 && Math.abs(itemRevenue) > 0) {
                profitPercentage = ((Math.abs(itemRevenue) - Math.abs(itemCost)) / Math.abs(itemCost)) * 100;
            }

            return {
                product_name: item.product_name || 'غير محدد',
                qty,
                unit_price: unitPrice,
                cost_price: costPrice,
                cost_total: itemCost,
                cost_missing: costMissing,
                line_total: itemRevenue,
                profit_amount: itemProfit,
                profit_percentage: profitPercentage,
                sale_time: new Date(item.sale_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            };
        });

        res.json({ 
            shift, 
            sales_count: sales.length, 
            total_revenue: totalRevenue, 
            total_cost: totalCostOfSoldItems,
            total_profit: totalProfit, 
            items: rawReportItems 
        });
    } catch (err) { next(err); }
};


exports.recordSale = async (req, res, next) => {
    let connection;
    try {
        const { items, warehouse_id, payment_method, discount, discount_amount, amount_paid } = req.body;
        const sourceWarehouseId = parseInt(warehouse_id);
        if (!sourceWarehouseId) return res.status(400).json({ error: 'يجب تحديد المخزن المصدر.' });
        if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'No items in sale.' });

        const rawDiscount = discount !== undefined ? discount : discount_amount;
        const parsedDiscount = (rawDiscount !== undefined && rawDiscount !== null && rawDiscount !== '')
            ? roundCurrency(parseFloat(rawDiscount))
            : 0;
        if (isNaN(parsedDiscount) || parsedDiscount < 0) {
            return res.status(400).json({ error: 'Discount must be a non-negative number.' });
        }

        const paymentMethod = (typeof payment_method === 'string' && payment_method.trim())
            ? payment_method.trim().slice(0, 50)
            : 'cash';
        const createdBy = req.user?.userId || null;

        // Ensure caller branch has an open shift (D-BUG-2, D-BUG-10)
        const [shifts] = await pool.execute(
            "SELECT * FROM retail_shifts WHERE status = 'OPEN' AND branch_id = ? ORDER BY id DESC LIMIT 1",
            [req.branchId]
        );
        if (shifts.length === 0) {
            return res.status(400).json({ error: 'Shift is closed. Please open a shift first.' });
        }
        const shiftId = shifts[0].id;

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Validate source warehouse strictly belongs to caller branch
        const [[whRow]] = await connection.execute(
            'SELECT id FROM warehouses WHERE id = ? AND branch_id = ?',
            [sourceWarehouseId, req.branchId]
        );
        if (!whRow) {
            await connection.rollback();
            return res.status(400).json({ error: 'Selected warehouse does not belong to the active branch.' });
        }

        // Insert placeholder Sale header first so per-item batch allocations reference real sale_id
        const [saleRes] = await connection.execute(
            "INSERT INTO retail_sales (shift_id, total_amount, profit_amount, branch_id, created_by, payment_method, discount_amount) VALUES (?, 0, 0, ?, ?, ?, ?)",
            [shiftId, req.branchId || 1, createdBy, paymentMethod, parsedDiscount]
        );
        const saleId = saleRes.insertId;

        let totalAmount = 0;
        let totalProfit = 0;
        const receiptItems = [];

        for (const item of items) {
            const { product_id, qty, unit_price } = item;
            const quantity = parseInt(qty, 10);
            if (isNaN(quantity) || quantity <= 0) {
                await connection.rollback();
                return res.status(400).json({ error: 'Quantity must be greater than zero.' });
            }

            const validSellingPrice = parseFloat(unit_price) || 0.00;
            if (validSellingPrice <= 0) {
                await connection.rollback();
                return res.status(400).json({ error: 'Selling price must be greater than zero.' });
            }

            // Validate product existence (D-BUG-4: ignore frontend cost_price; FIFO batch cost is authoritative)
            const [[prod]] = await connection.execute("SELECT name, quantity as total_stock FROM products WHERE id = ? FOR UPDATE", [product_id]);
            if (!prod) {
                await connection.rollback();
                return res.status(404).json({ error: `Product ${product_id} not found.` });
            }

            const lineRevenue = roundCurrency(validSellingPrice * quantity);

            // Insert sale item first so inventory_batch_allocations links cleanly to sale_item_id
            const [itemRes] = await connection.execute(
                "INSERT INTO retail_sale_items (sale_id, product_id, warehouse_id, qty, cost_price, cost_total, selling_price, profit_amount, branch_id) VALUES (?, ?, ?, ?, 0, 0, ?, 0, ?)",
                [saleId, product_id, sourceWarehouseId, quantity, validSellingPrice, req.branchId]
            );
            const saleItemId = itemRes.insertId;

            // Strict FIFO Deduction from the selected branch/warehouse (D-BUG-11: 400 on insufficient stock)
            const fifoRes = await consumeFifoStock(connection, {
                sourceType: 'retail_sale',
                sourceId: saleId,
                sourceItemId: saleItemId,
                branchId: req.branchId,
                warehouseId: sourceWarehouseId,
                productId: product_id,
                qty: quantity,
                sellingPrice: validSellingPrice
            });

            // D-BUG-12: Zero-cost items contribute 0 profit; otherwise exact batch FIFO COGS & profit
            const itemProfit = fifoRes.hasAnyPositiveCost
                ? roundCurrency(lineRevenue - fifoRes.costTotal)
                : 0;

            await connection.execute(
                "UPDATE retail_sale_items SET cost_price = ?, cost_total = ?, profit_amount = ? WHERE id = ?",
                [fifoRes.weightedUnitCost, fifoRes.costTotal, itemProfit, saleItemId]
            );

            // Sync total stock on products table
            await connection.execute('UPDATE products SET quantity = quantity - ? WHERE id = ?', [quantity, product_id]);

            totalAmount = roundCurrency(totalAmount + lineRevenue);
            totalProfit = roundCurrency(totalProfit + itemProfit);

            receiptItems.push({
                product_id,
                product_name: prod.name,
                qty: quantity,
                unit_price: validSellingPrice,
                line_total: lineRevenue
            });
        }

        const subtotal = totalAmount;
        if (parsedDiscount > subtotal) {
            await connection.rollback();
            return res.status(400).json({ error: 'Discount cannot exceed subtotal.' });
        }

        const finalTotal = roundCurrency(subtotal - parsedDiscount);
        const finalProfit = roundCurrency(totalProfit - parsedDiscount);

        const hasAmountPaid = amount_paid !== undefined && amount_paid !== null && amount_paid !== '';
        let parsedAmountPaid = finalTotal;
        let changeDue = 0;
        if (hasAmountPaid) {
            const numPaid = parseFloat(amount_paid);
            if (isNaN(numPaid) || numPaid < 0) {
                await connection.rollback();
                return res.status(400).json({ error: 'Amount paid must be a non-negative number.' });
            }
            parsedAmountPaid = roundCurrency(numPaid);
            changeDue = parsedAmountPaid > finalTotal ? roundCurrency(parsedAmountPaid - finalTotal) : 0;
        }

        await connection.execute(
            "UPDATE retail_sales SET total_amount = ?, profit_amount = ?, amount_paid = ?, change_due = ? WHERE id = ?",
            [finalTotal, finalProfit, hasAmountPaid ? parsedAmountPaid : null, changeDue, saleId]
        );

        const [[saleMeta]] = await connection.execute(
            `SELECT rs.created_at, s.name AS cashier_name
             FROM retail_sales rs
             LEFT JOIN staff s ON rs.created_by = s.id
             WHERE rs.id = ?`,
            [saleId]
        );

        await connection.commit();

        const branchMeta = resolveBranchMetadata(req.branchId || 1);
        const cashierName = (saleMeta && saleMeta.cashier_name) || req.user?.name || '';
        const receipt = {
            sale_id: saleId,
            receipt_no: `#POS-${saleId}`,
            created_at: (saleMeta && saleMeta.created_at) || new Date().toISOString(),
            branch_id: branchMeta.branch_id,
            branch_display_name: branchMeta.branch_display_name,
            branch_display_address: branchMeta.branch_display_address,
            branch_display_phones: branchMeta.branch_display_phones,
            cashier_name: cashierName,
            employee_display_name: cashierName,
            payment_method: paymentMethod,
            subtotal,
            discount: parsedDiscount,
            total_amount: finalTotal,
            amount_paid: parsedAmountPaid,
            change_due: changeDue,
            items: receiptItems
        };

        res.status(201).json({
            success: true,
            ...receipt,
            receipt
        });

    } catch (err) {
        if (connection) await connection.rollback();
        console.error("Retail Sale Error:", err);
        res.status(400).json({ error: err.message || 'Error recording sale' });
    } finally {
        if (connection) connection.release();
    }
};


// --- Sales Returns ---
exports.getSaleInvoice = async (req, res, next) => {
    try {
        const saleId = req.params.id;
        const [[sale]] = await pool.execute(`
            SELECT rs.*,
                   b.name AS branch_db_name,
                   b.address AS branch_db_address,
                   b.phone AS branch_db_phones,
                   s.name AS cashier_name
            FROM retail_sales rs
            LEFT JOIN branches b ON rs.branch_id = b.id
            LEFT JOIN staff s ON rs.created_by = s.id
            WHERE rs.id = ?
        `, [saleId]);

        if (!sale) {
            return res.status(404).json({ error: 'Invoice not found.' });
        }
        const role = req.user?.role ? req.user.role.toUpperCase() : '';
        const isAdmin = (role === 'ADMIN' || role === 'SUPER ADMIN');
        if (!isAdmin && sale.branch_id !== req.branchId) {
            return res.status(404).json({ error: 'Invoice not found.' });
        }

        const [rawItems] = await pool.execute(`
            SELECT rsi.*, p.name as product_name
            FROM retail_sale_items rsi
            JOIN products p ON p.id = rsi.product_id
            WHERE rsi.sale_id = ?
            ORDER BY rsi.id ASC
        `, [saleId]);

        const items = rawItems.map(item => {
            const qty = Number(item.qty) || 0;
            const unitPrice = Number(item.selling_price) || 0;
            return {
                ...item,
                product_name: item.product_name,
                qty,
                unit_price: unitPrice,
                line_total: roundCurrency(unitPrice * qty)
            };
        });

        const subtotal = items.reduce((sum, item) => roundCurrency(sum + item.line_total), 0);
        const discount = Number(sale.discount_amount) || 0;
        const totalAmount = Number(sale.total_amount) || 0;
        const amountPaid = sale.amount_paid !== null && sale.amount_paid !== undefined
            ? Number(sale.amount_paid)
            : totalAmount;
        const changeDue = Number(sale.change_due) || 0;
        const branchMeta = resolveBranchMetadata(sale.branch_id || 1, sale);
        const cashierName = sale.cashier_name || '';

        const receipt = {
            sale_id: sale.id,
            receipt_no: `#POS-${sale.id}`,
            created_at: sale.created_at,
            branch_id: branchMeta.branch_id,
            branch_display_name: branchMeta.branch_display_name,
            branch_display_address: branchMeta.branch_display_address,
            branch_display_phones: branchMeta.branch_display_phones,
            cashier_name: cashierName,
            employee_display_name: cashierName,
            payment_method: sale.payment_method || 'cash',
            subtotal,
            discount,
            total_amount: totalAmount,
            amount_paid: amountPaid,
            change_due: changeDue,
            items
        };

        res.json({
            sale: {
                ...sale,
                ...receipt
            },
            items,
            receipt
        });
    } catch (err) {
        next(err);
    }
};

exports.processReturn = async (req, res, next) => {
    let connection;
    try {
        const { original_sale_id, items } = req.body;
        const warehouseId = parseInt(req.body.warehouse_id);
        if (!warehouseId) return res.status(400).json({ error: 'يجب تحديد المخزن للمرتجعات.' });

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ error: 'No items to return.' });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Validate warehouse belongs to caller branch
        const [[whRow]] = await connection.execute(
            'SELECT id FROM warehouses WHERE id = ? AND branch_id = ?',
            [warehouseId, req.branchId]
        );
        if (!whRow) {
            await connection.rollback();
            return res.status(400).json({ error: 'Selected warehouse does not belong to the active branch.' });
        }

        // Ensure original sale exists in caller's branch (D-BUG-1)
        const [sales] = await connection.execute(
            "SELECT * FROM retail_sales WHERE id = ? AND branch_id = ?",
            [original_sale_id, req.branchId]
        );
        if (!sales || sales.length === 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'Original sale invoice not found.' });
        }

        // Ensure there's an OPEN shift in caller branch to deduct the return from
        const [shifts] = await connection.execute(
            "SELECT * FROM retail_shifts WHERE status = 'OPEN' AND branch_id = ? ORDER BY id DESC LIMIT 1",
            [req.branchId]
        );
        if (shifts.length === 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'Shift is closed. Please open a shift to process returns.' });
        }
        const shiftId = shifts[0].id;

        let refundTotal = 0;
        let refundProfit = 0;
        const returnInserts = [];

        for (const item of items) {
            const { product_id, return_qty } = item;
            const qty = parseInt(return_qty, 10);
            
            if (isNaN(qty) || qty <= 0) continue;

            // Validate and lock original sale item strictly within caller branch
            const [saleItems] = await connection.execute(
                "SELECT * FROM retail_sale_items WHERE sale_id = ? AND product_id = ? AND branch_id = ? AND qty > 0 FOR UPDATE",
                [original_sale_id, product_id, req.branchId]
            );
            if (!saleItems || saleItems.length === 0) {
                await connection.rollback();
                return res.status(400).json({ error: `Product ${product_id} was not part of original sale invoice.` });
            }
            const saleItem = saleItems[0];
            const alreadyReturned = parseInt(saleItem.returned_qty, 10) || 0;
            const soldQty = parseInt(saleItem.qty, 10) || 0;
            if (qty > (soldQty - alreadyReturned)) {
                await connection.rollback();
                return res.status(400).json({ error: `Return quantity ${qty} exceeds available returnable quantity (${soldQty - alreadyReturned}).` });
            }

            // Always use historical DB selling price & batch allocation cost (never spoofable from client)
            const sellingPrice = parseFloat(saleItem.selling_price) || 0;
            const restoreWhId = saleItem.warehouse_id || warehouseId;

            const restoreRes = await restoreFifoAllocations(connection, {
                sourceType: 'retail_sale',
                sourceId: original_sale_id,
                sourceItemId: saleItem.id,
                branchId: req.branchId,
                fallbackWarehouseId: restoreWhId,
                productId: product_id,
                returnQty: qty,
                fallbackUnitCost: parseFloat(saleItem.cost_price) || 0
            });

            const returnedCostTotal = restoreRes.restoredCostTotal;
            const cost = restoreRes.weightedRestoredUnitCost;
            const itemRefundAmount = roundCurrency(sellingPrice * qty);
            const origWasZeroCost = (parseFloat(saleItem.cost_price) || 0) <= 0
                && (parseFloat(saleItem.cost_total) || 0) <= 0
                && (parseFloat(saleItem.profit_amount) || 0) === 0;
            const itemRefundProfit = origWasZeroCost ? 0 : roundCurrency(itemRefundAmount - returnedCostTotal);

            refundTotal = roundCurrency(refundTotal + itemRefundAmount);
            refundProfit = roundCurrency(refundProfit + itemRefundProfit);

            returnInserts.push({
                product_id,
                warehouse_id: restoreWhId,
                qty: -qty, // Negative quantity for the report
                costPrice: cost,
                costTotal: -returnedCostTotal,
                sellingPrice,
                itemProfit: -itemRefundProfit
            });

            // Update returned_qty on the sale item
            await connection.execute(
                "UPDATE retail_sale_items SET returned_qty = COALESCE(returned_qty, 0) + ? WHERE id = ?",
                [qty, saleItem.id]
            );

            // 1. Restore global stock in products table
            await connection.execute('UPDATE products SET quantity = quantity + ? WHERE id = ?', [qty, product_id]);
        }

        if (returnInserts.length === 0) {
            await connection.rollback();
            return res.status(400).json({ error: 'No valid quantities to return.' });
        }

        // Insert Negative Sale Record
        const [saleRes] = await connection.execute(
            "INSERT INTO retail_sales (shift_id, total_amount, profit_amount, branch_id) VALUES (?, ?, ?, ?)",
            [shiftId, -refundTotal, -refundProfit, req.branchId || 1]
        );
        const returnSaleId = saleRes.insertId;

        // Insert Negative Sale Items
        for (const ins of returnInserts) {
            await connection.execute(
                "INSERT INTO retail_sale_items (sale_id, product_id, warehouse_id, qty, cost_price, cost_total, selling_price, profit_amount, branch_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [returnSaleId, ins.product_id, ins.warehouse_id, ins.qty, ins.costPrice, ins.costTotal, ins.sellingPrice, ins.itemProfit, req.branchId]
            );
        }

        await connection.commit();
        res.json({ success: true, refund_total: refundTotal, return_sale_id: returnSaleId });

    } catch (err) {
        if (connection) await connection.rollback();
        console.error("Retail Return Error:", err);
        res.status(400).json({ error: err.message || 'Error processing return' });
    } finally {
        if (connection) connection.release();
    }
};

// --- ADMIN: Products with Missing Cost ---
exports.listZeroCostProducts = async (req, res, next) => {
    try {
        const [products] = await pool.execute(`
            SELECT id, name, sku, purchase_price, price 
            FROM products 
            WHERE (purchase_price IS NULL OR purchase_price <= 0) 
              AND is_deleted = 0 AND is_active = 1
            ORDER BY name ASC
        `);
        res.json({ count: products.length, products });
    } catch (err) { next(err); }
};

exports.fixProductPrice = async (req, res, next) => {
    try {
        const { product_id, purchase_price } = req.body;
        if (!product_id || !purchase_price) {
            return res.status(400).json({ error: 'product_id and purchase_price are required.' });
        }
        const cost = parseFloat(purchase_price);
        if (isNaN(cost) || cost <= 0) {
            return res.status(400).json({ error: 'purchase_price must be a positive number.' });
        }

        // Update the product's purchase_price and zero-cost batches/allocations only (never overwrite existing >0 batch costs)
        await pool.execute('UPDATE products SET purchase_price = ? WHERE id = ?', [cost, product_id]);
        await pool.execute(
            'UPDATE warehouse_inventory SET unit_price = ? WHERE product_id = ? AND (unit_price IS NULL OR unit_price <= 0)',
            [cost, product_id]
        );
        await pool.execute(
            'UPDATE inventory_batch_allocations SET unit_cost = ? WHERE product_id = ? AND (unit_cost IS NULL OR unit_cost <= 0)',
            [cost, product_id]
        );

        // Also backfill any retail_sale_items that have cost_price = 0 for this product
        const [result] = await pool.execute(
            `UPDATE retail_sale_items
             SET cost_price = ?,
                 cost_total = ROUND((qty * ?::numeric)::numeric, 2),
                 profit_amount = ROUND(((selling_price - ?::numeric) * qty)::numeric, 2)
             WHERE product_id = ? AND (cost_price IS NULL OR cost_price <= 0)`,
            [cost, cost, cost, product_id]
        );

        await pool.execute(
            `UPDATE retail_sales rs
             SET profit_amount = COALESCE((
                 SELECT SUM(rsi.profit_amount) FROM retail_sale_items rsi WHERE rsi.sale_id = rs.id
             ), rs.profit_amount)
             WHERE rs.id IN (SELECT DISTINCT sale_id FROM retail_sale_items WHERE product_id = ?)`,
            [product_id]
        );

        res.json({ 
            success: true, 
            message: `Updated product ${product_id} cost to ${cost}. Backfilled ${result.affectedRows} sale records.` 
        });
    } catch (err) { next(err); }
};
