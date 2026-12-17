/**
 * Smart Distribution Platform - Analytics Controller
 * Unit margins, Pareto 80/20 analysis, dead stock detection, overhead charts
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('analytics');
    initAnalytics();
  });

  function initAnalytics() {
    renderCharts();
    renderTopRetailers();
    renderTopDebtors();
    renderSlowMovingProducts();
  }

  function renderCharts() {
    if (typeof Chart === 'undefined') return;

    // 1. Profitability per Unit Chart (Top 6 most profitable products)
    const ctxProf = document.getElementById('profitabilityChart')?.getContext('2d');
    if (ctxProf) {
      const products = window.dataStore.getProducts();
      const sorted = [...products].sort((a, b) => (b.sellingPrice - b.purchasePrice) - (a.sellingPrice - a.purchasePrice)).slice(0, 6);

      new Chart(ctxProf, {
        type: 'bar',
        data: {
          labels: sorted.map(p => p.name.length > 18 ? p.name.substring(0, 16) + '...' : p.name),
          datasets: [
            {
              label: 'Purchase Cost (₹)',
              data: sorted.map(p => p.purchasePrice),
              backgroundColor: 'rgba(100, 116, 139, 0.7)',
              borderRadius: 4
            },
            {
              label: 'Gross Profit per Unit (₹)',
              data: sorted.map(p => p.sellingPrice - p.purchasePrice),
              backgroundColor: 'rgba(16, 185, 129, 0.85)',
              borderRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { stacked: true },
            y: { stacked: true, beginAtZero: true }
          }
        }
      });
    }

    // 2. Operating Expenses Pie Chart
    const ctxExp = document.getElementById('expensesPieChart')?.getContext('2d');
    if (ctxExp) {
      const expenses = window.dataStore.getExpenses();
      const catMap = {};
      expenses.forEach(e => {
        catMap[e.category] = (catMap[e.category] || 0) + (Number(e.amount) || 0);
      });

      const labels = Object.keys(catMap);
      const data = Object.values(catMap);

      new Chart(ctxExp, {
        type: 'doughnut',
        data: {
          labels: labels.length > 0 ? labels : ['Warehouse Rent', 'Fuel', 'Salary', 'Power', 'Packaging'],
          datasets: [{
            data: data.length > 0 ? data : [18000, 2450, 14000, 4850, 3200],
            backgroundColor: [
              '#2563eb',
              '#0ea5e9',
              '#8b5cf6',
              '#f59e0b',
              '#10b981',
              '#ec4899',
              '#64748b'
            ]
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'right' } }
        }
      });
    }
  }

  function renderTopRetailers() {
    const tbody = document.getElementById('topRetailersTbody');
    if (!tbody) return;

    const retailers = window.dataStore.getRetailers();
    const sorted = [...retailers].sort((a, b) => (b.totalPurchases || 0) - (a.totalPurchases || 0)).slice(0, 5);

    tbody.innerHTML = sorted.map((r, idx) => `
      <tr onclick="window.location.href='retailers.html?id=${r.id}'" style="cursor: pointer;">
        <td><strong>#${idx + 1}</strong></td>
        <td><strong>${r.shopName}</strong></td>
        <td><span class="badge badge-neutral">${r.area}</span></td>
        <td class="text-right"><strong>${window.formatINR(r.totalPurchases)}</strong></td>
        <td class="text-right" style="color:${r.outstanding > 0 ? 'var(--danger)' : 'var(--success)'};">${window.formatINR(r.outstanding)}</td>
      </tr>
    `).join('');
  }

  function renderTopDebtors() {
    const tbody = document.getElementById('topDebtorsTbody');
    if (!tbody) return;

    const retailers = window.dataStore.getRetailers();
    const sorted = [...retailers]
      .filter(r => r.outstanding > 0)
      .sort((a, b) => b.outstanding - a.outstanding)
      .slice(0, 5);

    if (sorted.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:18px;">No outstanding retailer debt! All accounts clear.</td></tr>';
      return;
    }

    tbody.innerHTML = sorted.map(r => `
      <tr>
        <td><strong>${r.shopName}</strong> <span style="font-size:11px; color:#64748b;">(${r.area})</span></td>
        <td>${r.owner} • ${r.phone}</td>
        <td>${window.formatINR(r.creditLimit)}</td>
        <td class="text-right"><strong style="color:var(--danger); font-size:14px;">${window.formatINR(r.outstanding)}</strong></td>
        <td>
          <a href="retailers.html?id=${r.id}" class="btn btn-secondary btn-sm" style="padding:2px 8px; font-size:11px;">
            Ledger &rarr;
          </a>
        </td>
      </tr>
    `).join('');
  }

  function renderSlowMovingProducts() {
    const tbody = document.getElementById('slowMovingTbody');
    if (!tbody) return;

    const inventory = window.dataStore.getInventory();
    // Sort by lowest sold with highest stock value
    const slow = [...inventory]
      .filter(p => p.currentStock > 30)
      .sort((a, b) => (a.sold || 0) - (b.sold || 0))
      .slice(0, 5);

    tbody.innerHTML = slow.map(p => {
      const lockedCapital = p.currentStock * p.purchasePrice;
      return `
        <tr>
          <td><strong style="color:var(--primary);">${p.id}</strong></td>
          <td><strong>${p.name}</strong></td>
          <td><span class="badge badge-neutral">${p.category}</span></td>
          <td class="text-right">${p.currentStock} ${p.unit}</td>
          <td class="text-right" style="color:var(--text-muted);">${p.sold} ${p.unit}</td>
          <td class="text-right"><strong style="color:var(--warning-hover);">${window.formatINR(lockedCapital)}</strong></td>
          <td>
            <span class="badge badge-warning">Bundle offer / Retailer incentive</span>
          </td>
        </tr>
      `;
    }).join('');
  }
})();
