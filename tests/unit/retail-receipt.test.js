'use strict';

const { BRANCH_CONFIG, resolveBranchMetadata } = require('../../utils/branchConfig');

describe('utils/branchConfig', () => {
  test('resolves Branch 1 canonical metadata', () => {
    const meta = resolveBranchMetadata(1);
    expect(meta).toEqual({
      branch_id: 1,
      branch_display_name: BRANCH_CONFIG[1].name,
      branch_display_address: BRANCH_CONFIG[1].address,
      branch_display_phones: BRANCH_CONFIG[1].phones,
    });
    expect(meta.branch_display_name).toContain('مركز القدس 1');
    expect(meta.branch_display_address).toContain('النفق');
  });

  test('resolves Branch 2 canonical metadata', () => {
    const meta = resolveBranchMetadata(2);
    expect(meta).toEqual({
      branch_id: 2,
      branch_display_name: BRANCH_CONFIG[2].name,
      branch_display_address: BRANCH_CONFIG[2].address,
      branch_display_phones: BRANCH_CONFIG[2].phones,
    });
    expect(meta.branch_display_name).toContain('مركز القدس 2');
    expect(meta.branch_display_address).toContain('السيل');
  });
});

describe('controllers/retailController thermal receipt payloads (mocked DB)', () => {
  function makeMockController(branchId, cashierName) {
    jest.resetModules();

    const mockConnection = {
      beginTransaction: jest.fn().mockResolvedValue(undefined),
      commit: jest.fn().mockResolvedValue(undefined),
      rollback: jest.fn().mockResolvedValue(undefined),
      release: jest.fn(),
      execute: jest.fn(async (sql) => {
        if (sql.includes('FROM warehouses WHERE id = ? AND branch_id = ?')) {
          return [[{ id: branchId === 1 ? 1 : 3 }]];
        }
        if (sql.includes('INSERT INTO retail_sales')) {
          return [{ insertId: 42 }];
        }
        if (sql.includes('FROM products WHERE id = ? FOR UPDATE')) {
          return [[{ name: 'جهاز قياس ضغط رقمي', total_stock: 10 }]];
        }
        if (sql.includes('INSERT INTO retail_sale_items')) {
          return [{ insertId: 101 }];
        }
        if (sql.includes('FROM retail_sales rs') && sql.includes('LEFT JOIN staff s')) {
          return [[{ created_at: '2026-12-21T17:15:00.000Z', cashier_name: cashierName }]];
        }
        return [{ affectedRows: 1 }];
      }),
    };

    const mockPool = {
      execute: jest.fn(async (sql) => {
        if (sql.includes('FROM retail_shifts')) {
          return [[{ id: 7, branch_id: branchId, status: 'OPEN' }]];
        }
        if (sql.includes('FROM retail_sales rs')) {
          return [[{
            id: 42,
            shift_id: 7,
            branch_id: branchId,
            total_amount: '95.00',
            discount_amount: '5.00',
            amount_paid: '100.00',
            change_due: '5.00',
            payment_method: 'cash',
            created_at: '2026-12-21T17:15:00.000Z',
            cashier_name: cashierName,
            branch_db_name: null,
            branch_db_address: null,
            branch_db_phones: null,
          }]];
        }
        if (sql.includes('FROM retail_sale_items rsi')) {
          return [[{
            id: 101,
            sale_id: 42,
            product_id: 10,
            product_name: 'جهاز قياس ضغط رقمي',
            qty: 2,
            selling_price: '50.00',
            cost_price: '30.00',
          }]];
        }
        return [[]];
      }),
      getConnection: jest.fn().mockResolvedValue(mockConnection),
    };

    jest.doMock('../../db', () => mockPool);
    jest.doMock('../../utils/fifoInventory', () => ({
      roundCurrency: (v) => Math.round((Number(v) + Number.EPSILON) * 100) / 100,
      consumeFifoStock: jest.fn().mockResolvedValue({
        weightedUnitCost: 30,
        costTotal: 60,
        hasAnyPositiveCost: true,
      }),
      restoreFifoAllocations: jest.fn(),
    }));

    return require('../../controllers/retailController');
  }

  function makeRes() {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        this.body = payload;
        return this;
      },
    };
    return res;
  }

  test('recordSale returns full Branch 1 receipt payload', async () => {
    const ctrl = makeMockController(1, 'أحمد كاشير 1');
    const req = {
      branchId: 1,
      user: { userId: 11, name: 'أحمد كاشير 1', role: 'EMPLOYEE' },
      body: {
        warehouse_id: 1,
        payment_method: 'cash',
        discount: 5,
        amount_paid: 100,
        items: [{ product_id: 10, qty: 2, unit_price: 50 }],
      },
    };
    const res = makeRes();
    const next = jest.fn();

    await ctrl.recordSale(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.sale_id).toBe(42);
    expect(res.body.receipt_no).toBe('#POS-42');
    expect(res.body.branch_id).toBe(1);
    expect(res.body.branch_display_name).toBe(BRANCH_CONFIG[1].name);
    expect(res.body.branch_display_address).toBe(BRANCH_CONFIG[1].address);
    expect(res.body.branch_display_phones).toBe(BRANCH_CONFIG[1].phones);
    expect(res.body.cashier_name).toBe('أحمد كاشير 1');
    expect(res.body.payment_method).toBe('cash');
    expect(res.body.subtotal).toBe(100);
    expect(res.body.discount).toBe(5);
    expect(res.body.total_amount).toBe(95);
    expect(res.body.amount_paid).toBe(100);
    expect(res.body.change_due).toBe(5);
    expect(res.body.items).toEqual([
      {
        product_id: 10,
        product_name: 'جهاز قياس ضغط رقمي',
        qty: 2,
        unit_price: 50,
        line_total: 100,
      },
    ]);
  });

  test('getSaleInvoice returns Branch 2 metadata and blocks cross-branch non-admin lookup', async () => {
    const ctrl = makeMockController(2, 'محمد كاشير 2');

    // Same-branch lookup succeeds with Branch 2 metadata
    const resOk = makeRes();
    await ctrl.getSaleInvoice(
      { params: { id: 42 }, branchId: 2, user: { userId: 22, role: 'EMPLOYEE' } },
      resOk,
      jest.fn()
    );
    expect(resOk.statusCode).toBe(200);
    expect(resOk.body.receipt.branch_id).toBe(2);
    expect(resOk.body.receipt.branch_display_name).toBe(BRANCH_CONFIG[2].name);
    expect(resOk.body.receipt.branch_display_address).toBe(BRANCH_CONFIG[2].address);
    expect(resOk.body.receipt.branch_display_phones).toBe(BRANCH_CONFIG[2].phones);
    expect(resOk.body.receipt.cashier_name).toBe('محمد كاشير 2');

    // Cross-branch lookup from Branch 1 employee returns 404
    const resBlocked = makeRes();
    await ctrl.getSaleInvoice(
      { params: { id: 42 }, branchId: 1, user: { userId: 11, role: 'EMPLOYEE' } },
      resBlocked,
      jest.fn()
    );
    expect(resBlocked.statusCode).toBe(404);
  });
});

describe('public/js/thermalReceipt.js HTML rendering', () => {
  test('renders RTL Arabic receipt with branch header, meta, items, totals, and footer', () => {
    jest.resetModules();
    const elements = {};
    const mockDocument = {
      getElementById: (id) => elements[id] || null,
      addEventListener: jest.fn(),
    };
    const mockWindow = {
      document: mockDocument,
      print: jest.fn(),
    };
    global.window = mockWindow;
    global.document = mockDocument;

    require('../../public/js/thermalReceipt.js');

    const html = mockWindow.ThermalReceipt.buildThermalReceiptHTML({
      sale_id: 42,
      receipt_no: '#POS-42',
      created_at: '2026-12-21T17:15:00.000Z',
      branch_id: 1,
      branch_display_name: BRANCH_CONFIG[1].name,
      branch_display_address: BRANCH_CONFIG[1].address,
      branch_display_phones: BRANCH_CONFIG[1].phones,
      cashier_name: 'أحمد <script>',
      payment_method: 'cash',
      subtotal: 100,
      discount: 5,
      total_amount: 95,
      amount_paid: 100,
      change_due: 5,
      items: [
        { product_name: 'جهاز قياس ضغط رقمي', qty: 2, unit_price: 50, line_total: 100 },
      ],
    });

    expect(html).toContain('مركز القدس 1 للمستلزمات والاجهزة الطبية');
    expect(html).toContain('اسوان - النفق - عماره الدكتور عبد الحميد');
    expect(html).toContain('01114459296 - 01152950806');
    expect(html).toContain('#POS-42');
    expect(html).toContain('أحمد &lt;script&gt;');
    expect(html).toContain('جهاز قياس ضغط رقمي');
    expect(html).toContain('95.00');
    expect(html).toContain('نقدي (كاش)');
    expect(html).toContain('شكراً لتعاملكم معنا');
  });

  function setupDomMocks({ openFn = null } = {}) {
    jest.resetModules();
    const classSet = new Set();
    const elements = {
      'thermal-receipt-preview': { innerHTML: '', classList: { toggle: jest.fn() } },
      'thermal-receipt-print-root': { innerHTML: '', classList: { toggle: jest.fn() } },
      'btn-thermal-width-toggle': { textContent: '80mm' },
      'thermal-receipt-modal': { style: { display: 'none' } },
      'btn-print-thermal-receipt': { focus: jest.fn() },
    };
    const listeners = {};
    const mockDocument = {
      getElementById: (id) => elements[id] || null,
      createElement: () => ({ id: '', textContent: '' }),
      head: {
        appendChild: (node) => {
          if (node && node.id) elements[node.id] = node;
        },
      },
      body: {
        classList: {
          add: (c) => classSet.add(c),
          remove: (c) => classSet.delete(c),
          contains: (c) => classSet.has(c),
        },
      },
      addEventListener: jest.fn(),
    };
    const mockWindow = {
      document: mockDocument,
      print: jest.fn(),
      open: openFn,
      addEventListener: (ev, cb) => { listeners[ev] = cb; },
    };
    global.window = mockWindow;
    global.document = mockDocument;
    require('../../public/js/thermalReceipt.js');
    return { mockWindow, elements, classSet, listeners };
  }

  const sampleReceipt = {
    sale_id: 5,
    receipt_no: '#POS-5',
    created_at: '2026-12-21T17:31:00.000Z',
    branch_id: 2,
    branch_display_name: BRANCH_CONFIG[2].name,
    branch_display_address: BRANCH_CONFIG[2].address,
    branch_display_phones: BRANCH_CONFIG[2].phones,
    cashier_name: 'حسام فوزي',
    payment_method: 'cash',
    subtotal: 40,
    discount: 0,
    total_amount: 40,
    items: [{ product_name: 'جهاز محلول', qty: 20, unit_price: 2, line_total: 40 }],
  };

  test('printThermalReceipt uses standalone popup window as primary print path', () => {
    const infoSpy = jest.spyOn(console, 'info').mockImplementation(() => {});
    let popupHtml = '';
    const popupListeners = {};
    const mockPopup = {
      closed: false,
      document: {
        open: jest.fn(),
        write: jest.fn((html) => { popupHtml = html; }),
        close: jest.fn(),
        querySelector: jest.fn(() => ({
          getBoundingClientRect: () => ({ width: 272, height: 420 }),
        })),
      },
      focus: jest.fn(),
      print: jest.fn(),
      close: jest.fn(() => { mockPopup.closed = true; }),
      addEventListener: jest.fn((ev, cb) => { popupListeners[ev] = cb; }),
    };

    const { mockWindow, elements } = setupDomMocks({ openFn: jest.fn(() => mockPopup) });
    mockWindow.openReceiptPreviewModal(sampleReceipt);
    mockWindow.toggleThermalPaperWidth();

    mockWindow.printThermalReceipt();

    expect(mockWindow.open).toHaveBeenCalledWith('', '_blank', 'width=420,height=700');
    expect(popupHtml).toContain('<!DOCTYPE html>');
    expect(popupHtml).toContain('size: 58mm auto;');
    expect(popupHtml).toContain('@media print');
    expect(popupHtml).toContain('visibility: visible !important');
    expect(popupHtml).toContain('#POS-5');
    expect(popupHtml).toContain('حسام فوزي');
    expect(mockPopup.focus).toHaveBeenCalledTimes(1);
    expect(mockPopup.print).toHaveBeenCalledTimes(1);
    expect(mockPopup.close).not.toHaveBeenCalled();
    expect(mockWindow.print).not.toHaveBeenCalled();
    expect(elements['thermal-receipt-modal'].style.display).toBe('flex');
    expect(infoSpy).toHaveBeenCalledWith(
      '[ThermalReceipt] Print diagnostic',
      expect.objectContaining({
        pathUsed: 'popup-window',
        popupBlocked: false,
        branch_id: 2,
        paper_width: '58mm',
      })
    );

    popupListeners.afterprint();
    expect(mockPopup.close).toHaveBeenCalledTimes(1);
    infoSpy.mockRestore();
  });

  test('printThermalReceipt falls back to body-swap inline print when popup has zero bounding box', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const infoSpy = jest.spyOn(console, 'info').mockImplementation(() => {});
    const mockPopup = {
      closed: false,
      document: {
        open: jest.fn(),
        write: jest.fn(),
        close: jest.fn(),
        querySelector: jest.fn(() => ({
          getBoundingClientRect: () => ({ width: 0, height: 0 }),
        })),
      },
      focus: jest.fn(),
      print: jest.fn(),
      close: jest.fn(),
      addEventListener: jest.fn(),
    };

    const { mockWindow, classSet } = setupDomMocks({ openFn: jest.fn(() => mockPopup) });
    mockWindow.openReceiptPreviewModal(sampleReceipt);
    mockWindow.printThermalReceipt();

    expect(mockPopup.print).not.toHaveBeenCalled();
    expect(mockWindow.print).toHaveBeenCalledTimes(1);
    expect(classSet.has('pos-printing-receipt')).toBe(true);

    warnSpy.mockRestore();
    infoSpy.mockRestore();
  });

  test('printThermalReceipt falls back to body-swap inline print when popup is blocked', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { mockWindow, elements, classSet, listeners } = setupDomMocks({ openFn: jest.fn(() => null) });

    mockWindow.openReceiptPreviewModal(sampleReceipt);
    elements['thermal-receipt-print-root'].innerHTML = '';

    mockWindow.printThermalReceipt();

    expect(warnSpy).toHaveBeenCalledWith(
      '[ThermalReceipt] Print diagnostic',
      expect.objectContaining({
        pathUsed: 'body-swap-inline',
        popupBlocked: true,
        branch_id: 2,
        paper_width: '80mm',
      })
    );
    expect(elements['thermal-receipt-print-root'].innerHTML).toContain('#POS-5');
    expect(mockWindow.print).toHaveBeenCalledTimes(1);
    expect(classSet.has('pos-printing-receipt')).toBe(true);
    expect(classSet.has('thermal-printing')).toBe(true);

    listeners.afterprint();
    expect(classSet.has('pos-printing-receipt')).toBe(false);
    expect(classSet.has('thermal-printing')).toBe(false);
    expect(elements['thermal-receipt-modal'].style.display).toBe('flex');
    warnSpy.mockRestore();
  });
});
