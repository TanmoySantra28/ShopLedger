const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(id, name, price, qty, hsn, gstRate) {
  return { id, name, sku: `SKU-${id}`, price, qty, hsn, gstRate };
}

const cases = [
  {
    name: 'CURRENT BEHAVIOUR: #1001-style mixed 5% and 12% order without coupon',
    coupon: '',
    items: [item(1, 'Rice', 640, 1, '1006', 5), item(2, 'Ghee', 450, 1, '0405', 12)],
    checkout: { subtotal: 1090, discount: 0, tax: 86, total: 1176 },
    expected: {
      subtotal: 1090, discount: 0, tax: 86, cgst: 43, sgst: 43, total: 1176,
      rows: [
        { gstPercent: 5, line: 640, lineTax: 32 },
        { gstPercent: 12, line: 450, lineTax: 54 }
      ]
    }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1002-style SAVE10 order uses pre-tax invoice discount',
    coupon: 'SAVE10',
    items: [item(1, 'Rice', 640, 1, '1006', 5), item(4, 'Sunflower Oil', 190, 2, '1512', 5)],
    checkout: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 },
    expected: {
      subtotal: 1020, discount: 107.1, tax: 51, cgst: 25.5, sgst: 25.5, total: 963.9,
      rows: [
        { gstPercent: 5, line: 640, lineTax: 32 },
        { gstPercent: 5, line: 380, lineTax: 19 }
      ]
    }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1004-style SAVE10 invoice ignores ₹150 checkout cap',
    coupon: 'SAVE10',
    items: [item(5, 'Groundnut Oil', 1120, 2, '1508', 5)],
    checkout: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 },
    expected: {
      subtotal: 2240, discount: 235.2, tax: 112, cgst: 56, sgst: 56, total: 2116.8,
      rows: [{ gstPercent: 5, line: 2240, lineTax: 112 }]
    }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008-style 18% order without coupon',
    coupon: '',
    items: [item(8, 'Tea', 140, 1, '0902', 18), item(12, 'Sherbet', 180, 2, '2106', 18)],
    checkout: { subtotal: 500, discount: 0, tax: 90, total: 590 },
    expected: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      rows: [
        { gstPercent: 18, line: 140, lineTax: 25.2 },
        { gstPercent: 18, line: 360, lineTax: 64.8 }
      ]
    }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const order = { items: scenario.items, coupon: scenario.coupon };
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map(({ gstPercent, line, lineTax }) => ({ gstPercent, line, lineTax }))
    }, scenario.expected);
    assert.deepEqual({
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      total: checkoutFigures.total
    }, scenario.checkout);
  });
}
