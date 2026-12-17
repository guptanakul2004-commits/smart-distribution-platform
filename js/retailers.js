/**
 * Smart Distribution Platform - Retailers & Ledger Controller
 * Customer accounts, credit limit monitoring, financial passbook ledger, CSV export
 */

(function () {
  let sortField = 'outstanding';
  let sortAsc = false;
  let currentPage = 1;
  const itemsPerPage = 10;
  let activeProfileRetailerId = null;

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('retailers');
    initRetailers();
  });

  function initRetailers() {
    renderKPIs();
    renderRetailersTable();
    setupEventListeners();

    // Check query params for opening specific retailer
    const urlParams = new URLSearchParams(window.location.search);
    const targetId = urlParams.get('id');
    if (targetId) {
      setTimeout(() => window.openRetailerProfile(targetId), 200);
    }
  }

  function renderKPIs() {
    const retailers = window.dataStore.getRetailers();
    let totalPurchased = 0;
    let totalPaid = 0;
    let totalOutstanding = 0;

    retailers.forEach(r => {
      totalPurchased += Number(r.totalPurchases) || 0;
      totalPaid += Number(r.totalPaid) || 0;
      totalOutstanding += Math.max(0, Number(r.outstanding) || 0);
    });

    document.getElementById('statRetailersCount').textContent = `${retailers.length} Shops`;
    document.getElementById('statRetailersPurchased').textContent = window.formatINR(totalPurchased);
    document.getElementById('statRetailersPaid').textContent = window.formatINR(totalPaid);
    document.getElementById('statRetailersOutstanding').textContent = window.formatINR(totalOutstanding);
  }

  function setupEventListeners() {
    document.getElementById('searchRetailers')?.addEventListener('input', () => {
      currentPage = 1;
      renderRetailersTable();
    });

    document.getElementById('filterRetailerArea')?.addEventListener('change', () => {
      currentPage = 1;
      renderRetailersTable();
    });

    document.getElementById('filterDueStatus')?.addEventListener('change', () => {
      currentPage = 1;
      renderRetailersTable();
    });

    document.getElementById('btnExportRetailersCSV')?.addEventListener('click', exportCSV);

    document.getElementById('btnOpenAddRetailerModal')?.addEventListener('click', () => {
      document.getElementById('addRetailerForm').reset();
      window.openModal('addRetailerModal');
    });

    document.getElementById('btnSaveNewRetailer')?.addEventListener('click', handleSaveNewRetailer);
    document.getElementById('btnRecordPaymentFromProfile')?.addEventListener('click', handleRecordPaymentFromProfile);

    // Sorting
    document.querySelectorAll('#retailersTable th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (sortField === field) sortAsc = !sortAsc;
        else { sortField = field; sortAsc = true; }
        renderRetailersTable();
      });
    });
  }

  function renderRetailersTable() {
    const tbody = document.getElementById('retailersTableBody');
    if (!tbody) return;

    let retailers = window.dataStore.getRetailers();

    // Search filter
    const search = document.getElementById('searchRetailers')?.value.trim().toLowerCase();
    if (search) {
      retailers = retailers.filter(r => 
        r.shopName.toLowerCase().includes(search) ||
        r.owner.toLowerCase().includes(search) ||
        r.area.toLowerCase().includes(search) ||
        (r.phone && r.phone.includes(search)) ||
        r.id.toLowerCase().includes(search)
      );
    }

    // Area filter
    const area = document.getElementById('filterRetailerArea')?.value;
    if (area) {
      retailers = retailers.filter(r => r.area === area);
    }

    // Due filter
    const dueStatus = document.getElementById('filterDueStatus')?.value;
    if (dueStatus === 'due') {
      retailers = retailers.filter(r => r.outstanding > 0);
    } else if (dueStatus === 'clear') {
      retailers = retailers.filter(r => r.outstanding <= 0);
    }

    // Sorting
    retailers.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'shop') { valA = a.shopName; valB = b.shopName; }
      if (sortField === 'purchases') { valA = a.totalPurchases; valB = b.totalPurchases; }
      if (sortField === 'paid') { valA = a.totalPaid; valB = b.totalPaid; }
      if (sortField === 'outstanding') { valA = a.outstanding; valB = b.outstanding; }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    const totalCount = retailers.length;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = retailers.slice(startIndex, startIndex + itemsPerPage);

    if (paginated.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="empty-state">
              <div class="empty-state-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
              </div>
              <div class="empty-state-title">No Retailers Found</div>
              <div class="empty-state-desc">Try clearing your filters or register a new retailer account.</div>
              <button class="btn btn-primary btn-sm" onclick="window.openModal('addRetailerModal')">+ Add Retailer</button>
            </div>
          </td>
        </tr>
      `;
      document.getElementById('retailersCountDisplay').textContent = 'Showing 0 retailers';
      document.getElementById('retailersPagination').innerHTML = '';
      return;
    }

    tbody.innerHTML = paginated.map(r => {
      const outstandingColor = r.outstanding > 0 ? 'var(--danger)' : 'var(--success)';
      return `
        <tr onclick="window.openRetailerProfile('${r.id}')" style="cursor: pointer;">
          <td><strong style="color:var(--primary);">${r.id}</strong></td>
          <td>
            <div class="retailer-cell">
              <span class="retailer-cell-shop">${r.shopName}</span>
              <span class="retailer-cell-owner">Owner: ${r.owner}</span>
            </div>
          </td>
          <td><span class="badge badge-neutral">${r.area}</span></td>
          <td>${r.phone || '-'}</td>
          <td class="text-right">${window.formatINR(r.totalPurchases)}</td>
          <td class="text-right" style="color:var(--success);">${window.formatINR(r.totalPaid)}</td>
          <td class="text-right"><strong style="color:${outstandingColor};">${window.formatINR(r.outstanding)}</strong></td>
          <td>${window.formatINR(r.creditLimit)}</td>
          <td>${r.lastPurchase || '-'}</td>
          <td class="text-right" onclick="event.stopPropagation();">
            <button class="btn btn-secondary btn-sm" onclick="window.openRetailerProfile('${r.id}')" style="padding:4px 10px; font-size:11px;">
              View Ledger &rarr;
            </button>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('retailersCountDisplay').textContent = `Showing ${startIndex + 1} to ${Math.min(startIndex + itemsPerPage, totalCount)} of ${totalCount} retailers`;
    renderPagination(totalCount);
  }

  function renderPagination(totalCount) {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    const container = document.getElementById('retailersPagination');
    if (!container || totalPages <= 1) {
      if (container) container.innerHTML = '';
      return;
    }

    let html = `
      <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="window.setRetailersPage(${currentPage - 1})">Prev</button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="window.setRetailersPage(${i})">${i}</button>
      `;
    }

    html += `
      <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''} onclick="window.setRetailersPage(${currentPage + 1})">Next</button>
    `;

    container.innerHTML = html;
  }

  window.setRetailersPage = function (page) {
    currentPage = page;
    renderRetailersTable();
  };

  // Open Detailed Retailer Profile & Ledger
  window.openRetailerProfile = function (retailerId) {
    activeProfileRetailerId = retailerId;
    const r = window.dataStore.getRetailerById(retailerId);
    if (!r) return;

    document.getElementById('retailerProfileTitle').textContent = `${r.shopName} - Financial Account`;

    const ledger = window.dataStore.getRetailerLedger(retailerId);
    const limitPercent = r.creditLimit > 0 ? Math.min(100, Math.round((r.outstanding / r.creditLimit) * 100)) : 0;

    let ledgerRows = ledger.map((entry, idx) => `
      <tr>
        <td>${entry.date}</td>
        <td><span class="badge ${entry.debit > 0 ? 'badge-primary' : 'badge-success'}">${entry.type}</span></td>
        <td><strong>${entry.reference}</strong></td>
        <td>${entry.description}</td>
        <td class="text-right" style="color:var(--danger);">${entry.debit > 0 ? window.formatINR(entry.debit) : '-'}</td>
        <td class="text-right" style="color:var(--success);">${entry.credit > 0 ? window.formatINR(entry.credit) : '-'}</td>
        <td class="text-right"><strong>${window.formatINR(entry.balance)}</strong></td>
      </tr>
    `).join('');

    if (ledger.length === 0) {
      ledgerRows = '<tr><td colspan="7" style="text-align:center; color:#64748b; padding:18px;">No ledger transactions recorded yet.</td></tr>';
    }

    const content = document.getElementById('retailerProfileContent');
    content.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
        <div class="card" style="padding: 14px; background:#f8fafc;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Shop Information</div>
          <div style="font-size:16px; font-weight:800; margin-top:2px;">${r.shopName}</div>
          <div style="font-size:12px; color:#475569;">Prop: ${r.owner}</div>
          <div style="font-size:12px; color:#64748b;">Phone: ${r.phone} • ${r.area}</div>
        </div>

        <div class="card" style="padding: 14px;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Total Orders Delivered</div>
          <div style="font-size:20px; font-weight:800; color:var(--text-main); margin-top:2px;">${window.formatINR(r.totalPurchases)}</div>
        </div>

        <div class="card" style="padding: 14px;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Total Payments Received</div>
          <div style="font-size:20px; font-weight:800; color:var(--success); margin-top:2px;">${window.formatINR(r.totalPaid)}</div>
        </div>

        <div class="card" style="padding: 14px;">
          <div style="font-size:11px; color:#64748b; font-weight:700; text-transform:uppercase;">Current Outstanding Debt</div>
          <div style="font-size:20px; font-weight:800; color:${r.outstanding > 0 ? 'var(--danger)' : 'var(--success)'}; margin-top:2px;">
            ${window.formatINR(r.outstanding)}
          </div>
          <div style="margin-top:6px; font-size:11px; color:#64748b;">
            Credit Limit: ${window.formatINR(r.creditLimit)} (${limitPercent}% utilized)
          </div>
        </div>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <h4 style="font-size:14px; font-weight:700;">Account Statement & Passbook Ledger</h4>
          <span class="badge badge-neutral">${ledger.length} Transactions</span>
        </div>
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Reference</th>
                <th>Description</th>
                <th class="text-right">Debit (Sales +)</th>
                <th class="text-right">Credit (Receipts -)</th>
                <th class="text-right">Running Balance</th>
              </tr>
            </thead>
            <tbody>
              ${ledgerRows}
            </tbody>
          </table>
        </div>
      </div>
    `;

    window.openModal('retailerProfileModal');
  };

  // Quick Record Payment from Profile Modal
  function handleRecordPaymentFromProfile() {
    if (!activeProfileRetailerId) return;
    const r = window.dataStore.getRetailerById(activeProfileRetailerId);
    if (!r) return;

    const amountStr = prompt(`Enter payment amount received from ${r.shopName} (Current Due: ${window.formatINR(r.outstanding)}):`, r.outstanding > 0 ? r.outstanding : 5000);
    if (!amountStr) return;

    const amount = Number(amountStr);
    if (isNaN(amount) || amount <= 0) {
      window.showToast('Please enter a valid payment amount.', 'danger');
      return;
    }

    const method = prompt('Payment Method (Cash / UPI / Cheque / Bank Transfer):', 'UPI') || 'UPI';

    window.dataStore.addPayment({
      date: new Date().toISOString().split('T')[0],
      partyType: 'retailer',
      partyId: r.id,
      partyName: r.shopName,
      amount: amount,
      method: method,
      notes: `Counter clearance recorded from profile passbook`
    });

    window.showToast(`Recorded receipt of ₹${amount.toLocaleString('en-IN')} from ${r.shopName}!`, 'success');
    renderKPIs();
    renderRetailersTable();
    window.openRetailerProfile(r.id);
  }

  // Register New Retailer
  function handleSaveNewRetailer() {
    const shop = document.getElementById('newRetShop').value.trim();
    const owner = document.getElementById('newRetOwner').value.trim();
    const phone = document.getElementById('newRetPhone').value.trim();
    const area = document.getElementById('newRetArea').value;
    const limit = Number(document.getElementById('newRetLimit').value) || 30000;
    const gstin = document.getElementById('newRetGstin').value.trim();
    const address = document.getElementById('newRetAddress').value.trim();

    if (!shop || !owner || !phone) {
      window.showToast('Please provide Shop name, Owner name, and Mobile number.', 'danger');
      return;
    }

    const created = window.dataStore.addRetailer({
      shopName: shop,
      owner,
      phone,
      area,
      creditLimit: limit,
      gstin,
      address,
      totalPurchases: 0,
      totalPaid: 0
    });

    window.closeModal('addRetailerModal');
    window.showToast(`Retailer "${created.shopName}" registered (${created.id})!`, 'success');
    renderKPIs();
    renderRetailersTable();
  }

  function exportCSV() {
    const retailers = window.dataStore.getRetailers();
    let csv = 'Retailer ID,Shop Name,Owner,Phone,Area,Total Purchases,Total Paid,Outstanding,Credit Limit,GSTIN\n';
    retailers.forEach(r => {
      csv += `"${r.id}","${r.shopName}","${r.owner}","${r.phone}","${r.area}",${r.totalPurchases || 0},${r.totalPaid || 0},${r.outstanding || 0},${r.creditLimit || 0},"${r.gstin || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Retailers_Credit_Ledger_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Retailer directory exported to CSV.', 'success');
  }
})();
