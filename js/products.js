/**
 * Smart Distribution Platform - Product Catalog Controller
 * SKU CRUD, category filtering, margin calculations, CSV export
 */

(function () {
  let sortField = 'name';
  let sortAsc = true;
  let currentPage = 1;
  const itemsPerPage = 10;

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('products');
    initProducts();
  });

  function initProducts() {
    renderStats();
    renderProductsTable();
    setupEventListeners();

    // Check highlight query param
    const urlParams = new URLSearchParams(window.location.search);
    const highlightId = urlParams.get('highlight');
    if (highlightId) {
      document.getElementById('searchProducts').value = highlightId;
      renderProductsTable();
    }
  }

  function renderStats() {
    const products = window.dataStore.getProducts();
    document.getElementById('statTotalProducts').textContent = `${products.length} SKUs`;

    const categories = new Set(products.map(p => p.category));
    document.getElementById('statTotalCategories').textContent = categories.size;

    let totalMargin = 0;
    products.forEach(p => {
      if (p.sellingPrice > 0) {
        const m = ((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100;
        totalMargin += m;
      }
    });
    const avgMargin = products.length > 0 ? (totalMargin / products.length).toFixed(1) : 25.0;
    document.getElementById('statAvgMargin').textContent = `${avgMargin}%`;
  }

  function setupEventListeners() {
    document.getElementById('searchProducts')?.addEventListener('input', () => {
      currentPage = 1;
      renderProductsTable();
    });

    document.getElementById('filterCategory')?.addEventListener('change', () => {
      currentPage = 1;
      renderProductsTable();
    });

    document.getElementById('btnExportProductsCSV')?.addEventListener('click', exportCSV);

    document.getElementById('btnOpenAddProductModal')?.addEventListener('click', () => openProductModal());
    document.getElementById('btnSaveProduct')?.addEventListener('click', handleSaveProduct);

    // Live margin preview
    const costInput = document.getElementById('formProdCost');
    const sellingInput = document.getElementById('formProdSelling');
    const updatePreview = () => {
      const cost = Number(costInput.value) || 0;
      const selling = Number(sellingInput.value) || 0;
      const profit = Math.max(0, selling - cost);
      const margin = selling > 0 ? ((profit / selling) * 100).toFixed(1) : 0;
      document.getElementById('previewProfitUnit').textContent = window.formatINR(profit);
      document.getElementById('previewMarginPercent').textContent = `${margin}%`;
    };
    costInput?.addEventListener('input', updatePreview);
    sellingInput?.addEventListener('input', updatePreview);

    // Sorting
    document.querySelectorAll('#productsTable th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (sortField === field) sortAsc = !sortAsc;
        else { sortField = field; sortAsc = true; }
        renderProductsTable();
      });
    });
  }

  function renderProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    let products = window.dataStore.getProducts();

    // Search filter
    const search = document.getElementById('searchProducts')?.value.trim().toLowerCase();
    if (search) {
      products = products.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.id.toLowerCase().includes(search) ||
        (p.brand && p.brand.toLowerCase().includes(search)) ||
        (p.barcode && p.barcode.includes(search))
      );
    }

    // Category filter
    const cat = document.getElementById('filterCategory')?.value;
    if (cat) {
      products = products.filter(p => p.category === cat);
    }

    // Sorting
    products.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];
      if (sortField === 'cost') { valA = a.purchasePrice; valB = b.purchasePrice; }
      if (sortField === 'selling') { valA = a.sellingPrice; valB = b.sellingPrice; }
      if (sortField === 'margin') {
        valA = a.sellingPrice > 0 ? (a.sellingPrice - a.purchasePrice) / a.sellingPrice : 0;
        valB = b.sellingPrice > 0 ? (b.sellingPrice - b.purchasePrice) / b.sellingPrice : 0;
      }

      if (valA < valB) return sortAsc ? -1 : 1;
      if (valA > valB) return sortAsc ? 1 : -1;
      return 0;
    });

    const totalCount = products.length;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = products.slice(startIndex, startIndex + itemsPerPage);

    if (paginated.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10">
            <div class="empty-state">
              <div class="empty-state-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="12" y2="12"/></svg>
              </div>
              <div class="empty-state-title">No FMCG Products Found</div>
              <div class="empty-state-desc">Try clearing your filters or add a new product to the catalog.</div>
              <button class="btn btn-primary btn-sm" onclick="window.openProductModal()">+ Add New Product</button>
            </div>
          </td>
        </tr>
      `;
      document.getElementById('productsCountDisplay').textContent = 'Showing 0 products';
      document.getElementById('productsPagination').innerHTML = '';
      return;
    }

    tbody.innerHTML = paginated.map(p => {
      const margin = p.sellingPrice > 0 ? (((p.sellingPrice - p.purchasePrice) / p.sellingPrice) * 100).toFixed(1) : 0;
      return `
        <tr>
          <td><strong style="color:var(--primary);">${p.id}</strong></td>
          <td>
            <div class="product-cell">
              <span class="product-cell-name">${p.name}</span>
              <span class="product-cell-sub">${p.brand} • Barcode: ${p.barcode || '-'}</span>
            </div>
          </td>
          <td><span class="badge badge-neutral">${p.category}</span></td>
          <td>${p.packSize || '-'} (${p.unit})</td>
          <td>${p.hsn || '1905'}</td>
          <td class="text-right">₹${Number(p.purchasePrice).toFixed(2)}</td>
          <td class="text-right"><strong>₹${Number(p.sellingPrice).toFixed(2)}</strong></td>
          <td class="text-right"><strong style="color:var(--success);">${margin}%</strong></td>
          <td><span class="badge badge-info">${p.gstRate}%</span></td>
          <td class="text-right">
            <div class="table-actions">
              <button class="btn-icon-action btn-edit" title="Edit Product" onclick="window.openProductModal('${p.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
              </button>
              <button class="btn-icon-action btn-delete" title="Delete Product" onclick="window.confirmDeleteProduct('${p.id}', '${p.name.replace(/'/g, "\\'")}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    document.getElementById('productsCountDisplay').textContent = `Showing ${startIndex + 1} to ${Math.min(startIndex + itemsPerPage, totalCount)} of ${totalCount} products`;
    renderPagination(totalCount);
  }

  function renderPagination(totalCount) {
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    const container = document.getElementById('productsPagination');
    if (!container || totalPages <= 1) {
      if (container) container.innerHTML = '';
      return;
    }

    let html = `
      <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="window.setProductsPage(${currentPage - 1})">Prev</button>
    `;

    for (let i = 1; i <= totalPages; i++) {
      html += `
        <button class="pagination-btn ${i === currentPage ? 'active' : ''}" onclick="window.setProductsPage(${i})">${i}</button>
      `;
    }

    html += `
      <button class="pagination-btn ${currentPage === totalPages ? 'disabled' : ''} onclick="window.setProductsPage(${currentPage + 1})">Next</button>
    `;

    container.innerHTML = html;
  }

  window.setProductsPage = function (page) {
    currentPage = page;
    renderProductsTable();
  };

  // Add / Edit Modal
  window.openProductModal = function (productId = null) {
    const titleEl = document.getElementById('productModalTitle');
    const form = document.getElementById('productForm');
    form.reset();

    if (productId) {
      const p = window.dataStore.getProductById(productId);
      if (!p) return;
      titleEl.textContent = `Edit Product (${p.id})`;
      document.getElementById('editProductId').value = p.id;
      document.getElementById('formProdName').value = p.name;
      document.getElementById('formProdBrand').value = p.brand;
      document.getElementById('formProdCategory').value = p.category;
      document.getElementById('formProdPack').value = p.packSize;
      document.getElementById('formProdUnit').value = p.unit;
      document.getElementById('formProdHsn').value = p.hsn;
      document.getElementById('formProdCost').value = p.purchasePrice;
      document.getElementById('formProdSelling').value = p.sellingPrice;
      document.getElementById('formProdMrp').value = p.mrp || '';
      document.getElementById('formProdGst').value = p.gstRate;
      document.getElementById('formProdOpening').value = p.openingStock;
      document.getElementById('formProdReorder').value = p.reorderLevel;
    } else {
      titleEl.textContent = 'Add New FMCG Product';
      document.getElementById('editProductId').value = '';
    }

    window.openModal('productFormModal');
  };

  function handleSaveProduct() {
    const editId = document.getElementById('editProductId').value;
    const name = document.getElementById('formProdName').value.trim();
    const brand = document.getElementById('formProdBrand').value.trim();
    const category = document.getElementById('formProdCategory').value;
    const pack = document.getElementById('formProdPack').value.trim();
    const unit = document.getElementById('formProdUnit').value;
    const hsn = document.getElementById('formProdHsn').value.trim();
    const cost = Number(document.getElementById('formProdCost').value) || 0;
    const selling = Number(document.getElementById('formProdSelling').value) || 0;
    const mrp = Number(document.getElementById('formProdMrp').value) || selling * 1.15;
    const gstRate = Number(document.getElementById('formProdGst').value) || 5;
    const openingStock = Number(document.getElementById('formProdOpening').value) || 0;
    const reorderLevel = Number(document.getElementById('formProdReorder').value) || 50;

    if (!name || cost <= 0 || selling <= 0) {
      window.showToast('Please provide valid product name, purchase cost, and selling price.', 'danger');
      return;
    }

    if (editId) {
      window.dataStore.updateProduct(editId, {
        name, brand, category, packSize: pack, unit, hsn,
        purchasePrice: cost, sellingPrice: selling, mrp,
        gstRate, openingStock, reorderLevel
      });
      window.showToast(`Product ${editId} updated successfully!`, 'success');
    } else {
      const added = window.dataStore.addProduct({
        name, brand, category, packSize: pack, unit, hsn,
        purchasePrice: cost, sellingPrice: selling, mrp,
        gstRate, openingStock, reorderLevel
      });
      window.showToast(`Product "${added.name}" added to catalog (${added.id})!`, 'success');
    }

    window.closeModal('productFormModal');
    renderStats();
    renderProductsTable();
  }

  window.confirmDeleteProduct = function (id, name) {
    if (confirm(`Are you sure you want to remove "${name}" (${id}) from the catalog?`)) {
      window.dataStore.deleteProduct(id);
      window.showToast(`Product ${id} removed.`, 'info');
      renderStats();
      renderProductsTable();
    }
  };

  function exportCSV() {
    const products = window.dataStore.getProducts();
    let csv = 'Product ID,Name,Brand,Category,Pack Size,Unit,HSN,Purchase Price,Selling Price,MRP,GST Rate,Reorder Level\n';
    products.forEach(p => {
      csv += `"${p.id}","${p.name}","${p.brand}","${p.category}","${p.packSize}","${p.unit}","${p.hsn}",${p.purchasePrice},${p.sellingPrice},${p.mrp || 0},${p.gstRate},${p.reorderLevel}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Products_Catalog_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Product catalog exported to CSV.', 'success');
  }
})();
