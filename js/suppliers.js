/**
 * Smart Distribution Platform - Suppliers Controller
 * Manufacturer partnerships, factory purchases register, payables settlement, CSV export
 */

(function () {
  let activeSupplierId = null;

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('suppliers');
    initSuppliers();
  });

  function initSuppliers() {
    renderKPIs();
    renderSuppliersTable();
    setupEventListeners();
  }

  function renderKPIs() {
    const suppliers = window.dataStore.getSuppliers();
    let totalPurchases = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;

    suppliers.forEach(s => {
      totalPurchases += Number(s.totalPurchases) || 0;
      totalPaid += Number(s.totalPaid) || 0;
      totalOutstanding += Math.max(0, Number(s.outstanding) || 0);
    });

    document.getElementById('statSuppliersCount').textContent = `${suppliers.length} Factories`;
    document.getElementById('statSuppliersPurchases').textContent = window.formatINR(totalPurchases);
    document.getElementById('statSuppliersPaid').textContent = window.formatINR(totalPaid);
    document.getElementById('statSuppliersOutstanding').textContent = window.formatINR(totalOutstanding);
  }

  function setupEventListeners() {
    document.getElementById('searchSuppliers')?.addEventListener('input', renderSuppliersTable);
    document.getElementById('btnExportSuppliersCSV')?.addEventListener('click', exportCSV);
    document.getElementById('btnOpenAddSupplierModal')?.addEventListener('click', () => {
      document.getElementById('addSupplierForm').reset();
      window.openModal('addSupplierModal');
    });
    document.getElementById('btnSaveNewSupplier')?.addEventListener('click', handleSaveNewSupplier);
    document.getElementById('btnRecordSupplierPaymentFromModal')?.addEventListener('click', handleRecordSupplierPayment);
  }

  function renderSuppliersTable() {
    const tbody = document.getElementById('suppliersTableBody');
    if (!tbody) return;

    let suppliers = window.dataStore.getSuppliers();
    const search = document.getElementById('searchSuppliers')?.value.trim().toLowerCase();

    if (search) {
      suppliers = suppliers.filter(s => 
        s.name.toLowerCase().includes(search) ||
        s.city.toLowerCase().includes(search) ||
        s.contact.toLowerCase().includes(search) ||
        (s.gstin && s.gstin.toLowerCase().includes(search))
      );
    }

    if (suppliers.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="empty-state">
              <div class="empty-state-title">No Suppliers Found</div>
              <div class="empty-state-desc">Try clearing your search query or register a new manufacturer.</div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = suppliers.map(s => {
      const payableColor = s.outstanding > 0 ? 'var(--warning-hover)' : 'var(--success)';
      return `
        <tr onclick="window.openSupplierProfile('${s.id}')" style="cursor: pointer;">
          <td><strong style="color:var(--primary);">${s.id}</strong></td>
          <td>
            <div class="retailer-cell">
              <span class="retailer-cell-shop">${s.name}</span>
              <span class="retailer-cell-owner">${s.terms || 'Net 15 Days'}</span>
            </div>
          </td>
          <td><span class="badge badge-neutral">${s.city}</span></td>
          <td>${s.contact}</td>
          <td>${s.phone}</td>
          <td style="font-family:monospace; font-size:12px;">${s.gstin || '-'}</td>
          <td class="text-right">${window.formatINR(s.totalPurchases)}</td>
          <td class="text-right" style="color:var(--success);">${window.formatINR(s.totalPaid)}</td>
          <td class="text-right"><strong style="color:${payableColor};">${window.formatINR(s.outstanding)}</strong></td>
          <td class="text-right" onclick="event.stopPropagation();">
            <button class="btn btn-secondary btn-sm" onclick="window.openSupplierProfile('${s.id}')" style="padding:4px 10px; font-size:11px;">
              View Bills &rarr;
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Open Detailed Supplier Profile Modal
  window.openSupplierProfile = function (supplierId) {
    activeSupplierId = supplierId;
    const s = window.dataStore.getSupplierById(supplierId);
    if (!s) return;

    document.getElementById('supplierProfileTitle').textContent = `${s.name} - Plant & Purchase Register`;

    const purchases = window.dataStore.getPurchases().filter(p => p.supplierId === supplierId);

    let billsHtml = purchases.map(p => `
      <tr>
        <td><strong>${p.invoiceNumber}</strong></td>
        <td>${p.invoiceDate}</td>
        <td>${p.dueDate || 'Immediate'}</td>
        <td class="text-right">${p.itemsCount || (p.items ? p.items.length : 0)} items</td>
        <td class="text-right">${window.formatINR(p.subtotal)}</td>
        <td class="text-right"><strong>${window.formatINR(p.grandTotal)}</strong></td>
        <td>
          <span class="badge ${p.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}">
            ${p.paymentStatus.toUpperCase()}
          </span>
        </td>
        <td class="text-right">
          <button class="btn btn-secondary btn-sm" onclick="window.location.href='purchases.html?inv=${p.invoiceNumber}'" style="padding:2px 8px; font-size:11px;">
            Open Invoice
          </button>
        </td>
      </tr>
    `).join('');

    if (purchases.length === 0) {
      billsHtml = '<tr><td colspan="8" style="text-align:center; color:#64748b; padding:18px;">No purchase bills processed from this supplier yet.</td></tr>';
    }

    const content = document.getElementById('supplierProfileContent');
    content.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
        <div class="card" style="padding: 14px; background:#f8fafc;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Plant Details</div>
          <div style="font-size:16px; font-weight:800; margin-top:2px;">${s.name}</div>
          <div style="font-size:12px; color:#475569;">Contact: ${s.contact} (${s.phone})</div>
          <div style="font-size:11px; color:#64748b; margin-top:4px;">GSTIN: ${s.gstin}</div>
          <div style="font-size:11px; color:#64748b;">${s.address || s.city}</div>
        </div>

        <div class="card" style="padding: 14px;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Total Purchase Bills</div>
          <div style="font-size:20px; font-weight:800; color:var(--text-main); margin-top:2px;">${window.formatINR(s.totalPurchases)}</div>
          <div style="font-size:11.5px; color:#64748b; margin-top:4px;">${purchases.length} invoices processed</div>
        </div>

        <div class="card" style="padding: 14px;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Total Paid to Supplier</div>
          <div style="font-size:20px; font-weight:800; color:var(--success); margin-top:2px;">${window.formatINR(s.totalPaid)}</div>
          <div style="font-size:11.5px; color:#64748b; margin-top:4px;">Settled via RTGS/Cheque</div>
        </div>

        <div class="card" style="padding: 14px;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Current Outstanding Payable</div>
          <div style="font-size:20px; font-weight:800; color:${s.outstanding > 0 ? 'var(--warning-hover)' : 'var(--success)'}; margin-top:2px;">
            ${window.formatINR(s.outstanding)}
          </div>
          <div style="font-size:11.5px; color:#64748b; margin-top:4px;">Terms: ${s.terms || 'Net 15 Days'}</div>
        </div>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <h4 style="font-size:14px; font-weight:700;">Inbound Purchase Bills from this Manufacturer</h4>
          <span class="badge badge-neutral">${purchases.length} Invoices</span>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Bill Date</th>
                <th>Due Date</th>
                <th class="text-right">Items</th>
                <th class="text-right">Subtotal</th>
                <th class="text-right">Grand Total</th>
                <th>Status</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${billsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;

    window.openModal('supplierProfileModal');
  };

  // Record Payment to Supplier
  function handleRecordSupplierPayment() {
    if (!activeSupplierId) return;
    const s = window.dataStore.getSupplierById(activeSupplierId);
    if (!s) return;

    const amountStr = prompt(`Enter payment amount paid to ${s.name} (Current Payable: ${window.formatINR(s.outstanding)}):`, s.outstanding > 0 ? s.outstanding : 50000);
    if (!amountStr) return;

    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0) {
      window.showToast('Please enter a valid payment amount.', 'danger');
      return;
    }

    const method = prompt('Payment Method (Bank Transfer / RTGS / Cheque):', 'Bank Transfer') || 'Bank Transfer';

    window.dataStore.addPayment({
      date: new Date().toISOString().split('T')[0],
      partyType: 'supplier',
      partyId: s.id,
      partyName: s.name,
      amount: amount,
      method: method,
      notes: `Bank disbursement against factory bills`
    });

    window.showToast(`Recorded payment of ₹${amount.toLocaleString('en-IN')} to ${s.name}!`, 'success');
    renderKPIs();
    renderSuppliersTable();
    window.openSupplierProfile(s.id);
  }

  // Register New Supplier
  function handleSaveNewSupplier() {
    const name = document.getElementById('newSupName').value.trim();
    const contact = document.getElementById('newSupContact').value.trim();
    const city = document.getElementById('newSupCity').value.trim();
    const phone = document.getElementById('newSupPhone').value.trim();
    const terms = document.getElementById('newSupTerms').value.trim();
    const gstin = document.getElementById('newSupGstin').value.trim();
    const email = document.getElementById('newSupEmail').value.trim();
    const address = document.getElementById('newSupAddress').value.trim();

    if (!name || !contact || !city || !phone) {
      window.showToast('Please provide Company name, Contact person, City, and Phone.', 'danger');
      return;
    }

    const created = window.dataStore.addSupplier({
      name, contact, city, phone, terms, gstin, email, address,
      totalPurchases: 0, totalPaid: 0
    });

    window.closeModal('addSupplierModal');
    window.showToast(`Supplier "${created.name}" registered (${created.id})!`, 'success');
    renderKPIs();
    renderSuppliersTable();
  }

  function exportCSV() {
    const suppliers = window.dataStore.getSuppliers();
    let csv = 'Supplier ID,Name,Contact Person,City,Phone,GSTIN,Terms,Total Purchases,Total Paid,Outstanding\n';
    suppliers.forEach(s => {
      csv += `"${s.id}","${s.name}","${s.contact}","${s.city}","${s.phone}","${s.gstin || ''}","${s.terms}",${s.totalPurchases || 0},${s.totalPaid || 0},${s.outstanding || 0}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Suppliers_Register_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Suppliers exported to CSV.', 'success');
  }
})();
