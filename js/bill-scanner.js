/**
 * Smart Distribution Platform - AI Bill Scanner Engine
 * OCR simulation, document visualization, product matching, live tax math & purchase ingestion
 */

(function () {
  let currentExtractedData = null;
  let zoomLevel = 1.0;

  // Preset Invoices for one-click testing
  const PRESET_BILLS = {
    'preset-badshah': {
      supplierId: 'SUP-001',
      supplierName: 'Badshah Foods Pvt Ltd',
      supplierGstin: '09AABCB1234F1Z5',
      invoiceNumber: 'BF-10350',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      paymentStatus: 'pending',
      confidence: 98.6,
      notes: 'Dispatched via Truck UP 78 BT 9012 - Panki Kanpur Plant',
      items: [
        { name: 'Badshah Premium Butter Toast', hsn: '1905', qty: 450, unit: 'Pkt', rate: 28.00, discount: 2.0, gstRate: 5 },
        { name: 'Badshah Milk Rusk Special', hsn: '1905', qty: 300, unit: 'Pkt', rate: 42.00, discount: 2.0, gstRate: 5 },
        { name: 'Badshah Chocolate Cream Roll', hsn: '1905', qty: 400, unit: 'Box', rate: 30.00, discount: 2.5, gstRate: 12 },
        { name: 'Badshah Kaju Pista Royal Cookies', hsn: '1905', qty: 250, unit: 'Pkt', rate: 48.00, discount: 3.0, gstRate: 12 }
      ]
    },
    'preset-kanpur': {
      supplierId: 'SUP-004',
      supplierName: 'Kanpur Bakery Hub',
      supplierGstin: '09KBH9876P1Z1',
      invoiceNumber: 'KBH-9122',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 12 * 86400000).toISOString().split('T')[0],
      paymentStatus: 'pending',
      confidence: 96.8,
      notes: 'Direct factory delivery - Fazalganj Hub',
      items: [
        { name: 'Badshah Vanilla Cream Roll', hsn: '1905', qty: 350, unit: 'Box', rate: 30.00, discount: 2.0, gstRate: 12 },
        { name: 'Badshah Desi Ghee Atta Cookies', hsn: '1905', qty: 200, unit: 'Pkt', rate: 52.00, discount: 2.0, gstRate: 12 },
        { name: 'Badshah Butter Delite Biscuit', hsn: '1905', qty: 500, unit: 'Pkt', rate: 18.00, discount: 2.0, gstRate: 5 }
      ]
    },
    'preset-duplicate': {
      supplierId: 'SUP-001',
      supplierName: 'Badshah Foods Pvt Ltd',
      supplierGstin: '09AABCB1234F1Z5',
      invoiceNumber: 'BF-10245', // Existing invoice in default seed!
      invoiceDate: '2026-10-05',
      dueDate: '2026-10-20',
      paymentStatus: 'pending',
      confidence: 99.1,
      notes: 'Testing duplicate invoice detection system',
      items: [
        { name: 'Badshah Premium Butter Toast', hsn: '1905', qty: 500, unit: 'Pkt', rate: 28.00, discount: 2.0, gstRate: 5 },
        { name: 'Badshah Milk Rusk Special', hsn: '1905', qty: 350, unit: 'Pkt', rate: 42.00, discount: 2.0, gstRate: 5 }
      ]
    },
    'preset-unknown': {
      supplierId: 'SUP-003',
      supplierName: 'Awadh Confectioneries & Snacks',
      supplierGstin: '09ACCS7890M1Z8',
      invoiceNumber: 'ACCS-8109',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 20 * 86400000).toISOString().split('T')[0],
      paymentStatus: 'pending',
      confidence: 89.4,
      notes: 'Trial order of new snack SKUs',
      items: [
        { name: 'Badshah Spicy Aloo Bhujia', hsn: '2106', qty: 250, unit: 'Pkt', rate: 36.00, discount: 2.0, gstRate: 12 },
        { name: 'Awadh Tangy Orange Candies', hsn: '1704', qty: 100, unit: 'Jar', rate: 85.00, discount: 3.0, gstRate: 18 },
        // Uncataloged new item:
        { name: 'Awadh Premium Roasted Salted Almonds 100g', hsn: '2008', qty: 120, unit: 'Pkt', rate: 65.00, discount: 2.0, gstRate: 12 }
      ]
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('bill-scanner');
    initScanner();
  });

  function initScanner() {
    populateSuppliersDropdown();
    updateBillsCount();

    // Setup Drag and Drop
    const dropzone = document.getElementById('scannerDropzone');
    const fileInput = document.getElementById('billFileInput');
    const browseBtn = document.getElementById('btnBrowseFile');

    if (browseBtn && fileInput) {
      browseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        fileInput.click();
      });
    }

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-active');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('drag-active');
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-active');
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          handleUploadedFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          handleUploadedFile(e.target.files[0]);
        }
      });
    }

    // Hook Sample Bill Presets
    document.querySelectorAll('.sample-bill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const presetKey = btn.getAttribute('data-preset');
        if (PRESET_BILLS[presetKey]) {
          startOcrExtraction(PRESET_BILLS[presetKey]);
        }
      });
    });

    // Review Form Actions
    const btnCancelReview = document.getElementById('btnCancelReview');
    if (btnCancelReview) btnCancelReview.addEventListener('click', window.resetBillScannerUI);

    const btnSaveDraft = document.getElementById('btnSaveDraft');
    if (btnSaveDraft) btnSaveDraft.addEventListener('click', handleSaveDraft);

    const btnConfirmPurchase = document.getElementById('btnConfirmPurchase');
    if (btnConfirmPurchase) btnConfirmPurchase.addEventListener('click', handleConfirmPurchase);

    const btnAddReviewRow = document.getElementById('btnAddReviewRow');
    if (btnAddReviewRow) btnAddReviewRow.addEventListener('click', addBlankReviewRow);

    const btnSaveQuickProduct = document.getElementById('btnSaveQuickProduct');
    if (btnSaveQuickProduct) btnSaveQuickProduct.addEventListener('click', handleSaveQuickProduct);

    // Zoom Controls
    document.getElementById('btnZoomIn')?.addEventListener('click', () => {
      zoomLevel = Math.min(zoomLevel + 0.15, 1.6);
      applyZoom();
    });
    document.getElementById('btnZoomOut')?.addEventListener('click', () => {
      zoomLevel = Math.max(zoomLevel - 0.15, 0.7);
      applyZoom();
    });

    // Duplicate Ignore
    document.getElementById('btnIgnoreDuplicate')?.addEventListener('click', () => {
      document.getElementById('duplicateWarningBanner').style.display = 'none';
      window.showToast('Duplicate warning acknowledged. You may proceed.', 'warning');
    });
    document.getElementById('btnCancelDuplicate')?.addEventListener('click', window.resetBillScannerUI);
  }

  function applyZoom() {
    const doc = document.getElementById('billScannedDoc');
    if (doc) {
      doc.style.transform = `scale(${zoomLevel})`;
      doc.style.transformOrigin = 'top center';
    }
  }

  function populateSuppliersDropdown() {
    const select = document.getElementById('reviewSupplierSelect');
    if (!select) return;
    const suppliers = window.dataStore.getSuppliers();
    select.innerHTML = '<option value="">-- Select Supplier --</option>' + 
      suppliers.map(s => `<option value="${s.id}">${s.name} (${s.city})</option>`).join('');

    select.addEventListener('change', (e) => {
      const selected = suppliers.find(s => s.id === e.target.value);
      if (selected) {
        document.getElementById('reviewSupplierGstin').value = selected.gstin || '';
        checkDuplicateWarning();
      }
    });
  }

  function updateBillsCount() {
    const el = document.getElementById('billsScannedCount');
    if (el) {
      const count = window.dataStore.getPurchases().length;
      el.textContent = `${count} Invoices`;
    }
  }

  // File Upload Handler (Simulates OCR for arbitrary custom user images/PDFs)
  function handleUploadedFile(file) {
    if (!file) return;

    window.showToast(`Uploaded ${file.name}. Starting OCR demonstration...`, 'info');

    // Create a synthesized invoice based on the file name or default template
    const synthesizedData = {
      supplierId: 'SUP-001',
      supplierName: 'Badshah Foods Pvt Ltd',
      supplierGstin: '09AABCB1234F1Z5',
      invoiceNumber: 'BF-' + Math.floor(10000 + Math.random() * 90000),
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      paymentStatus: 'pending',
      confidence: 97.4,
      fileName: file.name,
      notes: `Scanned from user upload: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
      items: [
        { name: 'Badshah Premium Butter Toast', hsn: '1905', qty: 300, unit: 'Pkt', rate: 28.00, discount: 2.0, gstRate: 5 },
        { name: 'Badshah Chocolate Cream Roll', hsn: '1905', qty: 250, unit: 'Box', rate: 30.00, discount: 2.0, gstRate: 12 },
        { name: 'Badshah Spicy Aloo Bhujia', hsn: '2106', qty: 400, unit: 'Pkt', rate: 36.00, discount: 2.0, gstRate: 12 }
      ]
    };

    startOcrExtraction(synthesizedData);
  }

  // Animated OCR Pipeline Execution
  function startOcrExtraction(billData) {
    currentExtractedData = JSON.parse(JSON.stringify(billData));

    // Hide upload zone, show progress card
    document.getElementById('scannerUploadCard').style.display = 'none';
    const progressCard = document.getElementById('ocrProcessingCard');
    progressCard.classList.add('active');

    // Reset steps
    for (let i = 1; i <= 5; i++) {
      const step = document.getElementById(`step${i}`);
      step.className = 'ocr-step-item';
    }

    const steps = [
      { id: 'step1', delay: 400 },
      { id: 'step2', delay: 750 },
      { id: 'step3', delay: 1100 },
      { id: 'step4', delay: 1500 },
      { id: 'step5', delay: 1900 }
    ];

    steps.forEach((s, idx) => {
      setTimeout(() => {
        const el = document.getElementById(s.id);
        if (el) el.classList.add('done');
      }, s.delay);
    });

    // Complete pipeline and show Review interface
    setTimeout(() => {
      progressCard.classList.remove('active');
      renderBillReviewScreen(currentExtractedData);
      window.showToast('Simulated extraction complete — verify and replace demo values.', 'success');
    }, 2200);
  }

  // Render Review Screen & Scanned Document Canvas
  function renderBillReviewScreen(data) {
    const container = document.getElementById('billReviewContainer');
    container.classList.add('active');

    // 1. Render Left Visual Scanned Bill Preview
    renderVisualScannedDocument(data);

    // 2. Populate Header Metadata
    const supplierSelect = document.getElementById('reviewSupplierSelect');
    supplierSelect.value = data.supplierId || '';

    document.getElementById('reviewInvoiceNumber').value = data.invoiceNumber || '';
    document.getElementById('reviewInvoiceDate').value = data.invoiceDate || '';
    document.getElementById('reviewDueDate').value = data.dueDate || '';
    document.getElementById('reviewSupplierGstin').value = data.supplierGstin || '';
    document.getElementById('reviewPaymentStatus').value = data.paymentStatus || 'pending';
    document.getElementById('reviewNotes').value = data.notes || '';

    // Confidence indicator
    const confBar = document.getElementById('confidenceBar');
    const confText = document.getElementById('confidenceText');
    if (data.confidence < 90) {
      confBar.classList.add('low-confidence');
      confText.innerHTML = `⚠️ Low Confidence Warning (${data.confidence}%). Please carefully verify quantities, rates, and tax.`;
    } else {
      confBar.classList.remove('low-confidence');
      confText.innerHTML = `✓ High Confidence OCR Extraction (${data.confidence}%)`;
    }

    // 3. Render Product Line Items Table
    renderReviewTableRows(data.items);

    // 4. Duplicate Check
    checkDuplicateWarning();

    // 5. Recalculate Totals
    recalculateReviewTotals();

    // Scroll to review container smoothly
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Render Visual Scanned Invoice Simulation
  function renderVisualScannedDocument(data) {
    const doc = document.getElementById('billScannedDoc');
    if (!doc) return;

    let itemsHtml = (data.items || []).map((item, idx) => {
      const lineTotal = (item.qty * item.rate * (1 - (item.discount || 0) / 100)).toFixed(2);
      return `
        <tr>
          <td>${idx + 1}</td>
          <td>${item.name}</td>
          <td>${item.hsn}</td>
          <td style="text-align:right;">${item.qty} ${item.unit}</td>
          <td style="text-align:right;">₹${Number(item.rate).toFixed(2)}</td>
          <td style="text-align:right;">${item.discount || 0}%</td>
          <td style="text-align:right;">₹${lineTotal}</td>
        </tr>
      `;
    }).join('');

    doc.innerHTML = `
      <div style="text-align: center; border-bottom: 2px solid #000; padding-bottom: 8px; margin-bottom: 10px;">
        <h2 style="margin: 0; font-size: 16px; font-weight: 800;">${data.supplierName.toUpperCase()}</h2>
        <div style="font-size: 10px;">Panki Industrial Area, Phase-I, Kanpur - 208022 (U.P.)</div>
        <div style="font-size: 10px; font-weight: bold;">GSTIN: ${data.supplierGstin} | STATE: UTTAR PRADESH (09)</div>
        <div style="margin-top: 4px; font-weight: bold; font-size: 11px; background: #eee; padding: 2px;">TAX INVOICE / CASH BILL</div>
      </div>

      <div style="display: flex; justify-content: space-between; font-size: 10px; margin-bottom: 10px; border-bottom: 1px dashed #666; padding-bottom: 6px;">
        <div>
          <div><strong>Billed To:</strong> Maa Sharda Traders</div>
          <div>Plot 14-16, Transport Nagar, Orai - 285001</div>
          <div>GSTIN: 09AAECM4567P1ZA</div>
        </div>
        <div style="text-align: right;">
          <div><strong>Invoice No:</strong> ${data.invoiceNumber}</div>
          <div><strong>Date:</strong> ${data.invoiceDate}</div>
          <div><strong>Due Date:</strong> ${data.dueDate}</div>
        </div>
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 9.5px; margin-bottom: 12px;">
        <thead>
          <tr style="border-bottom: 1px solid #000; border-top: 1px solid #000;">
            <th style="text-align:left; padding: 4px 2px;">#</th>
            <th style="text-align:left; padding: 4px 2px;">Item Description</th>
            <th style="text-align:left; padding: 4px 2px;">HSN</th>
            <th style="text-align:right; padding: 4px 2px;">Qty</th>
            <th style="text-align:right; padding: 4px 2px;">Rate</th>
            <th style="text-align:right; padding: 4px 2px;">Disc</th>
            <th style="text-align:right; padding: 4px 2px;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div style="border-top: 1px dashed #444; padding-top: 6px; font-size: 10px; display: flex; justify-content: space-between;">
        <div>
          <div><em>E. & O.E. Subject to Kanpur Jurisdiction</em></div>
          <div style="margin-top: 18px; border-top: 1px solid #999; width: 140px; text-align: center;">Authorised Signatory</div>
        </div>
        <div style="text-align: right; line-height: 1.5;">
          <div>[Scanned Document Watermark]</div>
          <div style="font-weight: bold; font-size: 11px; margin-top: 8px;">DIGITIZED VIA FMCG-AI</div>
        </div>
      </div>
    `;
  }

  // Render Product Rows in the Review Table
  function renderReviewTableRows(items) {
    const tbody = document.getElementById('reviewItemsBody');
    tbody.innerHTML = '';

    const allProducts = window.dataStore.getProducts();

    items.forEach((item, index) => {
      // Find matching catalog product
      const matched = allProducts.find(p => 
        p.name.toLowerCase().trim() === item.name.toLowerCase().trim() ||
        (item.productId && p.id === item.productId)
      );

      const row = document.createElement('tr');
      row.className = 'review-item-row';
      row.setAttribute('data-index', index);

      let matchingHtml = '';
      if (matched) {
        matchingHtml = `
          <div class="matching-status matched">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            <span>Matched: ${matched.id} (${matched.brand} • Stock: ${matched.openingStock + matched.purchased - matched.sold - matched.damaged})</span>
          </div>
        `;
      } else {
        matchingHtml = `
          <div class="matching-status unmatched">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/></svg>
            <span>Product not in Catalog</span>
            <button type="button" class="btn-quick-add-catalog" onclick="window.openQuickAddModal('${item.name.replace(/'/g, "\\'")}', ${item.rate}, ${index})">+ Quick Add</button>
          </div>
        `;
      }

      row.innerHTML = `
        <td>
          <input type="text" class="review-input item-name" value="${item.name}">
          <input type="hidden" class="item-product-id" value="${matched ? matched.id : ''}">
          ${matchingHtml}
        </td>
        <td><input type="text" class="review-input item-hsn" value="${item.hsn || '1905'}"></td>
        <td><input type="number" class="review-input item-qty" value="${item.qty}" min="1"></td>
        <td>
          <select class="review-input item-unit">
            <option value="Pkt" ${item.unit === 'Pkt' ? 'selected' : ''}>Pkt</option>
            <option value="Box" ${item.unit === 'Box' ? 'selected' : ''}>Box</option>
            <option value="Pcs" ${item.unit === 'Pcs' ? 'selected' : ''}>Pcs</option>
            <option value="Jar" ${item.unit === 'Jar' ? 'selected' : ''}>Jar</option>
          </select>
        </td>
        <td><input type="number" step="0.01" class="review-input item-rate" value="${item.rate}"></td>
        <td><input type="number" step="0.1" class="review-input item-discount" value="${item.discount || 0}"></td>
        <td>
          <select class="review-input item-gst">
            <option value="5" ${Number(item.gstRate) === 5 ? 'selected' : ''}>5%</option>
            <option value="12" ${Number(item.gstRate) === 12 ? 'selected' : ''}>12%</option>
            <option value="18" ${Number(item.gstRate) === 18 ? 'selected' : ''}>18%</option>
            <option value="0" ${Number(item.gstRate) === 0 ? 'selected' : ''}>0%</option>
          </select>
        </td>
        <td style="text-align: right; font-weight: 700; color: var(--text-main);" class="item-total-display">₹0.00</td>
        <td>
          <button type="button" class="btn-icon-action btn-delete" title="Delete Row" onclick="window.deleteReviewRow(${index})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
          </button>
        </td>
      `;

      tbody.appendChild(row);
    });

    // Attach real-time calculation listeners to all inputs in the table
    tbody.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', recalculateReviewTotals);
      el.addEventListener('change', recalculateReviewTotals);
    });

    // Also update when changing invoice number
    document.getElementById('reviewInvoiceNumber')?.addEventListener('input', checkDuplicateWarning);
  }

  // Recalculates Subtotal, Taxes, and Line Totals dynamically
  function recalculateReviewTotals() {
    const rows = document.querySelectorAll('.review-item-row');
    let subtotal = 0;
    let totalDiscount = 0;
    let totalCgst = 0;
    let totalSgst = 0;

    rows.forEach(row => {
      const qty = Number(row.querySelector('.item-qty').value) || 0;
      const rate = Number(row.querySelector('.item-rate').value) || 0;
      const discPercent = Number(row.querySelector('.item-discount').value) || 0;
      const gstPercent = Number(row.querySelector('.item-gst').value) || 0;

      const baseAmount = qty * rate;
      const discAmount = baseAmount * (discPercent / 100);
      const taxableAmount = Math.max(0, baseAmount - discAmount);

      const cgstAmount = taxableAmount * ((gstPercent / 2) / 100);
      const sgstAmount = taxableAmount * ((gstPercent / 2) / 100);
      const lineTotal = taxableAmount + cgstAmount + sgstAmount;

      row.querySelector('.item-total-display').textContent = '₹' + lineTotal.toFixed(2);

      subtotal += baseAmount;
      totalDiscount += discAmount;
      totalCgst += cgstAmount;
      totalSgst += sgstAmount;
    });

    const grandTotal = Math.round(subtotal - totalDiscount + totalCgst + totalSgst);

    document.getElementById('reviewSubtotalText').textContent = '₹' + subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 });
    document.getElementById('reviewDiscountText').textContent = '-₹' + totalDiscount.toLocaleString('en-IN', { minimumFractionDigits: 2 });
    document.getElementById('reviewCgstText').textContent = '₹' + totalCgst.toLocaleString('en-IN', { minimumFractionDigits: 2 });
    document.getElementById('reviewSgstText').textContent = '₹' + totalSgst.toLocaleString('en-IN', { minimumFractionDigits: 2 });
    document.getElementById('reviewGrandTotalText').textContent = '₹' + grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 });
  }

  // Duplicate Check against existing Purchases in localStorage
  function checkDuplicateWarning() {
    const supplierId = document.getElementById('reviewSupplierSelect').value;
    const invNo = document.getElementById('reviewInvoiceNumber').value;
    const banner = document.getElementById('duplicateWarningBanner');
    const bannerText = document.getElementById('duplicateWarningText');

    if (!invNo) {
      banner.style.display = 'none';
      return;
    }

    const existing = window.dataStore.checkDuplicateInvoice(supplierId, invNo);
    if (existing) {
      bannerText.textContent = `Invoice ${existing.invoiceNumber} from ${existing.supplierName} already exists in the system recorded on ${existing.invoiceDate} (Amount: ₹${existing.grandTotal.toLocaleString('en-IN')}).`;
      banner.style.display = 'flex';
    } else {
      banner.style.display = 'none';
    }
  }

  // Add Blank Item Row
  function addBlankReviewRow() {
    const tbody = document.getElementById('reviewItemsBody');
    const newIdx = tbody.querySelectorAll('.review-item-row').length;

    const dummyItem = {
      name: 'Badshah Butter Delite Biscuit',
      hsn: '1905',
      qty: 100,
      unit: 'Pkt',
      rate: 18.00,
      discount: 2.0,
      gstRate: 5
    };

    const row = document.createElement('tr');
    row.className = 'review-item-row';
    row.setAttribute('data-index', newIdx);

    const allProducts = window.dataStore.getProducts();
    const matched = allProducts.find(p => p.name === dummyItem.name);

    row.innerHTML = `
      <td>
        <input type="text" class="review-input item-name" value="${dummyItem.name}">
        <input type="hidden" class="item-product-id" value="${matched ? matched.id : ''}">
        <div class="matching-status matched">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          <span>Matched: ${matched ? matched.id : 'PRD-0010'}</span>
        </div>
      </td>
      <td><input type="text" class="review-input item-hsn" value="1905"></td>
      <td><input type="number" class="review-input item-qty" value="100" min="1"></td>
      <td>
        <select class="review-input item-unit">
          <option value="Pkt" selected>Pkt</option>
          <option value="Box">Box</option>
          <option value="Pcs">Pcs</option>
        </select>
      </td>
      <td><input type="number" step="0.01" class="review-input item-rate" value="18.00"></td>
      <td><input type="number" step="0.1" class="review-input item-discount" value="2.0"></td>
      <td>
        <select class="review-input item-gst">
          <option value="5" selected>5%</option>
          <option value="12">12%</option>
          <option value="18">18%</option>
        </select>
      </td>
      <td style="text-align: right; font-weight: 700; color: var(--text-main);" class="item-total-display">₹1,852.20</td>
      <td>
        <button type="button" class="btn-icon-action btn-delete" onclick="window.deleteReviewRow(${newIdx})">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
        </button>
      </td>
    `;

    tbody.appendChild(row);
    row.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', recalculateReviewTotals);
      el.addEventListener('change', recalculateReviewTotals);
    });

    recalculateReviewTotals();
  }

  // Delete Item Row
  window.deleteReviewRow = function (index) {
    const rows = document.querySelectorAll('.review-item-row');
    if (rows.length <= 1) {
      window.showToast('Purchase invoice must contain at least 1 item.', 'warning');
      return;
    }
    const target = Array.from(rows).find(r => r.getAttribute('data-index') == index);
    if (target) {
      target.remove();
      recalculateReviewTotals();
      window.showToast('Line item removed from review table.', 'info');
    }
  };

  // Open Quick Add Product Modal
  window.openQuickAddModal = function (productName, costPrice, rowIndex) {
    document.getElementById('modalTargetRowIndex').value = rowIndex;
    document.getElementById('modalProductName').value = productName;
    document.getElementById('modalProductCost').value = costPrice || 30;
    // Suggest 25% markup for selling price
    const cost = Number(costPrice) || 30;
    document.getElementById('modalProductSelling').value = Math.round(cost * 1.25);
    window.openModal('quickAddProductModal');
  };

  // Save Quick Product from Modal
  function handleSaveQuickProduct() {
    const name = document.getElementById('modalProductName').value.trim();
    const category = document.getElementById('modalProductCategory').value;
    const brand = document.getElementById('modalProductBrand').value.trim();
    const pack = document.getElementById('modalProductPack').value.trim();
    const unit = document.getElementById('modalProductUnit').value;
    const gstRate = Number(document.getElementById('modalProductGst').value) || 5;
    const cost = Number(document.getElementById('modalProductCost').value) || 0;
    const selling = Number(document.getElementById('modalProductSelling').value) || 0;
    const rowIndex = document.getElementById('modalTargetRowIndex').value;

    if (!name || cost <= 0 || selling <= 0) {
      window.showToast('Please provide valid product name, cost and selling prices.', 'danger');
      return;
    }

    const newProduct = window.dataStore.addProduct({
      name: name,
      category: category,
      brand: brand || 'Badshah',
      packSize: pack || '150g',
      unit: unit,
      gstRate: gstRate,
      purchasePrice: cost,
      sellingPrice: selling,
      openingStock: 0,
      purchased: 0,
      sold: 0,
      damaged: 0,
      reorderLevel: 50
    });

    window.closeModal('quickAddProductModal');
    window.showToast(`Product "${newProduct.name}" created and linked (ID: ${newProduct.id})!`, 'success');

    // Update the review row to show matched state
    const rows = document.querySelectorAll('.review-item-row');
    const targetRow = Array.from(rows).find(r => r.getAttribute('data-index') == rowIndex);
    if (targetRow) {
      targetRow.querySelector('.item-name').value = newProduct.name;
      targetRow.querySelector('.item-product-id').value = newProduct.id;
      const statusDiv = targetRow.querySelector('.matching-status');
      if (statusDiv) {
        statusDiv.className = 'matching-status matched';
        statusDiv.innerHTML = `
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          <span>Matched: ${newProduct.id} (Newly Added Catalog Item)</span>
        `;
      }
    }
  }

  // Save As Draft
  function handleSaveDraft() {
    const invNo = document.getElementById('reviewInvoiceNumber').value.trim();
    if (!invNo) {
      window.showToast('Please enter an invoice number to save draft.', 'warning');
      return;
    }
    window.showToast(`Invoice ${invNo} saved as draft in local cache.`, 'info');
  }

  // Confirm Purchase & Update Stock
  function handleConfirmPurchase() {
    const supplierSelect = document.getElementById('reviewSupplierSelect');
    const supplierId = supplierSelect.value;
    const supplierName = supplierSelect.options[supplierSelect.selectedIndex]?.text || '';
    const invoiceNumber = document.getElementById('reviewInvoiceNumber').value.trim();
    const invoiceDate = document.getElementById('reviewInvoiceDate').value;
    const dueDate = document.getElementById('reviewDueDate').value;
    const paymentStatus = document.getElementById('reviewPaymentStatus').value;
    const notes = document.getElementById('reviewNotes').value;

    if (!supplierId || !invoiceNumber || !invoiceDate) {
      window.showToast('Please fill in Supplier, Invoice Number, and Date.', 'danger');
      return;
    }

    // Check Duplicate
    const existing = window.dataStore.checkDuplicateInvoice(supplierId, invoiceNumber);
    if (existing && document.getElementById('duplicateWarningBanner').style.display !== 'none') {
      window.showToast(`Cannot save: Invoice ${invoiceNumber} already exists. Click "Continue Anyway" to override.`, 'danger');
      return;
    }

    // Gather line items
    const rows = document.querySelectorAll('.review-item-row');
    if (rows.length === 0) {
      window.showToast('Cannot save an invoice without items.', 'danger');
      return;
    }

    const items = [];
    let subtotal = 0;
    let totalDiscount = 0;
    let totalCgst = 0;
    let totalSgst = 0;

    rows.forEach(row => {
      const name = row.querySelector('.item-name').value.trim();
      let productId = row.querySelector('.item-product-id').value;
      const hsn = row.querySelector('.item-hsn').value.trim();
      const qty = Number(row.querySelector('.item-qty').value) || 0;
      const unit = row.querySelector('.item-unit').value;
      const rate = Number(row.querySelector('.item-rate').value) || 0;
      const disc = Number(row.querySelector('.item-discount').value) || 0;
      const gst = Number(row.querySelector('.item-gst').value) || 0;

      // If productId is missing, try looking up by name or create on-the-fly
      if (!productId) {
        const found = window.dataStore.getProductByNameOrSku(name);
        if (found) {
          productId = found.id;
        } else {
          const created = window.dataStore.addProduct({
            name: name,
            category: 'Bakery',
            purchasePrice: rate,
            sellingPrice: Math.round(rate * 1.25),
            unit: unit,
            gstRate: gst
          });
          productId = created.id;
        }
      }

      const baseAmount = qty * rate;
      const discAmount = baseAmount * (disc / 100);
      const taxableAmount = baseAmount - discAmount;
      const cgst = taxableAmount * ((gst / 2) / 100);
      const sgst = taxableAmount * ((gst / 2) / 100);
      const lineTotal = taxableAmount + cgst + sgst;

      subtotal += baseAmount;
      totalDiscount += discAmount;
      totalCgst += cgst;
      totalSgst += sgst;

      items.push({
        productId: productId,
        name: name,
        sku: productId,
        hsn: hsn,
        qty: qty,
        unit: unit,
        rate: rate,
        discount: disc,
        gstRate: gst,
        total: Math.round(lineTotal * 100) / 100
      });
    });

    const grandTotal = Math.round(subtotal - totalDiscount + totalCgst + totalSgst);
    const paidAmount = paymentStatus === 'paid' ? grandTotal : (paymentStatus === 'partial' ? Math.round(grandTotal / 2) : 0);

    // Save into centralized data store
    const newPurchase = window.dataStore.addPurchase({
      invoiceNumber: invoiceNumber,
      supplierId: supplierId,
      supplierName: supplierName.split('(')[0].trim(),
      invoiceDate: invoiceDate,
      dueDate: dueDate,
      subtotal: subtotal,
      discount: totalDiscount,
      cgst: totalCgst,
      sgst: totalSgst,
      grandTotal: grandTotal,
      paidAmount: paidAmount,
      paymentMethod: paidAmount > 0 ? 'Bank Transfer' : 'Credit',
      notes: notes,
      items: items
    });

    // Populate Success Modal
    document.getElementById('successInvoiceNo').textContent = newPurchase.invoiceNumber;
    document.getElementById('successSupplierName').textContent = newPurchase.supplierName;
    document.getElementById('successAmount').textContent = '₹' + newPurchase.grandTotal.toLocaleString('en-IN');
    window.openModal('purchaseSuccessModal');

    updateBillsCount();
  }

  // Reset UI back to Upload Screen
  window.resetBillScannerUI = function () {
    window.closeModal('purchaseSuccessModal');
    document.getElementById('billReviewContainer').classList.remove('active');
    document.getElementById('ocrProcessingCard').classList.remove('active');
    document.getElementById('scannerUploadCard').style.display = 'block';
    const fileInput = document.getElementById('billFileInput');
    if (fileInput) fileInput.value = '';
    currentExtractedData = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
})();
