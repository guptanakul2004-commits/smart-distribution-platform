/**
 * Smart Distribution Platform - Dashboard Controller
 * KPI metrics, Chart.js data visualizations, insights feed, and activity tables
 */

(function () {
  let charts = {};

  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('dashboard');
    renderDashboardKPIs();
    renderInsights();
    initCharts();
    renderRecentTables();
  });

  function renderDashboardKPIs() {
    const kpis = window.dataStore.getDashboardKPIs();

    document.getElementById('kpiTotalSales').textContent = window.formatINR(kpis.totalSales);
    document.getElementById('kpiTotalPurchases').textContent = window.formatINR(kpis.totalPurchases);
    document.getElementById('kpiGrossProfit').textContent = window.formatINR(kpis.grossProfit);
    document.getElementById('kpiInventoryValue').textContent = window.formatINR(kpis.inventoryValue);
    document.getElementById('kpiOutstanding').textContent = window.formatINR(kpis.totalOutstanding);
    document.getElementById('kpiRetailersCount').textContent = kpis.totalRetailers;
    document.getElementById('kpiLowStock').textContent = kpis.lowStockCount;
    document.getElementById('kpiTodaysSales').textContent = window.formatINR(kpis.todaysSales);

    // Margin percentage
    const margin = kpis.totalSales > 0 ? ((kpis.grossProfit / kpis.totalSales) * 100).toFixed(1) : '25.0';
    document.getElementById('kpiProfitMargin').textContent = `${margin}% margin`;

    // Low Stock Alert Banner
    const lowStockBanner = document.getElementById('lowStockBanner');
    if (kpis.lowStockCount > 0) {
      const inventory = window.dataStore.getInventory();
      const lowItems = inventory.filter(p => p.status === 'critical' || p.status === 'low');
      const topAlert = lowItems[0] || { name: 'FMCG Items', currentStock: 12, unit: 'pkts', reorderLevel: 50 };

      document.getElementById('lowStockTitle').textContent = `Low Stock Warning: ${kpis.lowStockCount} Products Need Restocking`;
      document.getElementById('lowStockDesc').textContent = `"${topAlert.name}" has only ${topAlert.currentStock} ${topAlert.unit}s remaining (Reorder level: ${topAlert.reorderLevel}).`;
      lowStockBanner.style.display = 'flex';
    } else {
      lowStockBanner.style.display = 'none';
    }
  }

  function renderInsights() {
    const container = document.getElementById('insightsGrid');
    if (!container) return;

    const insights = window.dataStore.getBusinessInsights();
    container.innerHTML = insights.map(item => `
      <div class="insight-card insight-${item.type}">
        <div class="insight-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${getInsightIconSvg(item.icon)}
          </svg>
        </div>
        <div class="insight-content">
          <span class="insight-badge">${item.badge}</span>
          <div class="insight-title-text">${item.title}</div>
          <div class="insight-desc">${item.description}</div>
        </div>
      </div>
    `).join('');
  }

  function getInsightIconSvg(name) {
    if (name === 'award') return '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>';
    if (name === 'alert-triangle') return '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" x2="12" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/>';
    if (name === 'credit-card') return '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>';
    if (name === 'pie-chart') return '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>';
    return '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>';
  }

  function initCharts() {
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not loaded. Skipping chart rendering.');
      return;
    }

    // Chart.js global options
    Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    Chart.defaults.color = '#64748b';

    // 1. Sales Trend (Line/Bar comparison)
    const ctxTrend = document.getElementById('salesTrendChart')?.getContext('2d');
    if (ctxTrend) {
      charts.trend = new Chart(ctxTrend, {
        type: 'bar',
        data: {
          labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
          datasets: [
            {
              type: 'bar',
              label: 'Sales Revenue',
              data: [820000, 940000, 1050000, 1120000, 1190000, 1245680],
              backgroundColor: 'rgba(37, 99, 235, 0.85)',
              borderRadius: 6
            },
            {
              type: 'bar',
              label: 'Purchases (Cost)',
              data: [580000, 660000, 720000, 780000, 810000, 845200],
              backgroundColor: 'rgba(139, 92, 246, 0.75)',
              borderRadius: 6
            },
            {
              type: 'line',
              label: 'Gross Profit',
              data: [240000, 280000, 330000, 340000, 380000, 400480],
              borderColor: '#10b981',
              backgroundColor: '#10b981',
              borderWidth: 3,
              tension: 0.3,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', align: 'end' },
            tooltip: {
              callbacks: {
                label: function (ctx) {
                  return ctx.dataset.label + ': ' + window.formatINR(ctx.raw);
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function (val) {
                  return '₹' + (val / 100000).toFixed(1) + 'L';
                }
              }
            }
          }
        }
      });
    }

    // 2. Sales by Area
    const ctxArea = document.getElementById('salesByAreaChart')?.getContext('2d');
    if (ctxArea) {
      charts.area = new Chart(ctxArea, {
        type: 'doughnut',
        data: {
          labels: ['Orai Hub', 'Jalaun', 'Jhansi', 'Konch', 'Rath', 'Kalpi'],
          datasets: [{
            data: [480000, 245000, 290000, 115000, 85000, 30680],
            backgroundColor: [
              '#2563eb',
              '#0ea5e9',
              '#8b5cf6',
              '#10b981',
              '#f59e0b',
              '#94a3b8'
            ]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { position: 'right' }
          }
        }
      });
    }

    // 3. Top Products
    const ctxTop = document.getElementById('topProductsChart')?.getContext('2d');
    if (ctxTop) {
      const inventory = window.dataStore.getInventory();
      const topItems = [...inventory].sort((a, b) => b.sold - a.sold).slice(0, 5);

      charts.topProducts = new Chart(ctxTop, {
        type: 'bar',
        data: {
          labels: topItems.map(p => p.name.length > 18 ? p.name.substring(0, 16) + '...' : p.name),
          datasets: [{
            label: 'Units Sold',
            data: topItems.map(p => p.sold),
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 4
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { beginAtZero: true } }
        }
      });
    }

    // 4. Payment Status Breakdown
    const ctxPay = document.getElementById('paymentStatusChart')?.getContext('2d');
    if (ctxPay) {
      const sales = window.dataStore.getSales();
      const counts = { paid: 0, partial: 0, pending: 0 };
      sales.forEach(s => {
        if (s.status === 'paid') counts.paid++;
        else if (s.status === 'partial') counts.partial++;
        else counts.pending++;
      });

      charts.payment = new Chart(ctxPay, {
        type: 'pie',
        data: {
          labels: ['Fully Paid', 'Partially Paid', 'Pending Credit'],
          datasets: [{
            data: [counts.paid || 3, counts.partial || 2, counts.pending || 1],
            backgroundColor: ['#10b981', '#0ea5e9', '#f59e0b']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }

    // 5. Inventory Health Breakdown
    const ctxInv = document.getElementById('inventoryHealthChart')?.getContext('2d');
    if (ctxInv) {
      const inventory = window.dataStore.getInventory();
      let healthy = 0, low = 0, critical = 0, out = 0;
      inventory.forEach(p => {
        if (p.status === 'healthy') healthy++;
        else if (p.status === 'low') low++;
        else if (p.status === 'critical') critical++;
        else out++;
      });

      charts.invHealth = new Chart(ctxInv, {
        type: 'doughnut',
        data: {
          labels: ['Healthy Stock', 'Low Stock', 'Critical', 'Out of Stock'],
          datasets: [{
            data: [healthy, low, critical, out],
            backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#cbd5e1']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }
  }

  function renderRecentTables() {
    // Recent Sales
    const sales = window.dataStore.getSales().slice(0, 5);
    const salesTbody = document.getElementById('recentSalesTbody');
    if (salesTbody) {
      salesTbody.innerHTML = sales.map(s => `
        <tr onclick="window.location.href='sales.html?inv=${s.invoiceNumber}'" style="cursor: pointer;">
          <td><strong style="color:var(--primary);">${s.invoiceNumber}</strong></td>
          <td>
            <div class="retailer-cell">
              <span class="retailer-cell-shop">${s.retailerName}</span>
              <span class="retailer-cell-owner">${s.area}</span>
            </div>
          </td>
          <td>${s.date}</td>
          <td class="text-right"><strong>${window.formatINR(s.grandTotal)}</strong></td>
          <td>
            <span class="badge ${s.status === 'paid' ? 'badge-success' : (s.status === 'partial' ? 'badge-info' : 'badge-warning')}">
              ${s.status.toUpperCase()}
            </span>
          </td>
        </tr>
      `).join('');
    }

    // Recent Purchases
    const purchases = window.dataStore.getPurchases().slice(0, 5);
    const purTbody = document.getElementById('recentPurchasesTbody');
    if (purTbody) {
      purTbody.innerHTML = purchases.map(p => `
        <tr onclick="window.location.href='purchases.html?inv=${p.invoiceNumber}'" style="cursor: pointer;">
          <td><strong style="color:var(--primary);">${p.invoiceNumber}</strong></td>
          <td>
            <div class="retailer-cell">
              <span class="retailer-cell-shop">${p.supplierName}</span>
              <span class="retailer-cell-owner">${p.itemsCount || p.items?.length || 0} Line Items</span>
            </div>
          </td>
          <td>${p.invoiceDate}</td>
          <td class="text-right"><strong>${window.formatINR(p.grandTotal)}</strong></td>
          <td>
            <span class="badge ${p.paymentStatus === 'paid' ? 'badge-success' : (p.paymentStatus === 'partial' ? 'badge-info' : 'badge-warning')}">
              ${p.paymentStatus.toUpperCase()}
            </span>
          </td>
        </tr>
      `).join('');
    }
  }
})();
