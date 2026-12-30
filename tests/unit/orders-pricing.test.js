'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Lightweight DOM mock tailored for orders.js item-entry and cart testing.
 */
function createMockElement(tag, id = '') {
  const listeners = {};
  const el = {
    tagName: tag.toUpperCase(),
    id,
    value: '',
    disabled: false,
    innerHTML: '',
    textContent: '',
    selectedIndex: 0,
    options: [],
    dataset: {},
    style: {},
    add(opt) {
      this.options.push(opt);
      if (this.options.length === 1 && !this.value) {
        this.value = opt.value;
      }
    },
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    trigger(type) {
      const fns = listeners[type] || [];
      fns.forEach((fn) => fn({ target: el }));
    },
    listenerCount(type) {
      return (listeners[type] || []).length;
    },
    focus() {},
    closest() {
      return null;
    },
  };

  // Keep options & innerHTML minimal reset behavior consistent with <select>
  Object.defineProperty(el, 'innerHTML', {
    get() {
      return el._innerHTML || '';
    },
    set(val) {
      el._innerHTML = val;
      if (tag === 'select') {
        el.options = [];
        if (typeof val === 'string' && val.includes('value="AUTO"')) {
          el.options.push({ value: 'AUTO', text: 'AUTO (FIFO Rollover)' });
          el.value = 'AUTO';
          el.selectedIndex = 0;
        } else if (typeof val === 'string' && val.includes('value="BASE"')) {
          el.options.push({ value: 'BASE', text: 'وحدة' });
          el.value = 'BASE';
          el.selectedIndex = 0;
        } else {
          el.value = '';
          el.selectedIndex = 0;
        }
      }
    },
  });

  return el;
}

function setupOrdersDom() {
  const elements = {
    'warehouse-select': createMockElement('select', 'warehouse-select'),
    'product-select': createMockElement('select', 'product-select'),
    'profit-margin-input': createMockElement('input', 'profit-margin-input'),
    'selling-price-input': createMockElement('input', 'selling-price-input'),
    'order-unit': createMockElement('select', 'order-unit'),
    'item-qty': createMockElement('input', 'item-qty'),
    'item-batch-select': createMockElement('select', 'item-batch-select'),
    'cart-tbody': createMockElement('tbody', 'cart-tbody'),
    'cart-total': createMockElement('div', 'cart-total'),
    'expected-delivery': createMockElement('input', 'expected-delivery'),
    'orders-tbody': createMockElement('tbody', 'orders-tbody'),
    'client-select': createMockElement('select', 'client-select'),
  };

  elements['warehouse-select'].options = [{ value: '1', text: 'السيل' }];
  elements['warehouse-select'].value = '1';
  elements['warehouse-select'].selectedIndex = 0;

  elements['profit-margin-input'].value = '10';
  elements['item-qty'].value = '1';
  elements['order-unit'].innerHTML = '<option value="BASE">وحدة</option>';
  elements['item-batch-select'].innerHTML = '<option value="" disabled selected>اختر الصنف أولاً...</option>';
  elements['item-batch-select'].disabled = true;

  global.document = {
    getElementById: (id) => elements[id] || null,
    addEventListener: jest.fn(),
    querySelectorAll: () => [],
    querySelector: () => null,
  };
  global.window = {
    currentBatches: [],
    location: { search: '' },
  };
  global.Option = function Option(text, value) {
    return { text, value: String(value ?? '') };
  };
  global.Choices = jest.fn(() => ({
    destroy: jest.fn(),
    disable: jest.fn(),
    setChoiceByValue: jest.fn(),
  }));
  global.alert = jest.fn();

  return elements;
}

describe('Orders Page — Two-Way Sync Between Margin % & Selling Price', () => {
  let orders;
  let elements;

  beforeEach(() => {
    jest.resetModules();
    elements = setupOrdersDom();
    global.fetch = jest.fn();
    orders = require('../../public/js/orders.js');
    orders.initOrderEntryPricing();
  });

  afterEach(() => {
    delete global.document;
    delete global.window;
    delete global.Option;
    delete global.Choices;
    delete global.alert;
    delete global.fetch;
  });

  describe('Pure pricing calculation helpers', () => {
    test('calculateSellingPriceFromMargin computes selling price rounded to 2 decimals', () => {
      expect(orders.calculateSellingPriceFromMargin(100, 10)).toBe(110);
      expect(orders.calculateSellingPriceFromMargin(12.34, 15.5)).toBe(14.25);
      expect(orders.calculateSellingPriceFromMargin(0, 10)).toBe(0);
      expect(orders.calculateSellingPriceFromMargin(50, 0)).toBe(50);
      expect(orders.calculateSellingPriceFromMargin(100, NaN)).toBeNull();
      expect(orders.calculateSellingPriceFromMargin(100, -150)).toBeNull();
    });

    test('calculateMarginFromSellingPrice computes margin rounded cleanly up to 2 decimals', () => {
      expect(orders.calculateMarginFromSellingPrice(100, 110)).toBe(10);
      expect(orders.calculateMarginFromSellingPrice(100, 112.5)).toBe(12.5);
      expect(orders.calculateMarginFromSellingPrice(300, 350)).toBe(16.67);
      expect(orders.calculateMarginFromSellingPrice(100, 80)).toBe(-20);
      expect(orders.calculateMarginFromSellingPrice(0, 50)).toBeNull();
      expect(orders.calculateMarginFromSellingPrice(-10, 50)).toBeNull();
      expect(orders.calculateMarginFromSellingPrice(100, NaN)).toBeNull();
    });

    test('formatMarginPercent formats cleanly up to 2 decimals without trailing zeroes', () => {
      expect(orders.formatMarginPercent(10)).toBe('10');
      expect(orders.formatMarginPercent(12.5)).toBe('12.5');
      expect(orders.formatMarginPercent(16.6666)).toBe('16.67');
      expect(orders.formatMarginPercent(-0)).toBe('0');
    });
  });

  describe('Real-time two-way binding & loop prevention', () => {
    beforeEach(() => {
      orders._setState({
        products: [{ id: 5, name: 'شرايط سكر', quantity: 50, base_uom_name: 'Piece', bulk_uom_name: 'Box', conversion_factor: 12 }],
        currentCostPrice: 100,
      });
      elements['product-select'].options = [{ value: '5', text: 'شرايط سكر' }];
      elements['product-select'].value = '5';
      elements['order-unit'].innerHTML = '<option value="BASE">Piece</option>';
      elements['order-unit'].add(new Option('Box', 'BULK'));
      elements['order-unit'].value = 'BASE';
      elements['item-batch-select'].innerHTML = '<option value="AUTO">AUTO (FIFO Rollover)</option>';
      elements['item-batch-select'].disabled = false;
      orders.syncSellingPriceFromMargin();
    });

    test('changing profit margin updates selling price to 2 decimal places', () => {
      expect(elements['selling-price-input'].value).toBe('110.00');

      elements['profit-margin-input'].value = '25';
      elements['profit-margin-input'].trigger('input');
      expect(elements['selling-price-input'].value).toBe('125.00');

      elements['profit-margin-input'].value = '12.5';
      elements['profit-margin-input'].trigger('input');
      expect(elements['selling-price-input'].value).toBe('112.50');
    });

    test('changing selling price updates margin % rounded to up to 2 decimals', () => {
      elements['selling-price-input'].value = '125';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('25');

      orders._setState({ currentCostPrice: 300 });
      elements['selling-price-input'].value = '350';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('16.67');
    });

    test('empty or NaN inputs do not inject NaN into sibling field', () => {
      elements['profit-margin-input'].value = '';
      elements['profit-margin-input'].trigger('input');
      expect(elements['selling-price-input'].value).toBe('');

      elements['profit-margin-input'].value = 'abc';
      elements['profit-margin-input'].trigger('input');
      expect(elements['selling-price-input'].value).toBe('');

      elements['profit-margin-input'].value = '10';
      elements['selling-price-input'].value = '';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('10');
    });

    test('baseCost === 0 prevents Infinity/NaN and keeps entered selling price usable', () => {
      orders._setState({ currentCostPrice: 0 });
      orders.syncSellingPriceFromMargin();
      expect(elements['selling-price-input'].value).toBe('0.00');

      elements['selling-price-input'].value = '45.50';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('0');
      expect(elements['selling-price-input'].value).toBe('45.50');
    });

    test('isSyncing guard prevents recursive feedback loops and always resets to false', () => {
      const dispatchSpy = jest.fn();
      elements['selling-price-input'].dispatchEvent = dispatchSpy;
      elements['profit-margin-input'].dispatchEvent = dispatchSpy;

      elements['profit-margin-input'].value = '18';
      elements['profit-margin-input'].trigger('input');
      expect(dispatchSpy).not.toHaveBeenCalled();
      expect(orders._getState().isSyncing).toBe(false);

      // While isSyncing is true, handlers are no-ops
      orders._setState({ isSyncing: true });
      elements['selling-price-input'].value = '999';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('18');
      orders._setState({ isSyncing: false });
    });
  });

  describe('Sync on selection changes (warehouse, product, unit, FEFO batch)', () => {
    beforeEach(() => {
      orders._setState({
        products: [
          { id: 10, name: 'Amoxicillin', quantity: 100, base_uom_name: 'Strip', bulk_uom_name: 'Box', conversion_factor: 10 },
        ],
      });
      elements['product-select'].options = [{ value: '10', text: 'Amoxicillin' }];
      elements['product-select'].value = '10';
    });

    test('selecting product fetches cost & batches and updates selling price', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ cost_price: 20 }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ([
            { id: 101, batch_number: 'B1', expiry_date: '2027-01-01', current_stock: 30, unit_price: 20 },
            { id: 102, batch_number: 'B2', expiry_date: '2028-01-01', current_stock: 70, unit_price: 25 },
          ]),
        });

      elements['profit-margin-input'].value = '10';
      await orders.handleProductSelect('10');

      expect(orders._getState().selectedBaseCost).toBe(20);
      expect(elements['selling-price-input'].value).toBe('22.00');
      expect(elements['item-batch-select'].disabled).toBe(false);
    });

    test('changing FEFO batch recomputes baseCost and updates selling price', async () => {
      global.fetch
        .mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 20 }) })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ([
            { id: 101, batch_number: 'B1', expiry_date: '2027-01-01', current_stock: 30, unit_price: 20 },
            { id: 102, batch_number: 'B2', expiry_date: '2028-01-01', current_stock: 70, unit_price: 25 },
          ]),
        });

      elements['profit-margin-input'].value = '20';
      await orders.handleProductSelect('10');
      expect(elements['selling-price-input'].value).toBe('24.00');

      // Switch to Batch 102 (cost 25)
      elements['item-batch-select'].value = '102';
      await orders.handleBatchChange();
      expect(orders._getState().selectedBaseCost).toBe(25);
      expect(elements['selling-price-input'].value).toBe('30.00');

      // Switch back to AUTO (cost 20)
      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 20 }) });
      elements['item-batch-select'].value = 'AUTO';
      await orders.handleBatchChange();
      expect(orders._getState().selectedBaseCost).toBe(20);
      expect(elements['selling-price-input'].value).toBe('24.00');

      // Increasing qty across Batch 1 (30 @ $20) + Batch 2 (10 @ $25) updates AUTO FIFO cost
      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 21.25 }) });
      elements['item-qty'].value = '40';
      await orders.handleQtyChange();
      expect(orders._getState().selectedBaseCost).toBe(21.25);
      expect(elements['selling-price-input'].value).toBe('25.50');
    });

    test('changing unit between BASE and BULK scales baseCost by conversion_factor', async () => {
      global.fetch
        .mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 20 }) })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ([
            { id: 101, batch_number: 'B1', expiry_date: '2027-01-01', current_stock: 100, unit_price: 20 },
          ]),
        });

      elements['profit-margin-input'].value = '10';
      await orders.handleProductSelect('10');
      expect(elements['selling-price-input'].value).toBe('22.00');

      // Switch to BULK (Box = 10 Strips -> baseCost = 200)
      elements['order-unit'].value = 'BULK';
      await orders.handleUnitChange();
      expect(orders._getState().selectedBaseCost).toBe(200);
      expect(elements['selling-price-input'].value).toBe('220.00');

      // Switch back to BASE (Strip -> baseCost = 20)
      elements['order-unit'].value = 'BASE';
      await orders.handleUnitChange();
      expect(orders._getState().selectedBaseCost).toBe(20);
      expect(elements['selling-price-input'].value).toBe('22.00');
    });

    test('changing warehouse or clearing product resets selling price cleanly', async () => {
      orders._setState({ currentCostPrice: 50, selectedBaseCost: 50 });
      elements['selling-price-input'].value = '55.00';

      await orders.handleProductSelect('');
      expect(orders._getState().selectedBaseCost).toBe(0);
      expect(elements['selling-price-input'].value).toBe('');
      expect(elements['item-batch-select'].disabled).toBe(true);

      // Simulate warehouse switch
      elements['selling-price-input'].value = '55.00';
      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => [] });
      await orders.handleWarehouseSelect('2');
      expect(elements['selling-price-input'].value).toBe('');
      expect(orders._getState().currentCostPrice).toBe(0);
    });
  });

  describe('Adding item (+ إضافة), cart table rendering & negative margin policy', () => {
    beforeEach(() => {
      orders._setState({
        products: [
          { id: 7, name: 'شرايط سكر', quantity: 50, base_uom_name: 'Piece', bulk_uom_name: 'Box', conversion_factor: 10 },
        ],
        cart: [],
        currentCostPrice: 300,
      });
      elements['product-select'].options = [{ value: '7', text: 'شرايط سكر' }];
      elements['product-select'].value = '7';
      elements['order-unit'].innerHTML = '<option value="BASE">Piece</option>';
      elements['order-unit'].add(new Option('Box', 'BULK'));
      elements['order-unit'].value = 'BASE';
      elements['item-batch-select'].innerHTML = '<option value="AUTO">AUTO (FIFO Rollover)</option>';
      elements['item-batch-select'].disabled = false;
      global.window.currentBatches = [{ id: 11, unit_price: 300, current_stock: 50 }];
      orders.syncSellingPriceFromMargin();
    });

    test('uses exact finalized sellingPrice and margin shown in fields when adding to cart', async () => {
      // Base cost = 300; user sets selling price = 350 -> margin syncs to 16.67%
      // Recomputing 300 * 1.1667 would give 350.01; cart must preserve exact 350.00!
      elements['selling-price-input'].value = '350.00';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('16.67');

      elements['item-qty'].value = '2';
      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 300 }) });

      await orders.addOrderItem();

      const { cart } = orders._getState();
      expect(cart).toHaveLength(1);
      expect(cart[0].unit_price).toBe(350);
      expect(cart[0].profit_margin).toBeCloseTo(0.1667, 4);
      expect(cart[0].subtotal).toBe(700);
      expect(elements['cart-tbody'].innerHTML).toContain('$350.00');
      expect(elements['cart-tbody'].innerHTML).toContain('(16.67%)');
      expect(elements['cart-tbody'].innerHTML).toContain('$700.00');

      // Entry fields reset cleanly after add
      expect(elements['product-select'].value).toBe('');
      expect(elements['item-qty'].value).toBe(1);
      expect(elements['selling-price-input'].value).toBe('');
      expect(elements['item-batch-select'].disabled).toBe(true);
    });

    test('adds zero-cost item with custom selling price cleanly (0% margin badge)', async () => {
      orders._setState({ currentCostPrice: 0 });
      global.window.currentBatches = [{ id: 11, unit_price: 0, current_stock: 50 }];
      orders.syncSellingPriceFromMargin();

      elements['selling-price-input'].value = '45.00';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('0');

      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 0 }) });
      await orders.addOrderItem();

      const { cart } = orders._getState();
      expect(cart).toHaveLength(1);
      expect(cart[0].unit_price).toBe(45);
      expect(cart[0].profit_margin).toBe(0);
      expect(elements['cart-tbody'].innerHTML).toContain('$45.00');
      expect(elements['cart-tbody'].innerHTML).toContain('(0%)');
    });

    test('blocks negative profit margin on add while allowing 0% margin', async () => {
      // Selling below cost (250 < 300) computes -16.67% while typing, blocked on add
      elements['selling-price-input'].value = '250';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('-16.67');

      await orders.addOrderItem();
      expect(global.alert).toHaveBeenCalled();
      expect(orders._getState().cart).toHaveLength(0);

      // 0% margin (300 === 300) is allowed
      global.alert.mockClear();
      elements['selling-price-input'].value = '300';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('0');

      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 300 }) });
      await orders.addOrderItem();
      expect(global.alert).not.toHaveBeenCalled();
      expect(orders._getState().cart).toHaveLength(1);
      expect(orders._getState().cart[0].unit_price).toBe(300);
    });

    test('adds BULK unit item using synced bulk selling price and conversion factor', async () => {
      // Base cost = 300, Box = 10 Pieces -> baseCost = 3000; 10% margin -> 3300.00
      elements['order-unit'].value = 'BULK';
      elements['profit-margin-input'].value = '10';
      await orders.handleUnitChange();
      expect(orders._getState().selectedBaseCost).toBe(3000);
      expect(elements['selling-price-input'].value).toBe('3300.00');

      // Override selling price to 3450 -> margin syncs to 15%
      elements['selling-price-input'].value = '3450';
      elements['selling-price-input'].trigger('input');
      expect(elements['profit-margin-input'].value).toBe('15');

      elements['item-qty'].value = '2';
      global.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ cost_price: 300 }) });
      await orders.addOrderItem();

      const { cart } = orders._getState();
      expect(cart).toHaveLength(1);
      expect(cart[0].unit_value).toBe('BULK');
      expect(cart[0].qty).toBe(2);
      expect(cart[0].base_qty).toBe(20);
      expect(cart[0].base_price).toBe(3000);
      expect(cart[0].unit_price).toBe(3450);
      expect(cart[0].profit_margin).toBeCloseTo(0.15, 4);
      expect(cart[0].subtotal).toBe(6900);
      expect(elements['cart-tbody'].innerHTML).toContain('$3450.00');
      expect(elements['cart-tbody'].innerHTML).toContain('(15%)');
      expect(elements['cart-tbody'].innerHTML).toContain('$6900.00');
    });
  });

  describe('HTML & CSS structure checks', () => {
    test('orders.html places selling-price-input right next to profit-margin-input in entry row', () => {
      const html = fs.readFileSync(path.join(__dirname, '../../public/orders.html'), 'utf8');
      const marginIdx = html.indexOf('id="profit-margin-input"');
      const sellingIdx = html.indexOf('id="selling-price-input"');
      const unitIdx = html.indexOf('id="order-unit"');

      expect(marginIdx).toBeGreaterThan(-1);
      expect(sellingIdx).toBeGreaterThan(marginIdx);
      expect(unitIdx).toBeGreaterThan(sellingIdx);
      expect(html).toContain('سعر البيع');
      expect(html).toContain('هامش الربح');
      expect(html).toContain('js/orders.js?v=3');
    });
  });
});
