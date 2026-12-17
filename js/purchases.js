/**
 * Smart Distribution Platform - Purchases Controller
 * Inbound invoices list, supplier filtering, invoice modal viewer, CSV export, stock rollback
 */

(function () {
  let sortField = 'date';
  let sortAsc = false;
  let currentPage = 1;
  const itemsPerPage = 10;

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('purchases');
    initPurchases();
  });

  function initPurchases() {
    populateSuppliersFilter();
    renderStats();
    renderPurchasesTable();

    // Event listeners
    document.getElementById('searchPurchases')?.addEventListener('input', () => {
      currentPage = 1;
      renderPurchasesTable();
    });

    document.getElementById('filterSupplier')?.addEventListener('change', () => {
      currentPage = 1;
      renderPurchasesTable();
    });

    document.getElementById('filterPaymentStatus')?.addEventListener('change', () => {
      currentPage = 1;
      renderPurchasesTable();
    });

    document.getElementById('btnExportPurchasesCSV')?.addEventListener('click', exportCSV);

    // Sorting headers
    document.querySelectorAll('.data-table th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (sortField === field) {
          sortAsc = !sortAsc;
        } else {
          sortField = field;
          sortAsc = true;
        }
        renderPurchasesTable();
      });
    });

    // Check query params for direct invoice view
    const urlParams = new URLSearchParams(window.location.search);
    const targetInv = urlParams.get('inv');
    if (targetInv) {
      setTimeout(() => window.viewPurchaseInvoice(targetInv), 200);
    }
  }

  function populateSuppliersFilter() {
    const select = document.getElementById('filterSupplier');
    if (!select) return;
    const suppliers = window.dataStore.getSuppliers();
    suppliers.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.name;
      select.appendChild(opt);
    });
  }

  function renderStats() {
    const purchases = window.dataStore.getPurchases();
    let total = 0;
    let paid = 0;

    purchases.forEach(p => {
      total += Number(p.grandTotal) || 0;
      paid += Number(p.paidAmount) || 0;
    });

    const pending = Math.max(0, total - paid);

    document.getElementById('statTotalPurchases').textContent = window.formatINR(total);
    document.getElementById('statPaidPurchases').textContent = window.formatINR(paid);
    document.getElementById('statPendingPurchases').textContent = window.formatINR(pending);
  }

  function renderPurchasesTable() {
    const tbody = document.getElementById('purchasesTableBody');
    if (!tbody) return;

    let purchases = window.dataStore.getPurchases();

    // Search filter
    const search = document.getElementById('searchPurchases')?.value.trim().toLowerCase();
    if (search) {
      purchases = purchases.filter(p => 
        p.invoiceNumber.toLowerCase().includes(search) ||
        p.supplierName.toLowerCase().includes(search)
      );
    }

    // Supplier filter
    const supId = document.getElementById('filterSupplier')?.value;
    if (supId) {
      purchases = purchases.filter(p => p.supplierId === supId);
    }

    // Status filter
    const status = document.getElementById('filterPaymentStatus')?.value;
    if (status) {
      purchases = purchases.filter(p => p.paymentStatus === status);
    }

    // Sort
    purchases.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'invoice') { valA = a.invoiceNumber; valB = b.invoiceNumber; }
      if (sortField === 'supplier') { valA = a.supplierName; valB = b.supplierName; }
      if (sortField === 'amount') { valA = a.grandTotal; valB = b.grandTotal; }
      if (sortField === 'date') { valA = new Date(a.invoiceDate); valB = new Date(b.invoiceDate); }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    const totalCount = purchases.length;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = purchases.slice(startIndex, startIndex + itemsPerPage);

    if (paginated.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9">
            <div class="empty-state">
              <div class="empty-state-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
              </div>
              <div class="empty-state-title">No Purchase Invoices Found</div>
              <div class="empty-state-desc">Try clearing your search query or scan a new purchase bill.</div>
              <a href="bill-scanner.html" class="btn btn-primary btn-sm">Scan Purchase Bill</a>
            </div>
          </td>
        </tr>
      `;
      document.getElementById('purchasesCountDisplay').textContent = 'Showing 0 invoices';
      document.getElementById('purchasesPagination').innerHTML = '';
      return;
    }

    tbody.innerHTML = paginated.map(p => {
      const taxTotal = (p.cgst || 0) + (p.sgst || 0);
      let statusBadge = 'badge-warning';
      if (p.paymentStatus === 'paid') statusBadge = 'badge-success';
      else if (p.paymentStatus === 'partial') statusBadge = 'badge-info';

      return `
        <tr>
          <td><strong style="color:var(--primary);">${p.invoiceNumber}</strong></td>
          <td>
            <div class="retailer-cell">
              <span class="retailer-cell-shop">${p.supplierName}</span>
              <span class="retailer-cell-owner">${p.notes || 'Manufacturer Bill'}</span>
            </div>
          </td>
          <td>${p.invoiceDate}</td>
          <td><span class="badge badge-neutral">${p.itemsCount || (p.items ? p.items.length : 0)} items</span></td>
          <td class="text-right">${window.formatINR(p.subtotal)}</td>
          <td class="text-right" style="color:var(--text-muted);">${window.formatINR(taxTotal)}</td>
          <td class="text-right"><strong>${window.formatINR(p.grandTotal)}</strong></td>
          <td><span class="badge ${statusBadge}">${p.paymentStatus.toUpperCase()}</span></td>
          <td class="text-right">
            <div class="table-actions">
              <button class="btn-icon-action btn-view" title="View Invoice" onclick="window.viewPurchaseInvoice('${p.invoiceNumber}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="btn-icon-action btn-delete" title="Delete & Rollback Stock" onclick="window.confirmDeletePurchase('${p.id}', '${p.invoiceNumber}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('purchasesCountDisplay').textContent = `Showing ${startIndex + 1} to ${Math.min(startIndex + itemsPerPage, totalCount)} of ${totalCount} invoices`;
    renderPagination(totalCount);
  }

  function renderPagination(totalCount) {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    const container = document.getElementById('purchasesPagination');
    if (!container || totalPages <= 1) {
      if (container) container.innerHTML = '';
      return;
    }

    let html = `
      <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="window.setPurchasesPage(${currentPage - 1})">Prev</button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="window.setPurchasesPage(${i})">${i}</button>
      `;
    }

    html += `
      <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="window.setPurchasesPage(${currentPage + 1})">Next</button>
    `;

    container.innerHTML = html;
  }

  window.setPurchasesPage = function (page) {
    currentPage = page;
    renderPurchasesTable();
  };

  // View Purchase Invoice Details Modal
  window.viewPurchaseInvoice = function (invoiceNumber) {
    const purchases = window.dataStore.getPurchases();
    const purchase = purchases.find(p => p.invoiceNumber === invoiceNumber);
    if (!purchase) {
      window.showToast(`Invoice ${invoiceNumber} not found.`, 'warning');
      return;
    }

    const modalContent = document.getElementById('purchaseModalContent');
    const settings = window.dataStore.getSettings();

    let itemsHtml = (purchase.items || []).map((it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${it.name}</strong></td>
        <td>${it.hsn || '1905'}</td>
        <td class="text-right">${it.qty} ${it.unit}</td>
        <td class="text-right">₹${Number(it.rate).toFixed(2)}</td>
        <td class="text-right">${it.discount || 0}%</td>
        <td class="text-right">${it.gstRate || 5}%</td>
        <td class="text-right"><strong>₹${Number(it.total).toFixed(2)}</strong></td>
      </tr>
    `).join('');

    modalContent.innerHTML = `
      <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 24px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 16px;">
          <div>
            <h2 style="font-size: 20px; font-weight: 800; color: var(--text-main); margin-bottom: 4px;">${purchase.supplierName}</h2>
            <div style="font-size: 12px; color: var(--text-muted);">Industrial Hub / Factory Dispatch</div>
            <div style="font-size: 12px; color: var(--text-muted);">GSTIN: ${purchase.supplierGstin || '09AABCB1234F1Z5'}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 18px; font-weight: 800; color: var(--primary);">TAX INVOICE</div>
            <div style="font-size: 13px; font-weight: 700;">Inv #: ${purchase.invoiceNumber}</div>
            <div style="font-size: 12px; color: var(--text-muted);">Date: ${purchase.invoiceDate}</div>
            <div style="font-size: 12px; color: var(--text-muted);">Due Date: ${purchase.dueDate || 'Immediate'}</div>
          </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; font-size: 12px;">
          <div>
            <strong>Purchaser / Consignee:</strong><br>
            ${settings.businessName}<br>
            ${settings.address}<br>
            GSTIN: ${settings.gstin}
          </div>
          <div style="text-align: right;">
            <strong>Payment Status:</strong> <span class="badge ${purchase.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}">${purchase.paymentStatus.toUpperCase()}</span><br>
            <strong>Payment Mode:</strong> ${purchase.paymentMethod || 'Credit'}<br>
            <strong>Digitization Source:</strong> <span class="badge badge-info">AI OCR Scanner</span>
          </div>
        </div>

        <table class="data-table" style="margin-bottom: 20px;">
          <thead>
            <tr>
              <th>#</th>
              <th>Product Description</th>
              <th>HSN</th>
              <th class="text-right">Qty</th>
              <th class="text-right">Rate</th>
              <th class="text-right">Disc %</th>
              <th class="text-right">GST %</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
          <div style="font-size: 12px; color: var(--text-muted); max-width: 320px;">
            <strong>Notes / Instructions:</strong><br>
            ${purchase.notes || 'Goods received in sound condition at godown.'}
          </div>
          <div style="width: 280px; display: flex; flex-direction: column; gap: 6px; font-size: 13px;">
            <div style="display: flex; justify-content: space-between;">
              <span>Subtotal:</span>
              <strong>${window.formatINR(purchase.subtotal)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; color: var(--danger);">
              <span>Trade Discount:</span>
              <span>-${window.formatINR(purchase.discount || 0)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>CGST:</span>
              <span>${window.formatINR(purchase.cgst || 0)}</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>SGST:</span>
              <span>${window.formatINR(purchase.sgst || 0)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; border-top: 2px solid #0f172a; padding-top: 8px; font-size: 16px; font-weight: 800; color: var(--primary);">
              <span>Grand Total:</span>
              <span>${window.formatINR(purchase.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    window.openModal('viewPurchaseModal');
  };

  // Delete Purchase & Rollback Inventory Stock
  window.confirmDeletePurchase = function (id, invoiceNumber) {
    if (confirm(`Are you sure you want to delete purchase invoice ${invoiceNumber}?\n\nThis will automatically rollback the added quantities from product inventory and adjust the supplier ledger.`)) {
      const ok = window.dataStore.deletePurchase(id);
      if (ok) {
        window.showToast(`Invoice ${invoiceNumber} deleted and stock rolled back.`, 'success');
        renderStats();
        renderPurchasesTable();
      }
    }
  };

  // Export Purchases to CSV
  function exportCSV() {
    const purchases = window.dataStore.getPurchases();
    if (purchases.length === 0) {
      window.showToast('No purchases to export.', 'warning');
      return;
    }

    let csv = 'Invoice Number,Supplier,Date,Subtotal,Discount,CGST,SGST,Grand Total,Payment Status,Items Count\n';
    purchases.forEach(p => {
      csv += `"${p.invoiceNumber}","${p.supplierName}","${p.invoiceDate}",${p.subtotal},${p.discount || 0},${p.cgst || 0},${p.sgst || 0},${p.grandTotal},"${p.paymentStatus}",${p.itemsCount || 0}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Purchases_Register_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Purchases exported to CSV.', 'success');
  }
})();
