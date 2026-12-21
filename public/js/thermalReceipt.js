(function (global) {
    'use strict';

    const PAYMENT_METHOD_LABELS = {
        cash: 'نقدي (كاش)',
        card: 'بطاقة بنكية',
        transfer: 'تحويل بنكي'
    };

    let currentPaperWidth = '80mm';
    let lastReceiptData = null;

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatMoney(value) {
        const num = Number(value);
        return (Number.isFinite(num) ? num : 0).toFixed(2);
    }

    function formatReceiptDateTime(value) {
        const date = value ? new Date(value) : new Date();
        if (isNaN(date.getTime())) return '';
        return date.toLocaleString('ar-EG-u-nu-latn', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    }

    function formatPaymentMethod(method) {
        const key = String(method || 'cash').trim().toLowerCase();
        return PAYMENT_METHOD_LABELS[key] || escapeHtml(method || 'نقدي');
    }

    function buildThermalReceiptHTML(receipt) {
        const data = receipt || {};
        const receiptNo = data.receipt_no || (data.sale_id ? `#POS-${data.sale_id}` : '#POS');
        const branchId = data.branch_id || 1;
        const branchName = data.branch_display_name || `مركز القدس ${branchId}`;
        const branchAddress = data.branch_display_address || '';
        const branchPhones = data.branch_display_phones || '';
        const cashierName = data.cashier_name || data.employee_display_name || 'كاشير الفرع';
        const formattedDate = formatReceiptDateTime(data.created_at);
        const items = Array.isArray(data.items) ? data.items : [];

        const subtotal = data.subtotal !== undefined ? Number(data.subtotal) : items.reduce((s, it) => s + (Number(it.line_total) || 0), 0);
        const discount = Number(data.discount) || 0;
        const totalAmount = data.total_amount !== undefined ? Number(data.total_amount) : Math.max(0, subtotal - discount);
        const hasAmountPaid = data.amount_paid !== undefined && data.amount_paid !== null && data.amount_paid !== '';
        const amountPaid = hasAmountPaid ? Number(data.amount_paid) : null;
        const changeDue = Number(data.change_due) || 0;

        const rowsHtml = items.map(item => {
            const qty = Number(item.qty) || 0;
            const unitPrice = Number(item.unit_price !== undefined ? item.unit_price : item.selling_price) || 0;
            const lineTotal = Number(item.line_total !== undefined ? item.line_total : qty * unitPrice) || 0;
            return `
                <tr>
                    <td class="thermal-col-name">${escapeHtml(item.product_name || item.name || 'صنف')}</td>
                    <td class="thermal-col-qty">${qty}</td>
                    <td class="thermal-col-price">${formatMoney(unitPrice)}</td>
                    <td class="thermal-col-total">${formatMoney(lineTotal)}</td>
                </tr>
            `;
        }).join('');

        return `
            <div class="thermal-receipt-sheet" id="thermal-receipt-area">
                <div class="thermal-header">
                    <div class="thermal-branch-name">${escapeHtml(branchName)}</div>
                    ${branchAddress ? `<div class="thermal-branch-address">${escapeHtml(branchAddress)}</div>` : ''}
                    ${branchPhones ? `<div class="thermal-branch-phones">ت: ${escapeHtml(branchPhones)}</div>` : ''}
                </div>

                <div class="thermal-doc-title">إيصال مبيعات الجمهور (POS)</div>

                <div class="thermal-meta">
                    <div class="thermal-meta-row">
                        <span class="thermal-meta-label">رقم الفاتورة:</span>
                        <span class="thermal-meta-value">${escapeHtml(receiptNo)}</span>
                    </div>
                    <div class="thermal-meta-row">
                        <span class="thermal-meta-label">التاريخ والوقت:</span>
                        <span class="thermal-meta-value">${escapeHtml(formattedDate)}</span>
                    </div>
                    <div class="thermal-meta-row">
                        <span class="thermal-meta-label">الكاشير:</span>
                        <span class="thermal-meta-value">${escapeHtml(cashierName)}</span>
                    </div>
                    <div class="thermal-meta-row">
                        <span class="thermal-meta-label">الفرع:</span>
                        <span class="thermal-meta-value">فرع ${escapeHtml(branchId)}</span>
                    </div>
                </div>

                <table class="thermal-items-table">
                    <thead>
                        <tr>
                            <th class="thermal-col-name">الصنف</th>
                            <th class="thermal-col-qty">ك</th>
                            <th class="thermal-col-price">السعر</th>
                            <th class="thermal-col-total">الإجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>

                <div class="thermal-totals">
                    ${discount > 0 ? `
                        <div class="thermal-total-row">
                            <span>المجموع الفرعي</span>
                            <span>${formatMoney(subtotal)}</span>
                        </div>
                        <div class="thermal-total-row">
                            <span>الخصم</span>
                            <span>-${formatMoney(discount)}</span>
                        </div>
                    ` : ''}
                    <div class="thermal-total-row thermal-grand-total">
                        <span>الإجمالي النهائي</span>
                        <span>${formatMoney(totalAmount)}</span>
                    </div>
                    ${amountPaid !== null ? `
                        <div class="thermal-total-row">
                            <span>المدفوع</span>
                            <span>${formatMoney(amountPaid)}</span>
                        </div>
                        <div class="thermal-total-row">
                            <span>الباقي</span>
                            <span>${formatMoney(changeDue)}</span>
                        </div>
                    ` : ''}
                    <div class="thermal-total-row">
                        <span>طريقة الدفع</span>
                        <span>${formatPaymentMethod(data.payment_method)}</span>
                    </div>
                </div>

                <div class="thermal-footer">
                    <div class="thermal-footer-thanks">شكراً لتعاملكم معنا - نتمنى لكم الشفاء العاجل</div>
                    <div class="thermal-footer-policy">الاسترجاع خلال 14 يوماً بأصل الفاتورة والحالة الأصلية</div>
                </div>
            </div>
        `;
    }

    function applyPaperWidthClass() {
        const is58 = currentPaperWidth === '58mm';
        const previewEl = document.getElementById('thermal-receipt-preview');
        const printRoot = document.getElementById('thermal-receipt-print-root');
        const toggleBtn = document.getElementById('btn-thermal-width-toggle');

        if (previewEl) previewEl.classList.toggle('thermal-receipt-58mm', is58);
        if (printRoot) printRoot.classList.toggle('thermal-receipt-58mm', is58);
        if (toggleBtn) toggleBtn.textContent = is58 ? '58mm' : '80mm';

        // Keep @page size in sync when toggling between 80mm and 58mm
        if (typeof document.getElementById === 'function' && document.head) {
            let pageStyle = document.getElementById('thermal-page-size-style');
            if (!pageStyle && typeof document.createElement === 'function') {
                pageStyle = document.createElement('style');
                pageStyle.id = 'thermal-page-size-style';
                document.head.appendChild(pageStyle);
            }
            if (pageStyle) {
                pageStyle.textContent = `@page { size: ${is58 ? '58mm' : '80mm'} auto; margin: 0; }`;
            }
        }
    }

    function toggleThermalPaperWidth() {
        currentPaperWidth = currentPaperWidth === '80mm' ? '58mm' : '80mm';
        applyPaperWidthClass();
    }

    function renderReceiptIntoTargets(receipt) {
        const html = buildThermalReceiptHTML(receipt);
        const previewEl = document.getElementById('thermal-receipt-preview');
        const printRoot = document.getElementById('thermal-receipt-print-root');

        if (previewEl) previewEl.innerHTML = html;
        if (printRoot) printRoot.innerHTML = html;
        applyPaperWidthClass();
    }

    function ensurePrintRootPopulated() {
        const printRoot = document.getElementById('thermal-receipt-print-root');
        if (!printRoot) return null;

        if (!printRoot.innerHTML || !printRoot.innerHTML.trim()) {
            if (lastReceiptData) {
                renderReceiptIntoTargets(lastReceiptData);
            } else {
                const previewEl = document.getElementById('thermal-receipt-preview');
                if (previewEl && previewEl.innerHTML && previewEl.innerHTML.trim()) {
                    printRoot.innerHTML = previewEl.innerHTML;
                    applyPaperWidthClass();
                }
            }
        }
        return printRoot;
    }

    function cleanupAfterPrint() {
        if (document.body && document.body.classList) {
            document.body.classList.remove('thermal-printing');
            document.body.classList.remove('pos-printing-receipt');
        }
    }

    function openReceiptPreviewModal(receipt) {
        lastReceiptData = receipt;
        renderReceiptIntoTargets(receipt);

        const modal = document.getElementById('thermal-receipt-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
        const printBtn = document.getElementById('btn-print-thermal-receipt');
        if (printBtn) {
            setTimeout(() => printBtn.focus(), 50);
        }
    }

    function closeReceiptPreviewModal() {
        cleanupAfterPrint();
        const modal = document.getElementById('thermal-receipt-modal');
        if (modal) {
            modal.style.display = 'none';
        }
        if (typeof global.resetPosForNewSale === 'function') {
            global.resetPosForNewSale();
        }
    }

    function buildStandalonePrintDocument(receiptHtml, paperWidth) {
        const is58 = paperWidth === '58mm';
        const pageWidth = is58 ? '58mm' : '80mm';
        const contentWidth = is58 ? '50mm' : '72mm';

        return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>إيصال مبيعات الجمهور (POS)</title>
<style>
@page { size: ${pageWidth} auto; margin: 0; }
* { box-sizing: border-box; color: #000000; background: transparent; box-shadow: none; }
html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    background: #ffffff;
    color: #000000;
    font-family: 'Tahoma', 'Arial', 'Courier New', monospace, sans-serif;
    font-size: 12px;
    line-height: 1.45;
    direction: rtl;
    text-align: right;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
}
.thermal-receipt-sheet {
    width: ${contentWidth};
    max-width: 100%;
    margin: 0 auto;
    padding: 2mm 1mm 12mm 1mm;
    background: #ffffff;
}
.thermal-header { text-align: center; padding-bottom: 6px; margin-bottom: 6px; border-bottom: 1px dashed #000000; break-inside: avoid; page-break-inside: avoid; }
.thermal-branch-name { font-size: 14px; font-weight: 800; margin: 0 0 3px 0; line-height: 1.3; }
.thermal-branch-address, .thermal-branch-phones { font-size: 10.5px; font-weight: 600; margin: 2px 0; line-height: 1.35; word-break: break-word; }
.thermal-doc-title { text-align: center; font-size: 12px; font-weight: 800; margin: 4px 0 6px 0; }
.thermal-meta { font-size: 11px; padding-bottom: 6px; margin-bottom: 6px; border-bottom: 1px dashed #000000; break-inside: avoid; page-break-inside: avoid; }
.thermal-meta-row { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; margin-bottom: 2px; }
.thermal-meta-label { font-weight: 700; white-space: nowrap; }
.thermal-meta-value { font-weight: 600; text-align: left; word-break: break-word; }
.thermal-items-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 11px; margin-bottom: 6px; }
.thermal-items-table thead th { border-top: 1px solid #000000; border-bottom: 1px solid #000000; padding: 4px 2px; font-weight: 800; font-size: 10.5px; }
.thermal-items-table tbody tr { break-inside: avoid; page-break-inside: avoid; }
.thermal-items-table tbody td { padding: 4px 2px; border-bottom: 1px dotted #000000; vertical-align: top; font-weight: 600; }
.thermal-col-name { width: 44%; text-align: right; word-break: break-word; overflow-wrap: anywhere; }
.thermal-col-qty { width: 14%; text-align: center; white-space: nowrap; }
.thermal-col-price { width: 20%; text-align: center; white-space: nowrap; }
.thermal-col-total { width: 22%; text-align: left; white-space: nowrap; font-weight: 700; }
.thermal-totals { border-top: 1px solid #000000; border-bottom: 1px dashed #000000; padding: 6px 0; margin-bottom: 8px; break-inside: avoid; page-break-inside: avoid; }
.thermal-total-row { display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; font-weight: 600; margin-bottom: 3px; }
.thermal-total-row.thermal-grand-total { font-size: 15px; font-weight: 800; margin: 5px 0; padding: 4px 0; border-top: 1px dashed #000000; border-bottom: 1px dashed #000000; }
.thermal-footer { text-align: center; font-size: 10.5px; font-weight: 600; line-height: 1.45; padding-top: 2px; break-inside: avoid; page-break-inside: avoid; }
.thermal-footer-thanks { font-size: 11.5px; font-weight: 800; margin-bottom: 3px; }
.thermal-footer-policy { font-size: 9.5px; margin-bottom: 6px; }
@media print {
    html, body {
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
        position: static !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        background: #ffffff !important;
        color: #000000 !important;
    }
    * {
        visibility: visible !important;
    }
    .thermal-receipt-sheet {
        display: block !important;
        width: ${contentWidth} !important;
        max-width: 100% !important;
        margin: 0 auto !important;
        position: static !important;
        transform: none !important;
    }
}
</style>
</head>
<body>${receiptHtml}</body>
</html>`;
    }

    function printViaPopupWindow(receiptHtml, meta) {
        if (typeof global.open !== 'function') return false;
        const printWin = global.open('', '_blank', 'width=420,height=700');
        if (!printWin || !printWin.document) {
            return false;
        }

        const fullDocument = buildStandalonePrintDocument(receiptHtml, currentPaperWidth);
        printWin.document.open();
        printWin.document.write(fullDocument);
        printWin.document.close();

        let printed = false;
        const runPrint = () => {
            if (printed) return;
            printed = true;

            const sheet = typeof printWin.document.querySelector === 'function'
                ? printWin.document.querySelector('.thermal-receipt-sheet')
                : null;
            if (sheet && typeof sheet.getBoundingClientRect === 'function') {
                const rect = sheet.getBoundingClientRect();
                if (!rect || rect.width <= 0 || rect.height <= 0) {
                    console.warn('[ThermalReceipt] Popup receipt has zero bounding box; falling back to inline print.', meta, rect);
                    printViaBodySwapFallback(receiptHtml, meta);
                    return;
                }
            }

            if (typeof printWin.addEventListener === 'function') {
                printWin.addEventListener('afterprint', () => {
                    if (typeof printWin.close === 'function') printWin.close();
                }, { once: true });
            }

            if (typeof printWin.focus === 'function') printWin.focus();
            if (typeof printWin.print === 'function') printWin.print();
        };

        const scheduleAfterPaint = () => {
            if (typeof printWin.requestAnimationFrame === 'function') {
                printWin.requestAnimationFrame(() => {
                    printWin.requestAnimationFrame(runPrint);
                });
                setTimeout(runPrint, 250);
            } else {
                runPrint();
            }
        };

        const docFonts = printWin.document && printWin.document.fonts;
        if (docFonts && docFonts.ready && typeof docFonts.ready.then === 'function') {
            Promise.race([
                docFonts.ready,
                new Promise((resolve) => setTimeout(resolve, 250))
            ]).then(scheduleAfterPaint, scheduleAfterPaint);
        } else {
            scheduleAfterPaint();
        }

        console.info('[ThermalReceipt] Print diagnostic', {
            pathUsed: 'popup-window',
            popupBlocked: false,
            previewHtmlLength: receiptHtml.length,
            branch_id: meta.branch_id,
            paper_width: currentPaperWidth
        });
        return true;
    }

    function printViaBodySwapFallback(receiptHtml, meta) {
        const printRoot = ensurePrintRootPopulated();
        if (!printRoot || !printRoot.innerHTML || !printRoot.innerHTML.trim()) {
            return;
        }

        if (document.body && document.body.classList) {
            document.body.classList.add('pos-printing-receipt');
            document.body.classList.add('thermal-printing');
        }

        console.warn('[ThermalReceipt] Print diagnostic', {
            pathUsed: 'body-swap-inline',
            popupBlocked: true,
            previewHtmlLength: receiptHtml.length,
            branch_id: meta.branch_id,
            paper_width: currentPaperWidth
        });

        const triggerPrint = () => {
            try {
                global.print();
            } finally {
                setTimeout(cleanupAfterPrint, 500);
            }
        };

        if (typeof global.requestAnimationFrame === 'function') {
            global.requestAnimationFrame(() => {
                global.requestAnimationFrame(triggerPrint);
            });
        } else {
            triggerPrint();
        }
    }

    function printThermalReceipt() {
        // Capture exact finalized DOM snapshot from preview when available; otherwise render from lastReceiptData
        const previewEl = document.getElementById('thermal-receipt-preview');
        let receiptHtml = previewEl && previewEl.innerHTML ? previewEl.innerHTML.trim() : '';

        if (!receiptHtml && lastReceiptData) {
            renderReceiptIntoTargets(lastReceiptData);
        }

        const printRoot = ensurePrintRootPopulated();
        if (!receiptHtml) {
            receiptHtml = (printRoot && printRoot.innerHTML && printRoot.innerHTML.trim()) || '';
        }
        if (!receiptHtml) {
            console.warn('[ThermalReceipt] Cannot print: receipt HTML is empty.');
            return;
        }

        if (printRoot && printRoot.innerHTML !== receiptHtml) {
            printRoot.innerHTML = receiptHtml;
            applyPaperWidthClass();
        }

        const meta = {
            branch_id: lastReceiptData ? lastReceiptData.branch_id : null,
            item_count: lastReceiptData && Array.isArray(lastReceiptData.items) ? lastReceiptData.items.length : null,
            paper_width: currentPaperWidth
        };

        if (printViaPopupWindow(receiptHtml, meta)) {
            return;
        }

        printViaBodySwapFallback(receiptHtml, meta);
    }

    if (typeof global.addEventListener === 'function') {
        global.addEventListener('afterprint', cleanupAfterPrint);
    }

    document.addEventListener('keydown', (e) => {
        const modal = document.getElementById('thermal-receipt-modal');
        if (!modal || modal.style.display === 'none' || !modal.style.display) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            closeReceiptPreviewModal();
        }
    });

    function printThermalDirectFallback() {
        const previewEl = document.getElementById('thermal-receipt-preview');
        let receiptHtml = previewEl && previewEl.innerHTML ? previewEl.innerHTML.trim() : '';
        if (!receiptHtml && lastReceiptData) {
            renderReceiptIntoTargets(lastReceiptData);
        }
        const printRoot = ensurePrintRootPopulated();
        if (!receiptHtml) {
            receiptHtml = (printRoot && printRoot.innerHTML && printRoot.innerHTML.trim()) || '';
        }
        if (!receiptHtml) return;
        if (printRoot && printRoot.innerHTML !== receiptHtml) {
            printRoot.innerHTML = receiptHtml;
            applyPaperWidthClass();
        }
        printViaBodySwapFallback(receiptHtml, {
            branch_id: lastReceiptData ? lastReceiptData.branch_id : null,
            paper_width: currentPaperWidth
        });
    }

    global.ThermalReceipt = {
        buildThermalReceiptHTML,
        openReceiptPreviewModal,
        closeReceiptPreviewModal,
        printThermalReceipt,
        printThermalDirectFallback,
        toggleThermalPaperWidth
    };
    global.openReceiptPreviewModal = openReceiptPreviewModal;
    global.closeReceiptPreviewModal = closeReceiptPreviewModal;
    global.printThermalReceipt = printThermalReceipt;
    global.printThermalDirectFallback = printThermalDirectFallback;
    global.toggleThermalPaperWidth = toggleThermalPaperWidth;
})(window);
