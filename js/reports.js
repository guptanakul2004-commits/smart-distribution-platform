/**
 * Smart Distribution Platform - Reports & Statements Controller
 * P&L calculation, GST reconciliation, stock valuation, territory analysis, CSV export
 */

(function () {
  let currentReportData = [];

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('reports');
    initReports();
  });

  function initReports() {
    renderCurrentReport();

    document.getElementById('reportTypeSelect')?.addEventListener('change', renderCurrentReport);
    document.getElementById('reportPeriodSelect')?.addEventListener('change', renderCurrentReport);
    document.getElementById('btnExportReportCSV')?.addEventListener('click', exportReportCSV);
  }

  function renderCurrentReport() {
    const type = document.getElementById('reportTypeSelect')?.value || 'pnl';
    const container = document.getElementById('reportContentArea');
    if (!container) return;

    if (type === 'pnl') renderPnLReport(container);
    else if (type === 'sales') renderSalesReport(container);
    else if (type === 'purchases') renderPurchasesReport(container);
    else if (type === 'inventory') renderInventoryReport(container);
    else if (type === 'retailers') renderRetailersReport(container);
    else if (type === 'gst') renderGstReport(container);
  }

  // 1. Profit & Loss Statement (Sales - COGS = Gross Profit - Operating Expenses = Net Profit)
  function renderPnLReport(container) {
    const kpis = window.dataStore.getDashboardKPIs();
    const expenses = window.dataStore.getExpenses();

    // Group expenses by category
    const expMap = {};
    expenses.forEach(e => {
      expMap[e.category] = (expMap[e.category] || 0) + (Number(e.amount) || 0);
    });

    let expenseRows = Object.keys(expMap).map(cat => `
      <tr>
        <td style="padding-left:32px;">${cat} Operating Cost</td>
        <td class="text-right" style="color:var(--text-muted);">${window.formatINR(expMap[cat])}</td>
      </tr>
    `).join('');

    const cogs = Math.max(0, kpis.totalSales - kpis.grossProfit);
    const grossMargin = kpis.totalSales > 0 ? ((kpis.grossProfit / kpis.totalSales) * 100).toFixed(1) : 25;
    const netMargin = kpis.totalSales > 0 ? ((kpis.netProfit / kpis.totalSales) * 100).toFixed(1) : 18;

    container.innerHTML = `
      <div class="table-toolbar">
        <h3 class="card-title">Comprehensive Profit & Loss Statement</h3>
        <span class="badge badge-success">Accrual Method</span>
      </div>
      <div class="table-responsive" style="padding:16px 24px;">
        <table class="data-table" style="max-width:850px; margin:0 auto; border:1px solid var(--border);">
          <tbody>
            <tr style="background:#f8fafc;">
              <td><strong style="font-size:15px;">I. Operating Revenue (Distributor Sales)</strong></td>
              <td class="text-right"><strong style="font-size:15px; color:var(--primary);">${window.formatINR(kpis.totalSales)}</strong></td>
            </tr>
            <tr>
              <td style="padding-left:32px;">Cost of Goods Sold (COGS - Factory Inbound Purchase Cost)</td>
              <td class="text-right" style="color:var(--danger);">-${window.formatINR(cogs)}</td>
            </tr>
            <tr style="background:#f1f5f9; font-weight:700;">
              <td><strong>GROSS PROFIT (Sales - COGS) [${grossMargin}% Margin]</strong></td>
              <td class="text-right" style="color:var(--success); font-size:16px;"><strong>${window.formatINR(kpis.grossProfit)}</strong></td>
            </tr>

            <tr style="background:#f8fafc;">
              <td colspan="2"><strong style="font-size:15px;">II. Godown & Logistics Operating Expenses</strong></td>
            </tr>
            ${expenseRows}
            <tr style="font-weight:600;">
              <td style="padding-left:32px;">Total Operating Overheads</td>
              <td class="text-right" style="color:var(--danger);">-${window.formatINR(kpis.totalExpenses)}</td>
            </tr>

            <tr style="background:#eff6ff; border-top:3px solid var(--primary); font-size:17px; font-weight:800;">
              <td><strong>NET BUSINESS PROFIT (EBITDA) [${netMargin}% Net Margin]</strong></td>
              <td class="text-right" style="color:var(--primary); font-size:18px;"><strong>${window.formatINR(kpis.netProfit)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;

    currentReportData = [
      { Metric: 'Sales Revenue', Amount: kpis.totalSales },
      { Metric: 'Cost of Goods Sold', Amount: -cogs },
      { Metric: 'Gross Profit', Amount: kpis.grossProfit },
      { Metric: 'Operating Expenses', Amount: -kpis.totalExpenses },
      { Metric: 'Net Business Profit', Amount: kpis.netProfit }
    ];
  }

  // 2. Sales Report
  function renderSalesReport(container) {
    const sales = window.dataStore.getSales();
    let rows = sales.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${s.invoiceNumber}</strong></td>
        <td>${s.date}</td>
        <td>${s.retailerName}</td>
        <td><span class="badge badge-neutral">${s.area}</span></td>
        <td class="text-right">${window.formatINR(s.subtotal)}</td>
        <td class="text-right">${window.formatINR(s.discount || 0)}</td>
        <td class="text-right">${window.formatINR((s.cgst || 0) + (s.sgst || 0))}</td>
        <td class="text-right"><strong>${window.formatINR(s.grandTotal)}</strong></td>
        <td><span class="badge ${s.status === 'paid' ? 'badge-success' : 'badge-warning'}">${s.status.toUpperCase()}</span></td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="table-toolbar">
        <h3 class="card-title">Territory Sales & Dispatch Register</h3>
        <span class="badge badge-neutral">${sales.length} Invoices</span>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Invoice #</th>
              <th>Date</th>
              <th>Retailer Name</th>
              <th>Territory</th>
              <th class="text-right">Taxable</th>
              <th class="text-right">Trade Disc</th>
              <th class="text-right">GST Total</th>
              <th class="text-right">Grand Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;

    currentReportData = sales;
  }

  // 3. Purchases Report
  function renderPurchasesReport(container) {
    const purchases = window.dataStore.getPurchases();
    let rows = purchases.map((p, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${p.invoiceNumber}</strong></td>
        <td>${p.invoiceDate}</td>
        <td>${p.supplierName}</td>
        <td class="text-right">${p.itemsCount || (p.items ? p.items.length : 0)}</td>
        <td class="text-right">${window.formatINR(p.subtotal)}</td>
        <td class="text-right">${window.formatINR((p.cgst || 0) + (p.sgst || 0))}</td>
        <td class="text-right"><strong>${window.formatINR(p.grandTotal)}</strong></td>
        <td><span class="badge ${p.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}">${p.paymentStatus.toUpperCase()}</span></td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="table-toolbar">
        <h3 class="card-title">Inbound Factory Purchases Register</h3>
        <span class="badge badge-neutral">${purchases.length} Factory Bills</span>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Bill #</th>
              <th>Bill Date</th>
              <th>Manufacturer</th>
              <th class="text-right">SKUs</th>
              <th class="text-right">Subtotal</th>
              <th class="text-right">Input Tax</th>
              <th class="text-right">Grand Total</th>
              <th>Payment Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;

    currentReportData = purchases;
  }

  // 4. Inventory Valuation Report
  function renderInventoryReport(container) {
    const inventory = window.dataStore.getInventory();
    let rows = inventory.map((p, idx) => `
      <tr>
        <td>${p.id}</td>
        <td><strong>${p.name}</strong></td>
        <td>${p.category}</td>
        <td class="text-right">${p.currentStock} ${p.unit}</td>
        <td class="text-right">₹${p.purchasePrice}</td>
        <td class="text-right">₹${p.sellingPrice}</td>
        <td class="text-right"><strong>${window.formatINR(p.stockValueCost)}</strong></td>
        <td class="text-right" style="color:var(--primary); font-weight:700;">${window.formatINR(p.stockValueRetail)}</td>
        <td>
          <span class="badge ${p.status === 'healthy' ? 'badge-success' : (p.status === 'low' ? 'badge-warning' : 'badge-danger')}">
            ${p.status.toUpperCase()}
          </span>
        </td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="table-toolbar">
        <h3 class="card-title">Godown Inventory Valuation & Reorder Report</h3>
        <span class="badge badge-neutral">${inventory.length} SKUs</span>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Category</th>
              <th class="text-right">Closing Stock</th>
              <th class="text-right">Cost Price</th>
              <th class="text-right">Selling Price</th>
              <th class="text-right">Valuation (Cost)</th>
              <th class="text-right">Market Realizable</th>
              <th>Stock Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;

    currentReportData = inventory;
  }

  // 5. Retailers & Aging Report
  function renderRetailersReport(container) {
    const retailers = window.dataStore.getRetailers();
    let rows = retailers.map(r => `
      <tr>
        <td><strong>${r.id}</strong></td>
        <td><strong>${r.shopName}</strong></td>
        <td>${r.area}</td>
        <td>${r.phone}</td>
        <td class="text-right">${window.formatINR(r.totalPurchases)}</td>
        <td class="text-right" style="color:var(--success);">${window.formatINR(r.totalPaid)}</td>
        <td class="text-right"><strong style="color:${r.outstanding > 0 ? 'var(--danger)' : 'var(--success)'};">${window.formatINR(r.outstanding)}</strong></td>
        <td>${window.formatINR(r.creditLimit)}</td>
        <td>${r.lastPurchase || '-'}</td>
      </tr>
    `).join('');

    container.innerHTML = `
      <div class="table-toolbar">
        <h3 class="card-title">Retailer Sales Performance & Market Credit Aging</h3>
        <span class="badge badge-neutral">${retailers.length} Retailers</span>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Shop Name</th>
              <th>Territory</th>
              <th>Mobile</th>
              <th class="text-right">Total Purchased</th>
              <th class="text-right">Total Collected</th>
              <th class="text-right">Balance Due</th>
              <th>Credit Limit</th>
              <th>Last Billed</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    `;

    currentReportData = retailers;
  }

  // 6. GST Tax Reconciliation
  function renderGstReport(container) {
    const sales = window.dataStore.getSales();
    const purchases = window.dataStore.getPurchases();

    let outputCgst = 0, outputSgst = 0;
    sales.forEach(s => {
      outputCgst += (Number(s.cgst) || 0);
      outputSgst += (Number(s.sgst) || 0);
    });
    const totalOutputGst = outputCgst + outputSgst;

    let inputCgst = 0, inputSgst = 0;
    purchases.forEach(p => {
      inputCgst += (Number(p.cgst) || 0);
      inputSgst += (Number(p.sgst) || 0);
    });
    const totalInputTaxCredit = inputCgst + inputSgst;

    const netTaxPayable = Math.max(0, totalOutputGst - totalInputTaxCredit);

    container.innerHTML = `
      <div class="table-toolbar">
        <h3 class="card-title">GST Tax Summary (GSTR-3B Reconciliation)</h3>
        <span class="badge badge-info">Tax Period: Oct 2026</span>
      </div>
      <div class="table-responsive" style="padding:16px 24px;">
        <table class="data-table" style="max-width:800px; margin:0 auto; border:1px solid var(--border);">
          <tbody>
            <tr style="background:#f8fafc;">
              <td><strong style="font-size:15px;">A. Output GST Liability (Retailer Invoices)</strong></td>
              <td class="text-right"><strong style="font-size:15px; color:var(--text-main);">${window.formatINR(totalOutputGst)}</strong></td>
            </tr>
            <tr>
              <td style="padding-left:32px;">Central GST (CGST) Output</td>
              <td class="text-right">${window.formatINR(outputCgst)}</td>
            </tr>
            <tr>
              <td style="padding-left:32px;">State GST (SGST) Output</td>
              <td class="text-right">${window.formatINR(outputSgst)}</td>
            </tr>

            <tr style="background:#f8fafc;">
              <td><strong style="font-size:15px;">B. Eligible Input Tax Credit (ITC - Factory Purchase Bills)</strong></td>
              <td class="text-right"><strong style="font-size:15px; color:var(--success);">${window.formatINR(totalInputTaxCredit)}</strong></td>
            </tr>
            <tr>
              <td style="padding-left:32px;">Central GST (CGST) ITC</td>
              <td class="text-right">${window.formatINR(inputCgst)}</td>
            </tr>
            <tr>
              <td style="padding-left:32px;">State GST (SGST) ITC</td>
              <td class="text-right">${window.formatINR(inputSgst)}</td>
            </tr>

            <tr style="background:#eff6ff; border-top:3px solid var(--primary); font-size:16px; font-weight:800;">
              <td><strong>NET GST PAYABLE (Output Liability - Input Tax Credit)</strong></td>
              <td class="text-right" style="color:var(--primary); font-size:18px;"><strong>${window.formatINR(netTaxPayable)}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    `;

    currentReportData = [
      { Category: 'Output GST Total', Amount: totalOutputGst },
      { Category: 'Output CGST', Amount: outputCgst },
      { Category: 'Output SGST', Amount: outputSgst },
      { Category: 'Input Tax Credit Total', Amount: totalInputTaxCredit },
      { Category: 'Input CGST', Amount: inputCgst },
      { Category: 'Input SGST', Amount: inputSgst },
      { Category: 'Net GST Payable', Amount: netTaxPayable }
    ];
  }

  function exportReportCSV() {
    if (!currentReportData || currentReportData.length === 0) {
      window.showToast('No report data available to export.', 'warning');
      return;
    }

    const type = document.getElementById('reportTypeSelect')?.value || 'report';
    const keys = Object.keys(currentReportData[0]);
    let csv = keys.join(',') + '\n';

    currentReportData.forEach(row => {
      const line = keys.map(k => {
        let val = row[k];
        if (typeof val === 'string') return `"${val.replace(/"/g, '""')}"`;
        return val;
      }).join(',');
      csv += line + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Distributor_${type.toUpperCase()}_Report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast(`Exported ${type.toUpperCase()} report to CSV.`, 'success');
  }
})();
