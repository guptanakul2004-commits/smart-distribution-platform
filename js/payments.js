/**
 * Smart Distribution Platform - Payments & Expenses Controller
 * Voucher recording, inflow/outflow reconciliation, operating cost tracking, CSV export
 */

(function () {
  document.addEventListener('DOMContentLoaded', () => {
    window.initApp('payments');
    initPayments();
  });

  function initPayments() {
    renderKPIs();
    renderPaymentsTable();
    renderExpensesTable();
    setupEventListeners();
  }

  function renderKPIs() {
    const payments = window.dataStore.getPayments();
    const expenses = window.dataStore.getExpenses();

    let inflow = 0;
    let outflow = 0;
    payments.forEach(p => {
      if (p.partyType === 'retailer') inflow += Number(p.amount) || 0;
      else if (p.partyType === 'supplier') outflow += Number(p.amount) || 0;
    });

    const totalExp = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    const netCash = inflow - outflow - totalExp;

    document.getElementById('statTotalInflow').textContent = window.formatINR(inflow);
    document.getElementById('statTotalOutflow').textContent = window.formatINR(outflow);
    document.getElementById('statTotalExpenses').textContent = window.formatINR(totalExp);
    document.getElementById('statNetCash').textContent = window.formatINR(netCash);
  }

  function setupEventListeners() {
    // Tab switching
    const tabPay = document.getElementById('tabBtnPayments');
    const tabExp = document.getElementById('tabBtnExpenses');
    const secPay = document.getElementById('paymentsSection');
    const secExp = document.getElementById('expensesSection');

    tabPay?.addEventListener('click', () => {
      tabPay.className = 'btn btn-primary';
      tabExp.className = 'btn btn-secondary';
      secPay.style.display = 'block';
      secExp.style.display = 'none';
    });

    tabExp?.addEventListener('click', () => {
      tabExp.className = 'btn btn-primary';
      tabPay.className = 'btn btn-secondary';
      secExp.style.display = 'block';
      secPay.style.display = 'none';
    });

    // Filters
    document.getElementById('searchPayments')?.addEventListener('input', renderPaymentsTable);
    document.getElementById('filterPartyType')?.addEventListener('change', renderPaymentsTable);
    document.getElementById('filterPaymentMethod')?.addEventListener('change', renderPaymentsTable);
    document.getElementById('btnExportPaymentsCSV')?.addEventListener('click', exportPaymentsCSV);
    document.getElementById('btnExportExpensesCSV')?.addEventListener('click', exportExpensesCSV);

    // Modal open
    document.getElementById('btnOpenAddPaymentModal')?.addEventListener('click', openPaymentModal);
    document.getElementById('btnOpenAddExpenseModal')?.addEventListener('click', openExpenseModal);

    // Dynamic party select based on flow
    document.getElementById('payFlowType')?.addEventListener('change', updatePartyDropdown);

    document.getElementById('btnSavePayment')?.addEventListener('click', handleSavePayment);
    document.getElementById('btnSaveExpense')?.addEventListener('click', handleSaveExpense);
  }

  function renderPaymentsTable() {
    const tbody = document.getElementById('paymentsTableBody');
    if (!tbody) return;

    let payments = window.dataStore.getPayments();
    const search = document.getElementById('searchPayments')?.value.trim().toLowerCase();
    const flow = document.getElementById('filterPartyType')?.value;
    const method = document.getElementById('filterPaymentMethod')?.value;

    if (search) {
      payments = payments.filter(p => 
        p.partyName.toLowerCase().includes(search) ||
        p.id.toLowerCase().includes(search) ||
        (p.reference && p.reference.toLowerCase().includes(search))
      );
    }

    if (flow) {
      payments = payments.filter(p => p.partyType === flow);
    }

    if (method) {
      payments = payments.filter(p => p.method === method);
    }

    if (payments.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <div class="empty-state-title">No Payment Records Found</div>
              <div class="empty-state-desc">Try clearing filters or record a new transaction voucher.</div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = payments.map(p => {
      const isReceipt = p.partyType === 'retailer';
      const badgeClass = isReceipt ? 'badge-success' : 'badge-primary';
      const amountColor = isReceipt ? 'var(--success)' : 'var(--primary)';
      const flowText = isReceipt ? 'INFLOW (Receipt)' : 'OUTFLOW (Paid)';

      return `
        <tr>
          <td><strong style="color:var(--primary);">${p.id}</strong></td>
          <td>${p.date}</td>
          <td><span class="badge ${badgeClass}">${flowText}</span></td>
          <td><strong>${p.partyName}</strong></td>
          <td><span class="badge badge-neutral">${p.method}</span></td>
          <td style="font-family:monospace; font-size:12px;">${p.reference || '-'}</td>
          <td class="text-right"><strong style="color:${amountColor}; font-size:14px;">${window.formatINR(p.amount)}</strong></td>
          <td style="font-size:12px; color:var(--text-muted);">${p.notes || '-'}</td>
        </tr>
      `;
    }).join('');
  }

  function renderExpensesTable() {
    const tbody = document.getElementById('expensesTableBody');
    if (!tbody) return;

    const expenses = window.dataStore.getExpenses();
    if (expenses.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:18px;">No expenses recorded yet.</td></tr>';
      return;
    }

    tbody.innerHTML = expenses.map(e => `
      <tr>
        <td><strong style="color:var(--warning-hover);">${e.id}</strong></td>
        <td>${e.date}</td>
        <td><span class="badge badge-neutral">${e.category}</span></td>
        <td><strong>${e.paidTo || '-'}</strong></td>
        <td>${e.paymentMethod}</td>
        <td class="text-right" style="color:var(--danger); font-weight:700;">${window.formatINR(e.amount)}</td>
        <td style="font-size:12px; color:var(--text-muted);">${e.notes || '-'}</td>
      </tr>
    `).join('');
  }

  function openPaymentModal() {
    document.getElementById('addPaymentForm').reset();
    document.getElementById('payDate').value = new Date().toISOString().split('T')[0];
    updatePartyDropdown();
    window.openModal('addPaymentModal');
  }

  function updatePartyDropdown() {
    const flow = document.getElementById('payFlowType').value;
    const select = document.getElementById('payPartySelect');
    select.innerHTML = '';

    if (flow === 'retailer') {
      const retailers = window.dataStore.getRetailers();
      retailers.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.textContent = `${r.shopName} (${r.area}) - Due: ₹${r.outstanding}`;
        select.appendChild(opt);
      });
    } else {
      const suppliers = window.dataStore.getSuppliers();
      suppliers.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.city}) - Payable: ₹${s.outstanding}`;
        select.appendChild(opt);
      });
    }
  }

  function handleSavePayment() {
    const flow = document.getElementById('payFlowType').value;
    const date = document.getElementById('payDate').value;
    const partySelect = document.getElementById('payPartySelect');
    const partyId = partySelect.value;
    const partyName = partySelect.options[partySelect.selectedIndex]?.text.split('-')[0].trim();
    const amount = Number(document.getElementById('payAmount').value) || 0;
    const method = document.getElementById('payMethod').value;
    const ref = document.getElementById('payReference').value.trim();
    const notes = document.getElementById('payNotes').value.trim();

    if (!partyId || amount <= 0) {
      window.showToast('Please select a party and enter a positive payment amount.', 'danger');
      return;
    }

    window.dataStore.addPayment({
      date,
      partyType: flow,
      partyId,
      partyName,
      amount,
      method,
      reference: ref,
      notes
    });

    window.closeModal('addPaymentModal');
    window.showToast(`Payment voucher recorded successfully!`, 'success');
    renderKPIs();
    renderPaymentsTable();
  }

  function openExpenseModal() {
    document.getElementById('addExpenseForm').reset();
    document.getElementById('expDate').value = new Date().toISOString().split('T')[0];
    window.openModal('addExpenseModal');
  }

  function handleSaveExpense() {
    const category = document.getElementById('expCategory').value;
    const date = document.getElementById('expDate').value;
    const amount = Number(document.getElementById('expAmount').value) || 0;
    const method = document.getElementById('expMethod').value;
    const paidTo = document.getElementById('expPaidTo').value.trim();
    const notes = document.getElementById('expNotes').value.trim();

    if (amount <= 0) {
      window.showToast('Please enter a valid expense amount.', 'danger');
      return;
    }

    window.dataStore.addExpense({
      category, date, amount, paymentMethod: method, paidTo, notes
    });

    window.closeModal('addExpenseModal');
    window.showToast(`Recorded expense of ₹${amount.toLocaleString('en-IN')} for ${category}.`, 'success');
    renderKPIs();
    renderExpensesTable();
  }

  function exportPaymentsCSV() {
    const payments = window.dataStore.getPayments();
    let csv = 'Voucher ID,Date,Party Type,Party Name,Amount,Method,Reference,Notes\n';
    payments.forEach(p => {
      csv += `"${p.id}","${p.date}","${p.partyType}","${p.partyName}",${p.amount},"${p.method}","${p.reference || ''}","${p.notes || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Payments_Register_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Payments exported to CSV.', 'success');
  }

  function exportExpensesCSV() {
    const expenses = window.dataStore.getExpenses();
    let csv = 'Expense ID,Date,Category,Paid To,Method,Amount,Notes\n';
    expenses.forEach(e => {
      csv += `"${e.id}","${e.date}","${e.category}","${e.paidTo || ''}","${e.paymentMethod}",${e.amount},"${e.notes || ''}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Operating_Expenses_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    window.showToast('Expenses exported to CSV.', 'success');
  }
})();
