/**
 * Smart Distribution Platform - Main Application Framework
 * Shared UI helpers: Sidebar, Header, Global Search, Modals, Toasts, AI Assistant
 */

(function () {
  // SVG Icon Sprites for crisp inline rendering
  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
    scanner: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/><path d="m14 8-4 8"/></svg>',
    purchases: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    sales: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>',
    products: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    inventory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2Z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    retailers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></svg>',
    suppliers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-5l-4-4h-3v10Z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    payments: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>',
    analytics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>'
  };

  // Renders the Shared Sidebar Navigation
  window.renderSidebar = function (activeId) {
    const sidebarEl = document.getElementById('mainSidebar');
    if (!sidebarEl) return;

    const settings = window.dataStore ? window.dataStore.getSettings() : {};

    sidebarEl.innerHTML = `
      <div class="sidebar-header">
        <div class="brand-wrapper">
          <div class="brand-logo-icon">BF</div>
          <div class="brand-text-group">
            <span class="brand-name">Badshah DMS</span>
            <span class="brand-subtext">FMCG Retail Analytics</span>
          </div>
        </div>
      </div>

      <div class="distributor-pill">
        <div class="distributor-dot"></div>
        <div class="distributor-info">
          <span class="distributor-label">Active Distributor</span>
          <span class="distributor-val">${settings.businessName || 'Maa Sharda Traders'}</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <span class="nav-section-title">Core Operations</span>
        <a href="dashboard.html" class="nav-item ${activeId === 'dashboard' ? 'active' : ''}">
          ${ICONS.dashboard}
          <span>Dashboard</span>
        </a>
        <a href="bill-scanner.html" class="nav-item ${activeId === 'bill-scanner' ? 'active' : ''}">
          ${ICONS.scanner}
          <span>Bill Scanner</span>
          <span class="nav-badge-ai">AI OCR</span>
        </a>
        <a href="purchases.html" class="nav-item ${activeId === 'purchases' ? 'active' : ''}">
          ${ICONS.purchases}
          <span>Purchases</span>
        </a>
        <a href="sales.html" class="nav-item ${activeId === 'sales' ? 'active' : ''}">
          ${ICONS.sales}
          <span>Sales</span>
        </a>
        <a href="products.html" class="nav-item ${activeId === 'products' ? 'active' : ''}">
          ${ICONS.products}
          <span>Products</span>
        </a>
        <a href="inventory.html" class="nav-item ${activeId === 'inventory' ? 'active' : ''}">
          ${ICONS.inventory}
          <span>Inventory</span>
        </a>

        <span class="nav-section-title" style="margin-top: 10px;">Parties & Finance</span>
        <a href="retailers.html" class="nav-item ${activeId === 'retailers' ? 'active' : ''}">
          ${ICONS.retailers}
          <span>Retailers</span>
        </a>
        <a href="suppliers.html" class="nav-item ${activeId === 'suppliers' ? 'active' : ''}">
          ${ICONS.suppliers}
          <span>Suppliers</span>
        </a>
        <a href="payments.html" class="nav-item ${activeId === 'payments' ? 'active' : ''}">
          ${ICONS.payments}
          <span>Payments & Credit</span>
        </a>

        <span class="nav-section-title" style="margin-top: 10px;">Intelligence</span>
        <a href="reports.html" class="nav-item ${activeId === 'reports' ? 'active' : ''}">
          ${ICONS.reports}
          <span>Reports</span>
        </a>
        <a href="analytics.html" class="nav-item ${activeId === 'analytics' ? 'active' : ''}">
          ${ICONS.analytics}
          <span>Analytics</span>
        </a>
        <a href="settings.html" class="nav-item ${activeId === 'settings' ? 'active' : ''}">
          ${ICONS.settings}
          <span>Settings</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="user-snippet">
          <div class="user-avatar">NS</div>
          <div class="user-details">
            <span class="user-name">Nakul Sharma</span>
            <span class="user-role">Orai Hub Admin</span>
          </div>
        </div>
      </div>
    `;

    // Ensure mobile backdrop exists
    if (!document.getElementById('sidebarBackdrop')) {
      const backdrop = document.createElement('div');
      backdrop.id = 'sidebarBackdrop';
      backdrop.className = 'sidebar-backdrop';
      backdrop.addEventListener('click', () => {
        document.getElementById('mainSidebar').classList.remove('mobile-open');
        backdrop.classList.remove('active');
      });
      document.body.appendChild(backdrop);
    }
  };

  // Renders Shared Topbar
  window.renderTopbar = function () {
    const topbarEl = document.getElementById('mainTopbar');
    if (!topbarEl) return;

    const settings = window.dataStore ? window.dataStore.getSettings() : {};

    topbarEl.innerHTML = `
      <div class="topbar-left">
        <button class="btn-sidebar-toggle" id="btnToggleMobileSidebar" title="Toggle Menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>
          </svg>
        </button>
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
          </svg>
          <input type="text" class="search-input" id="globalSearchInput" placeholder="Search products, retailers, invoices, suppliers..." autocomplete="off">
          <div class="search-results-menu" id="searchResultsMenu"></div>
        </div>
      </div>
      <div class="topbar-right">
        <div class="topbar-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>${settings.areaHub || 'Orai Hub'}</span>
        </div>
        <div class="quick-action-btns">
          <a href="bill-scanner.html" class="btn btn-ai-magic btn-sm" title="Scan Purchase Bill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg>
            <span>Scan Bill</span>
          </a>
          <a href="sales.html?action=new" class="btn btn-primary btn-sm" title="New Sales Invoice">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg>
            <span>New Sale</span>
          </a>
        </div>
      </div>
    `;

    // Hook Mobile Toggle Button
    const toggleBtn = document.getElementById('btnToggleMobileSidebar');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const sidebar = document.getElementById('mainSidebar');
        const backdrop = document.getElementById('sidebarBackdrop');
        if (sidebar) sidebar.classList.toggle('mobile-open');
        if (backdrop) backdrop.classList.toggle('active');
      });
    }

    // Hook Global Search
    setupGlobalSearch();
  };

  // Global Search Autocomplete Logic
  function setupGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    const menu = document.getElementById('searchResultsMenu');
    if (!input || !menu) return;

    input.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) {
        menu.classList.remove('open');
        menu.innerHTML = '';
        return;
      }

      const products = window.dataStore.getProducts().filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
      const retailers = window.dataStore.getRetailers().filter(r => r.shopName.toLowerCase().includes(q) || r.owner.toLowerCase().includes(q) || r.area.toLowerCase().includes(q));
      const purchases = window.dataStore.getPurchases().filter(p => p.invoiceNumber.toLowerCase().includes(q) || p.supplierName.toLowerCase().includes(q));
      const sales = window.dataStore.getSales().filter(s => s.invoiceNumber.toLowerCase().includes(q) || s.retailerName.toLowerCase().includes(q));

      let html = '';

      if (products.length > 0) {
        html += `<div class="search-result-group-title">Products (${products.length})</div>`;
        products.slice(0, 4).forEach(p => {
          html += `
            <div class="search-result-item" onclick="window.location.href='products.html?highlight=${p.id}'">
              <div><strong>${p.name}</strong> <span style="font-size:11px; color:#64748b;">(${p.category})</span></div>
              <span class="badge badge-neutral">₹${p.sellingPrice}</span>
            </div>
          `;
        });
      }

      if (retailers.length > 0) {
        html += `<div class="search-result-group-title">Retailers (${retailers.length})</div>`;
        retailers.slice(0, 3).forEach(r => {
          html += `
            <div class="search-result-item" onclick="window.location.href='retailers.html?id=${r.id}'">
              <div><strong>${r.shopName}</strong> <span style="font-size:11px; color:#64748b;">${r.area}</span></div>
              <span class="badge ${r.outstanding > 0 ? 'badge-warning' : 'badge-success'}">Due: ₹${r.outstanding.toLocaleString('en-IN')}</span>
            </div>
          `;
        });
      }

      if (purchases.length > 0 || sales.length > 0) {
        html += `<div class="search-result-group-title">Invoices</div>`;
        purchases.slice(0, 2).forEach(p => {
          html += `
            <div class="search-result-item" onclick="window.location.href='purchases.html?inv=${p.invoiceNumber}'">
              <div><strong>Bill ${p.invoiceNumber}</strong> <span style="font-size:11px; color:#64748b;">(Purchase - ${p.supplierName})</span></div>
              <span class="badge badge-info">₹${p.grandTotal.toLocaleString('en-IN')}</span>
            </div>
          `;
        });
        sales.slice(0, 2).forEach(s => {
          html += `
            <div class="search-result-item" onclick="window.location.href='sales.html?inv=${s.invoiceNumber}'">
              <div><strong>Invoice ${s.invoiceNumber}</strong> <span style="font-size:11px; color:#64748b;">(Sale - ${s.retailerName})</span></div>
              <span class="badge badge-success">₹${s.grandTotal.toLocaleString('en-IN')}</span>
            </div>
          `;
        });
      }

      if (!html) {
        html = '<div style="padding:16px; text-align:center; color:#64748b; font-size:13px;">No matching records found.</div>';
      }

      menu.innerHTML = html;
      menu.classList.add('open');
    });

    document.addEventListener('click', (e) => {
      if (!input.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove('open');
      }
    });
  }

  // Toast Notification System
  window.showToast = function (message, type = 'info', duration = 3500) {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2.5"><path d="M20 6 9 17l-5-5"/></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" stroke-width="2.5"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" x2="12" y1="9" y2="13"/><line x1="12" x2="12.01" y1="17" y2="17"/></svg>';
    } else if (type === 'danger') {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" x2="9" y1="9" y2="15"/><line x1="9" x2="15" y1="9" y2="15"/></svg>';
    } else {
      iconSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="16" y2="12"/><line x1="12" x2="12.01" y1="8" y2="8"/></svg>';
    }

    toast.innerHTML = `
      <div style="flex-shrink:0;">${iconSvg}</div>
      <div style="flex:1;">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  // Modal Manager
  window.openModal = function (modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.add('open');
  };

  window.closeModal = function (modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove('open');
  };

  // Close modal on click outside
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      e.target.classList.remove('open');
    }
  });

  // ESC key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    }
  });

  // Currency & Number Formatting Helpers
  window.formatINR = function (amount) {
    const num = Number(amount) || 0;
    return '₹' + num.toLocaleString('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
  };

  // VyaparAI Floating Assistant Widget
  window.initAiAssistant = function () {
    if (document.getElementById('aiAssistantWidget')) return;

    const widget = document.createElement('div');
    widget.id = 'aiAssistantWidget';
    widget.className = 'ai-assistant-widget';

    widget.innerHTML = `
      <div class="ai-chat-window" id="aiChatWindow">
        <div class="ai-chat-header">
          <div class="ai-header-left">
            <div class="ai-header-avatar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="M12 2v4"/><path d="m4.93 4.93 2.83 2.83"/><path d="M2 12h4"/><path d="m4.93 19.07 2.83-2.83"/><path d="M12 22v-4"/><path d="m19.07 19.07-2.83-2.83"/><path d="M22 12h-4"/><path d="m19.07 4.93-2.83 2.83"/></svg>
            </div>
            <div>
              <div class="ai-header-name">VyaparAI Assistant</div>
              <div class="ai-header-status">Live Connected to Distributor DB</div>
            </div>
          </div>
          <button class="btn-modal-close" id="btnCloseAiChat" style="color:#fff;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
          </button>
        </div>
        <div class="ai-chat-body" id="aiChatBody">
          <div class="ai-msg bot">
            Hello Nakul! I'm your FMCG Distribution AI. Ask me anything about stock, sales, retailer credit balances, or profit margins.
            <div class="ai-chips-container">
              <span class="ai-chip" onclick="window.sendAiPrompt('Who owes me money?')">Who owes me money?</span>
              <span class="ai-chip" onclick="window.sendAiPrompt('Which products are low on stock?')">Low stock alerts?</span>
              <span class="ai-chip" onclick="window.sendAiPrompt('What is today\\'s sales and profit?')">Today's sales?</span>
              <span class="ai-chip" onclick="window.sendAiPrompt('Top retailers?')">Top retailers?</span>
              <span class="ai-chip" onclick="window.sendAiPrompt('How much do I owe Badshah Foods?')">Badshah payables?</span>
            </div>
          </div>
        </div>
        <div class="ai-chat-footer">
          <input type="text" class="ai-input" id="aiUserInput" placeholder="Ask about stock, sales, credit..." autocomplete="off">
          <button class="ai-btn-send" id="btnSendAi">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </button>
        </div>
      </div>
      <button class="ai-assistant-trigger" id="btnToggleAi" title="Ask VyaparAI Assistant">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span class="ai-trigger-badge"></span>
      </button>
    `;

    document.body.appendChild(widget);

    const toggleBtn = document.getElementById('btnToggleAi');
    const closeBtn = document.getElementById('btnCloseAiChat');
    const chatWindow = document.getElementById('aiChatWindow');
    const input = document.getElementById('aiUserInput');
    const sendBtn = document.getElementById('btnSendAi');

    toggleBtn.addEventListener('click', () => {
      chatWindow.classList.toggle('open');
      if (chatWindow.classList.contains('open')) {
        input.focus();
      }
    });

    closeBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
    });

    const handleSend = () => {
      const txt = input.value.trim();
      if (!txt) return;
      window.sendAiPrompt(txt);
      input.value = '';
    };

    sendBtn.addEventListener('click', handleSend);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSend();
    });
  };

  window.sendAiPrompt = function (text) {
    const chatBody = document.getElementById('aiChatBody');
    if (!chatBody) return;

    // User Message
    const userMsg = document.createElement('div');
    userMsg.className = 'ai-msg user';
    userMsg.textContent = text;
    chatBody.appendChild(userMsg);

    // Typing placeholder
    const typing = document.createElement('div');
    typing.className = 'ai-msg bot';
    typing.innerHTML = '<em>Querying database & calculating metrics...</em>';
    chatBody.appendChild(typing);
    chatBody.scrollTop = chatBody.scrollHeight;

    setTimeout(() => {
      const res = window.dataStore.askAssistant(text);
      let formattedAnswer = res.answer
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');

      let actionHtml = '';
      if (res.action) {
        actionHtml = `<div style="margin-top:8px;"><a href="${res.action.url}" class="btn btn-primary btn-sm" style="font-size:11px; padding:4px 10px;">${res.action.label} &rarr;</a></div>`;
      }

      typing.innerHTML = formattedAnswer + actionHtml;
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 450);
  };

  // Common Page Initializer
  window.initApp = function (pageId) {
    window.renderSidebar(pageId);
    window.renderTopbar();
    window.initAiAssistant();
  };
})();
