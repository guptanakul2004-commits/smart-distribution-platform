/**
 * Smart Distribution Platform - Inventory Controller
 * Formula tracking, stock valuation, reorder status badges, audit adjustment, CSV export
 */

(function () {
  let sortField = 'stock';
  let sortAsc = true;
  let currentPage = 1;
  const itemsPerPage = 10;

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('inventory');
    initInventory();
  });

  function initInventory() {
    renderValuationStats();
    renderInventoryTable();
    setupFilters();
    setupAdjustModal();
  }

  function renderValuationStats() {
    const inventory = window.dataStore.getInventory();
    let totalCost = 0;
    let totalRetail = 0;
    let lowCount = 0;

    inventory.forEach(p => {
      totalCost += (p.stockValueCost || 0);
      totalRetail += (p.stockValueRetail || 0);
      if (p.status === 'low' || p.status === 'critical' || p.status === 'out_of_stock') {
        lowCount++;
      }
    });

    const potentialMargin = Math.max(0, totalRetail - totalCost);

    document.getElementById('statInvCostValue').textContent = window.formatINR(totalCost);
    document.getElementById('statInvRetailValue').textContent = window.formatINR(totalRetail);
    document.getElementById('statInvPotentialProfit').textContent = window.formatINR(potentialMargin);
    document.getElementById('statInvLowCount').textContent = `${lowCount} SKUs`;
  }

  function setupFilters() {
    document.getElementById('searchInventory')?.addEventListener('input', () => {
      currentPage = 1;
      renderInventoryTable();
    });

    document.getElementById('filterInvStatus')?.addEventListener('change', () => {
      currentPage = 1;
      renderInventoryTable();
    });

    document.getElementById('filterInvCategory')?.addEventListener('change', () => {
      currentPage = 1;
      renderInventoryTable();
    });

    document.getElementById('btnExportInventoryCSV')?.addEventListener('click', exportCSV);

    document.querySelectorAll('#inventoryTable th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (sortField === field) sortAsc = !sortAsc;
        else { sortField = field; sortAsc = true; }
        renderInventoryTable();
      });
    });
  }

  function renderInventoryTable() {
    const tbody = document.getElementById('inventoryTableBody');
    if (!tbody) return;

    let inventory = window.dataStore.getInventory();

    // Search filter
    const search = document.getElementById('searchInventory')?.value.trim().toLowerCase();
    if (search) {
      inventory = inventory.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.id.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search) ||
        (p.brand && p.brand.toLowerCase().includes(search))
      );
    }

    // Status filter
    const status = document.getElementById('filterInvStatus')?.value;
    if (status) {
      inventory = inventory.filter(p => p.status === status);
    }

    // Category filter
    const cat = document.getElementById('filterInvCategory')?.value;
    if (cat) {
      inventory = inventory.filter(p => p.category === cat);
    }

    // Sorting
    inventory.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'stock') { valA = a.currentStock; valB = b.currentStock; }
      if (sortField === 'val') { valA = a.stockValueCost; valB = b.stockValueCost; }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    const totalCount = inventory.length;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = inventory.slice(startIndex, startIndex + itemsPerPage);

    if (paginated.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="12">
            <div class="empty-state">
              <div class="empty-state-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
              </div>
              <div class="empty-state-title">No Inventory Records Found</div>
              <div class="empty-state-desc">Try clearing your filters or restock via the AI Bill Scanner.</div>
              <a href="bill-scanner.html" class="btn btn-primary btn-sm">Scan Inbound Bill</a>
            </div>
          </td>
        </tr>
      `;
      document.getElementById('inventoryCountDisplay').textContent = 'Showing 0 products';
      document.getElementById('inventoryPagination').innerHTML = '';
      return;
    }

    tbody.innerHTML = paginated.map(p => {
      let badgeHtml = '<span class="badge badge-success">HEALTHY</span>';
      if (p.status === 'low') {
        badgeHtml = '<span class="badge badge-warning">LOW STOCK</span>';
      } else if (p.status === 'critical') {
        badgeHtml = '<span class="badge badge-danger">CRITICAL</span>';
      } else if (p.status === 'out_of_stock') {
        badgeHtml = '<span class="badge badge-neutral">OUT OF STOCK</span>';
      }

      return `
        <tr>
          <td><strong style="color:var(--primary);">${p.id}</strong></td>
          <td>
            <div class="product-cell">
              <span class="product-cell-name">${p.name}</span>
              <span class="product-cell-sub">${p.packSize || ''} • Cost: ₹${p.purchasePrice}</span>
            </div>
          </td>
          <td><span class="badge badge-neutral">${p.category}</span></td>
          <td class="text-right">${p.openingStock}</td>
          <td class="text-right" style="color:var(--success); font-weight:600;">+${p.purchased || 0}</td>
          <td class="text-right" style="color:var(--primary); font-weight:600;">-${p.sold || 0}</td>
          <td class="text-right" style="color:var(--danger);">${p.damaged || 0}</td>
          <td class="text-right">
            <strong style="font-size:14px; color:${p.currentStock <= p.reorderLevel ? 'var(--danger)' : 'var(--text-main)'};">
              ${p.currentStock} ${p.unit}
            </strong>
          </td>
          <td class="text-right" style="color:var(--text-muted);">${p.reorderLevel} ${p.unit}</td>
          <td class="text-right"><strong>${window.formatINR(p.stockValueCost)}</strong></td>
          <td>${badgeHtml}</td>
          <td class="text-right">
            <button class="btn btn-secondary btn-sm" onclick="window.openAdjustModalForProduct('${p.id}')" title="Adjust Damage/Audit" style="padding:4px 8px; font-size:11px;">
              Adjust
            </button>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('inventoryCountDisplay').textContent = `Showing ${startIndex + 1} to ${Math.min(startIndex + itemsPerPage, totalCount)} of ${totalCount} products`;
    renderPagination(totalCount);
  }

  function renderPagination(totalCount) {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    const container = document.getElementById('inventoryPagination');
    if (!container || totalPages <= 1) {
      if (container) container.innerHTML = '';
      return;
    }

    let html = `
      <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="window.setInventoryPage(${currentPage - 1})">Prev</button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="window.setInventoryPage(${i})">${i}</button>
      `;
    }

    html += `
      <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''} onclick="window.setInventoryPage(${currentPage + 1})">Next</button>
    `;

    container.innerHTML = html;
  }

  window.setInventoryPage = function (page) {
    currentPage = page;
    renderInventoryTable();
  };

  // Stock Adjustment Modal
  function setupAdjustModal() {
    document.getElementById('btnOpenAdjustStockModal')?.addEventListener('click', () => openAdjustModalForProduct());
    document.getElementById('btnSubmitStockAdjust')?.addEventListener('click', handleSubmitAdjust);
  }

  window.openAdjustModalForProduct = function (productId = null) {
    const select = document.getElementById('adjustProductSelect');
    const products = window.dataStore.getProducts();

    select.innerHTML = '<option value="">-- Choose Product to Adjust --</option>' +
      products.map(p => `<option value="${p.id}" ${p.id === productId ? 'selected' : ''}>${p.name} (${p.id})</option>`).join('');

    document.getElementById('adjustQty').value = 5;
    document.getElementById('adjustNotes').value = '';
    window.openModal('adjustStockModal');
  };

  function handleSubmitAdjust() {
    const prodId = document.getElementById('adjustProductSelect').value;
    const type = document.getElementById('adjustTypeSelect').value;
    const qty = Number(document.getElementById('adjustQty').value) || 0;
    const notes = document.getElementById('adjustNotes').value.trim();

    if (!prodId || qty <= 0) {
      window.showToast('Please select a product and valid positive quantity.', 'danger');
      return;
    }

    const updated = window.dataStore.adjustStock(prodId, qty, notes || 'Warehouse Stock Audit', type);
    if (updated) {
      window.closeModal('adjustStockModal');
      window.showToast(`Stock updated for ${updated.name}.`, 'success');
      renderValuationStats();
      renderInventoryTable();
    }
  }

  function exportCSV() {
    const inventory = window.dataStore.getInventory();
    let csv = 'Product ID,Product Name,Category,Purchase Cost,Selling Price,Opening,Purchased,Sold,Damaged,Current Stock,Reorder Level,Stock Value,Status\n';
    inventory.forEach(p => {
      csv += `"${p.id}","${p.name}","${p.category}",${p.purchasePrice},${p.sellingPrice},${p.openingStock},${p.purchased || 0},${p.sold || 0},${p.damaged || 0},${p.currentStock},${p.reorderLevel},${p.stockValueCost},"${p.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Godown_Inventory_Report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Inventory report exported to CSV.', 'success');
  }
})();
