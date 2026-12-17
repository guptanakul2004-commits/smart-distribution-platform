/**
 * Smart Distribution Platform - Sales & Billing Controller
 * Retailer billing, stock deduction, live tax calculation, credit ledger update, CSV export
 */

(function () {
  let sortField = 'date';
  let sortAsc = false;
  let currentPage = 1;
  const itemsPerPage = 10;

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('sales');
    initSales();
  });

  function initSales() {
    renderStats();
    renderSalesTable();
    setupFilters();
    setupNewSaleModal();

    // Check query params
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'new') {
      setTimeout(() => openNewSaleModal(), 150);
    }
    const inv = urlParams.get('inv');
    if (inv) {
      setTimeout(() => window.viewSaleInvoice(inv), 200);
    }
  }

  function renderStats() {
    const sales = window.dataStore.getSales();
    let total = 0;
    let collected = 0;

    sales.forEach(s => {
      total += Number(s.grandTotal) || 0;
      collected += Number(s.paidAmount) || 0;
    });

    const outstanding = Math.max(0, total - collected);

    document.getElementById('statSalesTotal').textContent = window.formatINR(total);
    document.getElementById('statSalesCollected').textContent = window.formatINR(collected);
    document.getElementById('statSalesOutstanding').textContent = window.formatINR(outstanding);
  }

  function setupFilters() {
    document.getElementById('searchSales')?.addEventListener('input', () => {
      currentPage = 1;
      renderSalesTable();
    });

    document.getElementById('filterArea')?.addEventListener('change', () => {
      currentPage = 1;
      renderSalesTable();
    });

    document.getElementById('filterSalesStatus')?.addEventListener('change', () => {
      currentPage = 1;
      renderSalesTable();
    });

    document.getElementById('btnExportSalesCSV')?.addEventListener('click', exportCSV);

    document.querySelectorAll('#salesTable th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (sortField === field) sortAsc = !sortAsc;
        else { sortField = field; sortAsc = true; }
        renderSalesTable();
      });
    });
  }

  function renderSalesTable() {
    const tbody = document.getElementById('salesTableBody');
    if (!tbody) return;

    let sales = window.dataStore.getSales();

    // Search filter
    const search = document.getElementById('searchSales')?.value.trim().toLowerCase();
    if (search) {
      sales = sales.filter(s => 
        s.invoiceNumber.toLowerCase().includes(search) ||
        s.retailerName.toLowerCase().includes(search) ||
        (s.area && s.area.toLowerCase().includes(search))
      );
    }

    // Area filter
    const area = document.getElementById('filterArea')?.value;
    if (area) {
      sales = sales.filter(s => s.area === area);
    }

    // Status filter
    const status = document.getElementById('filterSalesStatus')?.value;
    if (status) {
      sales = sales.filter(s => s.status === status);
    }

    // Sort
    sales.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'invoice') { valA = a.invoiceNumber; valB = b.invoiceNumber; }
      if (sortField === 'retailer') { valA = a.retailerName; valB = b.retailerName; }
      if (sortField === 'amount') { valA = a.grandTotal; valB = b.grandTotal; }
      if (sortField === 'date') { valA = new Date(a.date); valB = new Date(b.date); }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    const totalCount = sales.length;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = sales.slice(startIndex, startIndex + itemsPerPage);

    if (paginated.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="empty-state">
              <div class="empty-state-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
              </div>
              <div class="empty-state-title">No Sales Invoices Found</div>
              <div class="empty-state-desc">Create your first sale to bill a retailer and dispatch stock.</div>
              <button class="btn btn-primary btn-sm" onclick="window.openNewSaleModal()">+ Create New Sale</button>
            </div>
          </td>
        </tr>
      `;
      document.getElementById('salesCountDisplay').textContent = 'Showing 0 invoices';
      document.getElementById('salesPagination').innerHTML = '';
      return;
    }

    tbody.innerHTML = paginated.map(s => {
      let statusBadge = 'badge-warning';
      if (s.status === 'paid') statusBadge = 'badge-success';
      else if (s.status === 'partial') statusBadge = 'badge-info';

      return `
        <tr>
          <td><strong style="color:var(--primary);">${s.invoiceNumber}</strong></td>
          <td>
            <div class="retailer-cell">
              <span class="retailer-cell-shop">${s.retailerName}</span>
              <span class="retailer-cell-owner">${s.items ? s.items.length : 0} items</span>
            </div>
          </td>
          <td>${s.area || '-'}</td>
          <td>${s.date}</td>
          <td class="text-right"><strong>${window.formatINR(s.grandTotal)}</strong></td>
          <td class="text-right" style="color:var(--success);">${window.formatINR(s.paidAmount)}</td>
          <td class="text-right" style="color:var(--danger);">${window.formatINR(s.balance)}</td>
          <td><span class="badge badge-neutral">${s.paymentMethod || 'Credit'}</span></td>
          <td><span class="badge ${statusBadge}">${s.status.toUpperCase()}</span></td>
          <td class="text-right">
            <div class="table-actions">
              <button class="btn-icon-action btn-view" title="View & Print Invoice" onclick="window.viewSaleInvoice('${s.invoiceNumber}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="btn-icon-action btn-delete" title="Cancel & Rollback Stock" onclick="window.confirmDeleteSale('${s.id}', '${s.invoiceNumber}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('salesCountDisplay').textContent = `Showing ${startIndex + 1} to ${Math.min(startIndex + itemsPerPage, totalCount)} of ${totalCount} invoices`;
    renderPagination(totalCount);
  }

  function renderPagination(totalCount) {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    const container = document.getElementById('salesPagination');
    if (!container || totalPages <= 1) {
      if (container) container.innerHTML = '';
      return;
    }

    let html = `
      <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="window.setSalesPage(${currentPage - 1})">Prev</button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="window.setSalesPage(${i})">${i}</button>
      `;
    }

    html += `
      <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''} onclick="window.setSalesPage(${currentPage + 1})">Next</button>
    `;

    container.innerHTML = html;
  }

  window.setSalesPage = function (page) {
    currentPage = page;
    renderSalesTable();
  };

  // ==========================================
  // CREATE NEW SALE MODAL WORKFLOW
  // ==========================================
  function setupNewSaleModal() {
    document.getElementById('btnOpenNewSaleModal')?.addEventListener('click', openNewSaleModal);
    document.getElementById('btnAddSaleItemRow')?.addEventListener('click', () => addSaleItemRow());
    document.getElementById('btnSubmitSale')?.addEventListener('click', handleSubmitNewSale);

    const retailerSelect = document.getElementById('saleRetailerSelect');
    retailerSelect?.addEventListener('change', (e) => {
      const retId = e.target.value;
      const retailer = window.dataStore.getRetailerById(retId);
      const banner = document.getElementById('retailerInfoBanner');
      if (retailer) {
        document.getElementById('bannerShopName').textContent = retailer.shopName;
        document.getElementById('bannerArea').textContent = retailer.area;
        document.getElementById('bannerPhone').textContent = retailer.phone;
        document.getElementById('bannerOutstanding').textContent = window.formatINR(retailer.outstanding);
        document.getElementById('bannerCreditLimit').textContent = window.formatINR(retailer.creditLimit);
        banner.style.display = 'flex';
      } else {
        banner.style.display = 'none';
      }
    });

    document.getElementById('salePaymentMode')?.addEventListener('change', (e) => {
      const mode = e.target.value;
      const grandTotal = getCalculatedSaleTotals().grandTotal;
      const paidInput = document.getElementById('salePaidAmount');
      if (mode === 'Cash' || mode === 'UPI' || mode === 'Bank Transfer') {
        paidInput.value = grandTotal;
      } else if (mode === 'Credit') {
        paidInput.value = 0;
      }
      recalculateSaleTotals();
    });

    document.getElementById('salePaidAmount')?.addEventListener('input', recalculateSaleTotals);
  }

  window.openNewSaleModal = function () {
    const retailers = window.dataStore.getRetailers();
    const retSelect = document.getElementById('saleRetailerSelect');
    retSelect.innerHTML = '<option value="">-- Choose Retailer / Shop --</option>' +
      retailers.map(r => `<option value="${r.id}">${r.shopName} (${r.area}) - Due: ₹${r.outstanding}</option>`).join('');

    const sales = window.dataStore.getSales();
    const prefix = (window.dataStore.getSettings().invoicePrefix || 'MST-') + new Date().getFullYear() + '-';
    document.getElementById('saleInvoiceNo').value = prefix + String(sales.length + 1).padStart(3, '0');
    document.getElementById('saleInvoiceDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('retailerInfoBanner').style.display = 'none';

    // Clear items table and add initial row
    document.getElementById('saleItemsBody').innerHTML = '';
    addSaleItemRow();
    recalculateSaleTotals();

    window.openModal('newSaleModal');
  };

  function addSaleItemRow() {
    const tbody = document.getElementById('saleItemsBody');
    const rowIdx = tbody.querySelectorAll('.sale-item-row').length;
    const inventory = window.dataStore.getInventory();

    const row = document.createElement('tr');
    row.className = 'sale-item-row';
    row.setAttribute('data-index', rowIdx);

    let productOptions = '<option value="">-- Choose Product --</option>';
    inventory.forEach(p => {
      const stockBadge = p.currentStock > 0 ? `Stock: ${p.currentStock} ${p.unit}` : 'OUT OF STOCK';
      productOptions += `<option value="${p.id}" data-price="${p.sellingPrice}" data-gst="${p.gstRate}" data-unit="${p.unit}" data-stock="${p.currentStock}">
        ${p.name} - ₹${p.sellingPrice} (${stockBadge})
      </option>`;
    });

    row.innerHTML = `
      <td>
        <select class="review-input sale-product-select" required>
          ${productOptions}
        </select>
        <div class="sale-stock-warning" style="font-size:10.5px; color:var(--text-muted); margin-top:2px;"></div>
      </td>
      <td><input type="number" class="review-input sale-qty" value="10" min="1" required></td>
      <td><span class="sale-unit-label" style="font-weight:600; font-size:12px;">Pkt</span></td>
      <td><input type="number" step="0.01" class="review-input sale-price" value="0.00" required></td>
      <td><input type="number" step="0.5" class="review-input sale-discount" value="0" min="0" max="100"></td>
      <td>
        <select class="review-input sale-gst">
          <option value="5">5%</option>
          <option value="12">12%</option>
          <option value="18">18%</option>
          <option value="0">0%</option>
        </select>
      </td>
      <td style="text-align: right; font-weight:700; color:var(--text-main);" class="sale-line-total">₹0.00</td>
      <td>
        <button type="button" class="btn-icon-action btn-delete" onclick="this.closest('tr').remove(); window.recalculateSaleTotals();">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
        </button>
      </td>
    `;

    tbody.appendChild(row);

    const prodSelect = row.querySelector('.sale-product-select');
    prodSelect.addEventListener('change', () => {
      const opt = prodSelect.options[prodSelect.selectedIndex];
      if (opt && opt.value) {
        row.querySelector('.sale-price').value = opt.getAttribute('data-price') || 0;
        row.querySelector('.sale-unit-label').textContent = opt.getAttribute('data-unit') || 'Pkt';
        row.querySelector('.sale-gst').value = opt.getAttribute('data-gst') || 5;

        const stock = Number(opt.getAttribute('data-stock')) || 0;
        const warnDiv = row.querySelector('.sale-stock-warning');
        if (stock <= 0) {
          warnDiv.innerHTML = '<span style="color:var(--danger); font-weight:bold;">⚠️ Out of stock!</span>';
        } else if (stock < 20) {
          warnDiv.innerHTML = `<span style="color:var(--warning-hover);">Only ${stock} in godown</span>`;
        } else {
          warnDiv.innerHTML = `<span style="color:var(--success);">Available: ${stock}</span>`;
        }
      }
      recalculateSaleTotals();
    });

    row.querySelectorAll('input, select').forEach(el => {
      el.addEventListener('input', recalculateSaleTotals);
      el.addEventListener('change', recalculateSaleTotals);
    });
  }

  function getCalculatedSaleTotals() {
    const rows = document.querySelectorAll('.sale-item-row');
    let subtotal = 0;
    let totalDiscount = 0;
    let totalCgst = 0;
    let totalSgst = 0;

    rows.forEach(row => {
      const qty = Number(row.querySelector('.sale-qty')?.value) || 0;
      const price = Number(row.querySelector('.sale-price')?.value) || 0;
      const disc = Number(row.querySelector('.sale-discount')?.value) || 0;
      const gst = Number(row.querySelector('.sale-gst')?.value) || 0;

      const base = qty * price;
      const discAmt = base * (disc / 100);
      const taxable = base - discAmt;
      const cgst = taxable * ((gst / 2) / 100);
      const sgst = taxable * ((gst / 2) / 100);
      const lineTotal = taxable + cgst + sgst;

      const totalSpan = row.querySelector('.sale-line-total');
      if (totalSpan) totalSpan.textContent = '₹' + lineTotal.toFixed(2);

      subtotal += base;
      totalDiscount += discAmt;
      totalCgst += cgst;
      totalSgst += sgst;
    });

    const grandTotal = Math.round(subtotal - totalDiscount + totalCgst + totalSgst);
    const paidAmount = Number(document.getElementById('salePaidAmount')?.value) || 0;
    const balance = Math.max(0, grandTotal - paidAmount);

    return { subtotal, totalDiscount, totalCgst, totalSgst, grandTotal, paidAmount, balance };
  }

  window.recalculateSaleTotals = function () {
    const calc = getCalculatedSaleTotals();

    document.getElementById('saleSubtotalDisplay').textContent = window.formatINR(calc.subtotal);
    document.getElementById('saleDiscountDisplay').textContent = '-' + window.formatINR(calc.totalDiscount);
    document.getElementById('saleCgstDisplay').textContent = window.formatINR(calc.totalCgst);
    document.getElementById('saleSgstDisplay').textContent = window.formatINR(calc.totalSgst);
    document.getElementById('saleGrandTotalDisplay').textContent = window.formatINR(calc.grandTotal);
    document.getElementById('saleBalanceDisplay').textContent = window.formatINR(calc.balance);
  };

  function handleSubmitNewSale() {
    const retailerSelect = document.getElementById('saleRetailerSelect');
    const retailerId = retailerSelect.value;
    const retailer = window.dataStore.getRetailerById(retailerId);
    const invoiceNumber = document.getElementById('saleInvoiceNo').value;
    const date = document.getElementById('saleInvoiceDate').value;
    const paymentMode = document.getElementById('salePaymentMode').value;
    const paidAmount = Number(document.getElementById('salePaidAmount').value) || 0;

    if (!retailerId || !date) {
      window.showToast('Please select a retailer and invoice date.', 'danger');
      return;
    }

    const rows = document.querySelectorAll('.sale-item-row');
    if (rows.length === 0) {
      window.showToast('Please add at least one product item.', 'danger');
      return;
    }

    const items = [];
    let hasInvalid = false;

    rows.forEach(row => {
      const prodSelect = row.querySelector('.sale-product-select');
      const prodId = prodSelect.value;
      const prodName = prodSelect.options[prodSelect.selectedIndex]?.text.split('-')[0].trim();
      const qty = Number(row.querySelector('.sale-qty').value) || 0;
      const price = Number(row.querySelector('.sale-price').value) || 0;
      const disc = Number(row.querySelector('.sale-discount').value) || 0;
      const gst = Number(row.querySelector('.sale-gst').value) || 0;
      const unit = row.querySelector('.sale-unit-label').textContent;

      if (!prodId || qty <= 0 || price <= 0) {
        hasInvalid = true;
        return;
      }

      const taxable = (qty * price) * (1 - disc / 100);
      const total = taxable * (1 + gst / 100);

      items.push({
        productId: prodId,
        name: prodName,
        qty: qty,
        unit: unit,
        price: price,
        discount: disc,
        gstRate: gst,
        total: Math.round(total * 100) / 100
      });
    });

    if (hasInvalid || items.length === 0) {
      window.showToast('Please fill valid products, quantities, and prices.', 'danger');
      return;
    }

    const calc = getCalculatedSaleTotals();

    const newSale = window.dataStore.addSale({
      invoiceNumber: invoiceNumber,
      retailerId: retailer.id,
      retailerName: retailer.shopName,
      area: retailer.area,
      date: date,
      subtotal: calc.subtotal,
      discount: calc.totalDiscount,
      cgst: calc.totalCgst,
      sgst: calc.totalSgst,
      grandTotal: calc.grandTotal,
      paidAmount: paidAmount,
      paymentMethod: paymentMode,
      items: items
    });

    window.closeModal('newSaleModal');
    window.showToast(`Invoice ${newSale.invoiceNumber} billed to ${retailer.shopName}! Stock updated.`, 'success');

    renderStats();
    renderSalesTable();

    // Open Invoice Preview
    setTimeout(() => window.viewSaleInvoice(newSale.invoiceNumber), 300);
  }

  // View Sales Invoice Modal
  window.viewSaleInvoice = function (invoiceNumber) {
    const sales = window.dataStore.getSales();
    const sale = sales.find(s => s.invoiceNumber === invoiceNumber);
    if (!sale) {
      window.showToast(`Invoice ${invoiceNumber} not found.`, 'warning');
      return;
    }

    const modalContent = document.getElementById('saleModalContent');
    const settings = window.dataStore.getSettings();
    const retailer = window.dataStore.getRetailerById(sale.retailerId) || {};

    let itemsHtml = (sale.items || []).map((it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${it.name}</strong></td>
        <td class="text-right">${it.qty} ${it.unit}</td>
        <td class="text-right">₹${Number(it.price).toFixed(2)}</td>
        <td class="text-right">${it.discount || 0}%</td>
        <td class="text-right">${it.gstRate || 5}%</td>
        <td class="text-right"><strong>₹${Number(it.total).toFixed(2)}</strong></td>
      </tr>
    `).join('');

    modalContent.innerHTML = `
      <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 24px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 16px;">
          <div>
            <h2 style="font-size: 20px; font-weight: 800; color: var(--text-main); margin-bottom: 4px;">${settings.businessName}</h2>
            <div style="font-size: 12px; color: var(--text-muted);">${settings.tagline} • FMCG Authorised Super-Stockist</div>
            <div style="font-size: 12px; color: var(--text-muted);">${settings.address}</div>
            <div style="font-size: 12px; color: var(--text-muted);">GSTIN: ${settings.gstin} | Phone: ${settings.phone}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 18px; font-weight: 800; color: var(--primary);">TAX INVOICE & DELIVERY SLIP</div>
            <div style="font-size: 13px; font-weight: 700;">Invoice #: ${sale.invoiceNumber}</div>
            <div style="font-size: 12px; color: var(--text-muted);">Date: ${sale.date}</div>
            <div style="font-size: 12px; color: var(--text-muted);">Territory: ${sale.area}</div>
          </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; font-size: 12px;">
          <div>
            <strong>Billed & Delivered To:</strong><br>
            <strong style="font-size: 14px;">${sale.retailerName}</strong><br>
            Proprietor: ${retailer.owner || 'Shop Owner'}<br>
            Address: ${retailer.address || sale.area}<br>
            Phone: ${retailer.phone || '-'}
          </div>
          <div style="text-align: right;">
            <strong>Payment Mode:</strong> ${sale.paymentMethod}<br>
            <strong>Invoice Status:</strong> <span class="badge ${sale.status === 'paid' ? 'badge-success' : 'badge-warning'}">${sale.status.toUpperCase()}</span><br>
            <strong>Paid Now:</strong> ${window.formatINR(sale.paidAmount)}<br>
            <strong>Remaining Credit Due:</strong> <strong style="color:var(--danger);">${window.formatINR(sale.balance)}</strong>
          </div>
        </div>

        <table class="data-table" style="margin-bottom: 20px;">
          <thead>
            <tr>
              <th>#</th>
              <th>Product Description</th>
              <th class="text-right">Qty</th>
              <th class="text-right">Rate</th>
              <th class="text-right">Disc %</th>
              <th class="text-right">GST %</th>
              <th class="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: flex-end;">
          <div style="font-size: 11.5px; color: var(--text-muted); line-height: 1.5;">
            <div>1. Goods once sold will not be taken back or exchanged.</div>
            <div>2. Outstanding payment subject to 1.5% monthly interest after credit term.</div>
            <div style="margin-top: 24px; border-top: 1px solid #999; width: 140px; text-align: center;">Customer Stamp / Sign</div>
          </div>
          <div style="width: 280px; display: flex; flex-direction: column; gap: 6px; font-size: 13px;">
            <div style="display: flex; justify-content: space-between;">
              <span>Subtotal:</span>
              <strong>${window.formatINR(sale.subtotal)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; color: var(--danger);">
              <span>Trade Discount:</span>
              <span>-${window.formatINR(sale.discount || 0)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>CGST:</span>
              <span>${window.formatINR(sale.cgst || 0)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>SGST:</span>
              <span>${window.formatINR(sale.sgst || 0)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; border-top: 2px solid #0f172a; padding-top: 8px; font-size: 16px; font-weight: 800; color: var(--primary);">
              <span>Grand Total:</span>
              <span>${window.formatINR(sale.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    window.openModal('viewSaleModal');
  };

  // Delete / Cancel Sale & Rollback Inventory
  window.confirmDeleteSale = function (id, invoiceNumber) {
    if (confirm(`Cancel and delete sales invoice ${invoiceNumber}?\n\nThis will restore the deducted quantities back into godown stock and remove the debt from the retailer's ledger.`)) {
      const ok = window.dataStore.deleteSale(id);
      if (ok) {
        window.showToast(`Invoice ${invoiceNumber} cancelled and stock restored!`, 'success');
        renderStats();
        renderSalesTable();
      }
    }
  };

  // Export Sales to CSV
  function exportCSV() {
    const sales = window.dataStore.getSales();
    if (sales.length === 0) {
      window.showToast('No sales invoices to export.', 'warning');
      return;
    }

    let csv = 'Invoice Number,Retailer,Area,Date,Subtotal,Discount,CGST,SGST,Grand Total,Paid,Balance,Status,Payment Mode\n';
    sales.forEach(s => {
      csv += `"${s.invoiceNumber}","${s.retailerName}","${s.area || ''}","${s.date}",${s.subtotal},${s.discount || 0},${s.cgst || 0},${s.sgst || 0},${s.grandTotal},${s.paidAmount || 0},${s.balance || 0},"${s.status}","${s.paymentMethod || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Sales_Register_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Sales register exported to CSV.', 'success');
  }
})();
