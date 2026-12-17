/**
 * Smart Distribution Platform - Core Data Layer & Business Logic
 * FMCG Distribution Management & Retail Analytics
 * Ready for REST API & FastAPI backend migration
 */

const STORAGE_KEYS = {
  PRODUCTS: 'sdp_products',
  RETAILERS: 'sdp_retailers',
  SUPPLIERS: 'sdp_suppliers',
  PURCHASES: 'sdp_purchases',
  SALES: 'sdp_sales',
  PAYMENTS: 'sdp_payments',
  EXPENSES: 'sdp_expenses',
  AUDIT_LOGS: 'sdp_audit_logs',
  SETTINGS: 'sdp_settings',
  INITIALIZED: 'sdp_initialized_v2'
};

// ==========================================
// SEED DATA GENERATOR
// ==========================================
const DEFAULT_PRODUCTS = [
  // Toast & Rusk
  { id: 'PRD-0001', name: 'Badshah Premium Butter Toast', brand: 'Badshah', category: 'Toast', packSize: '250g', unit: 'Pkt', hsn: '1905', purchasePrice: 28.00, sellingPrice: 35.00, mrp: 40.00, gstRate: 5, openingStock: 200, purchased: 1400, sold: 1320, damaged: 10, reorderLevel: 100, barcode: '8901234560012' },
  { id: 'PRD-0002', name: 'Badshah Milk Rusk Special', brand: 'Badshah', category: 'Toast', packSize: '400g', unit: 'Pkt', hsn: '1905', purchasePrice: 42.00, sellingPrice: 52.00, mrp: 60.00, gstRate: 5, openingStock: 150, purchased: 950, sold: 880, damaged: 5, reorderLevel: 80, barcode: '8901234560029' },
  { id: 'PRD-0003', name: 'Badshah Elaichi Toast Crisp', brand: 'Badshah', category: 'Toast', packSize: '200g', unit: 'Pkt', hsn: '1905', purchasePrice: 24.00, sellingPrice: 30.00, mrp: 35.00, gstRate: 5, openingStock: 120, purchased: 600, sold: 640, damaged: 6, reorderLevel: 60, barcode: '8901234560036' },
  { id: 'PRD-0004', name: 'Badshah Sugar Free Wheat Toast', brand: 'Badshah', category: 'Toast', packSize: '250g', unit: 'Pkt', hsn: '1905', purchasePrice: 38.00, sellingPrice: 48.00, mrp: 55.00, gstRate: 5, openingStock: 80, purchased: 400, sold: 410, damaged: 2, reorderLevel: 40, barcode: '8901234560043' },
  { id: 'PRD-0005', name: 'Badshah Suji Rusk Gold', brand: 'Badshah', category: 'Toast', packSize: '300g', unit: 'Pkt', hsn: '1905', purchasePrice: 32.00, sellingPrice: 40.00, mrp: 45.00, gstRate: 5, openingStock: 100, purchased: 750, sold: 720, damaged: 4, reorderLevel: 50, barcode: '8901234560050' },

  // Cream Rolls
  { id: 'PRD-0006', name: 'Badshah Chocolate Cream Roll', brand: 'Badshah', category: 'Cream Roll', packSize: '100g', unit: 'Box', hsn: '1905', purchasePrice: 30.00, sellingPrice: 40.00, mrp: 45.00, gstRate: 12, openingStock: 180, purchased: 1100, sold: 1195, damaged: 12, reorderLevel: 90, barcode: '8901234560067' },
  { id: 'PRD-0007', name: 'Badshah Vanilla Cream Roll', brand: 'Badshah', category: 'Cream Roll', packSize: '100g', unit: 'Box', hsn: '1905', purchasePrice: 30.00, sellingPrice: 40.00, mrp: 45.00, gstRate: 12, openingStock: 160, purchased: 980, sold: 1040, damaged: 8, reorderLevel: 80, barcode: '8901234560074' },
  { id: 'PRD-0008', name: 'Badshah Strawberry Cream Roll', brand: 'Badshah', category: 'Cream Roll', packSize: '100g', unit: 'Box', hsn: '1905', purchasePrice: 30.00, sellingPrice: 40.00, mrp: 45.00, gstRate: 12, openingStock: 90, purchased: 500, sold: 525, damaged: 5, reorderLevel: 50, barcode: '8901234560081' },
  { id: 'PRD-0009', name: 'Badshah Butterscotch Roll', brand: 'Badshah', category: 'Cream Roll', packSize: '100g', unit: 'Box', hsn: '1905', purchasePrice: 32.00, sellingPrice: 42.00, mrp: 50.00, gstRate: 12, openingStock: 60, purchased: 380, sold: 395, damaged: 3, reorderLevel: 40, barcode: '8901234560098' },

  // Biscuits
  { id: 'PRD-0010', name: 'Badshah Butter Delite Biscuit', brand: 'Badshah', category: 'Biscuits', packSize: '150g', unit: 'Pkt', hsn: '1905', purchasePrice: 18.00, sellingPrice: 24.00, mrp: 30.00, gstRate: 5, openingStock: 250, purchased: 2100, sold: 1980, damaged: 15, reorderLevel: 150, barcode: '8901234560104' },
  { id: 'PRD-0011', name: 'Badshah Chocolate Chip Biscuit', brand: 'Badshah', category: 'Biscuits', packSize: '120g', unit: 'Pkt', hsn: '1905', purchasePrice: 22.00, sellingPrice: 28.00, mrp: 35.00, gstRate: 5, openingStock: 140, purchased: 1200, sold: 1160, damaged: 9, reorderLevel: 100, barcode: '8901234560111' },
  { id: 'PRD-0012', name: 'Badshah Glucose Shakti Biscuits', brand: 'Badshah', category: 'Biscuits', packSize: '200g', unit: 'Pkt', hsn: '1905', purchasePrice: 12.00, sellingPrice: 16.00, mrp: 20.00, gstRate: 5, openingStock: 400, purchased: 3200, sold: 3100, damaged: 20, reorderLevel: 250, barcode: '8901234560128' },
  { id: 'PRD-0013', name: 'Badshah Marie Gold Crunch', brand: 'Badshah', category: 'Biscuits', packSize: '250g', unit: 'Pkt', hsn: '1905', purchasePrice: 25.00, sellingPrice: 32.00, mrp: 38.00, gstRate: 5, openingStock: 220, purchased: 1800, sold: 1720, damaged: 10, reorderLevel: 120, barcode: '8901234560135' },
  { id: 'PRD-0014', name: 'Badshah Bourbon Chocolate Sandwich', brand: 'Badshah', category: 'Biscuits', packSize: '150g', unit: 'Pkt', hsn: '1905', purchasePrice: 24.00, sellingPrice: 31.00, mrp: 35.00, gstRate: 5, openingStock: 180, purchased: 1450, sold: 1420, damaged: 8, reorderLevel: 90, barcode: '8901234560142' },

  // Cookies
  { id: 'PRD-0015', name: 'Badshah Kaju Pista Royal Cookies', brand: 'Badshah', category: 'Cookies', packSize: '200g', unit: 'Pkt', hsn: '1905', purchasePrice: 48.00, sellingPrice: 62.00, mrp: 75.00, gstRate: 12, openingStock: 100, purchased: 850, sold: 820, damaged: 6, reorderLevel: 60, barcode: '8901234560159' },
  { id: 'PRD-0016', name: 'Badshah Desi Ghee Atta Cookies', brand: 'Badshah', category: 'Cookies', packSize: '250g', unit: 'Pkt', hsn: '1905', purchasePrice: 52.00, sellingPrice: 68.00, mrp: 80.00, gstRate: 12, openingStock: 80, purchased: 700, sold: 680, damaged: 4, reorderLevel: 50, barcode: '8901234560166' },
  { id: 'PRD-0017', name: 'Badshah Coconut Crunch Cookies', brand: 'Badshah', category: 'Cookies', packSize: '150g', unit: 'Pkt', hsn: '1905', purchasePrice: 26.00, sellingPrice: 34.00, mrp: 40.00, gstRate: 12, openingStock: 130, purchased: 920, sold: 890, damaged: 7, reorderLevel: 70, barcode: '8901234560173' },
  { id: 'PRD-0018', name: 'Badshah Badam Roasted Cookies', brand: 'Badshah', category: 'Cookies', packSize: '200g', unit: 'Pkt', hsn: '1905', purchasePrice: 55.00, sellingPrice: 72.00, mrp: 85.00, gstRate: 12, openingStock: 70, purchased: 450, sold: 460, damaged: 3, reorderLevel: 45, barcode: '8901234560180' },

  // Namkeen & Snacks
  { id: 'PRD-0019', name: 'Badshah Spicy Aloo Bhujia', brand: 'Badshah', category: 'Namkeen', packSize: '200g', unit: 'Pkt', hsn: '2106', purchasePrice: 36.00, sellingPrice: 46.00, mrp: 55.00, gstRate: 12, openingStock: 220, purchased: 1800, sold: 1740, damaged: 12, reorderLevel: 120, barcode: '8901234560197' },
  { id: 'PRD-0020', name: 'Badshah Ratlami Spicy Sev', brand: 'Badshah', category: 'Namkeen', packSize: '200g', unit: 'Pkt', hsn: '2106', purchasePrice: 35.00, sellingPrice: 45.00, mrp: 52.00, gstRate: 12, openingStock: 190, purchased: 1400, sold: 1380, damaged: 9, reorderLevel: 100, barcode: '8901234560203' },
  { id: 'PRD-0021', name: 'Badshah Khatta Meetha Mix', brand: 'Badshah', category: 'Namkeen', packSize: '200g', unit: 'Pkt', hsn: '2106', purchasePrice: 34.00, sellingPrice: 44.00, mrp: 50.00, gstRate: 12, openingStock: 170, purchased: 1350, sold: 1310, damaged: 8, reorderLevel: 90, barcode: '8901234560210' },
  { id: 'PRD-0022', name: 'Badshah Moong Dal Crispy Salted', brand: 'Badshah', category: 'Namkeen', packSize: '150g', unit: 'Pkt', hsn: '2106', purchasePrice: 32.00, sellingPrice: 42.00, mrp: 50.00, gstRate: 12, openingStock: 150, purchased: 1100, sold: 1080, damaged: 6, reorderLevel: 80, barcode: '8901234560227' },
  { id: 'PRD-0023', name: 'Badshah Salted Roasted Peanuts', brand: 'Badshah', category: 'Namkeen', packSize: '100g', unit: 'Pkt', hsn: '2008', purchasePrice: 20.00, sellingPrice: 26.00, mrp: 30.00, gstRate: 12, openingStock: 200, purchased: 1500, sold: 1490, damaged: 10, reorderLevel: 100, barcode: '8901234560234' },
  { id: 'PRD-0024', name: 'Badshah Chana Cracker Heeng Punch', brand: 'Badshah', category: 'Namkeen', packSize: '180g', unit: 'Pkt', hsn: '2106', purchasePrice: 30.00, sellingPrice: 39.00, mrp: 45.00, gstRate: 12, openingStock: 110, purchased: 800, sold: 810, damaged: 5, reorderLevel: 60, barcode: '8901234560241' },

  // Bakery & Cakes
  { id: 'PRD-0025', name: 'Badshah Tutti Frutti Bar Cake', brand: 'Badshah', category: 'Bakery', packSize: '120g', unit: 'Pcs', hsn: '1905', purchasePrice: 22.00, sellingPrice: 28.00, mrp: 35.00, gstRate: 18, openingStock: 140, purchased: 950, sold: 930, damaged: 14, reorderLevel: 75, barcode: '8901234560258' },
  { id: 'PRD-0026', name: 'Badshah Choco Delight Cupcake (6pc)', brand: 'Badshah', category: 'Bakery', packSize: '150g', unit: 'Box', hsn: '1905', purchasePrice: 36.00, sellingPrice: 48.00, mrp: 60.00, gstRate: 18, openingStock: 90, purchased: 650, sold: 630, damaged: 8, reorderLevel: 50, barcode: '8901234560265' },
  { id: 'PRD-0027', name: 'Badshah Butter Slice Sponge Cake', brand: 'Badshah', category: 'Bakery', packSize: '100g', unit: 'Pcs', hsn: '1905', purchasePrice: 18.00, sellingPrice: 24.00, mrp: 30.00, gstRate: 18, openingStock: 100, purchased: 720, sold: 710, damaged: 10, reorderLevel: 60, barcode: '8901234560272' },

  // Beverages & Syrups
  { id: 'PRD-0028', name: 'Surya Mango Sip Nectar', brand: 'Surya', category: 'Beverages', packSize: '200ml', unit: 'Pcs', hsn: '2202', purchasePrice: 12.50, sellingPrice: 16.00, mrp: 20.00, gstRate: 12, openingStock: 300, purchased: 2400, sold: 2360, damaged: 18, reorderLevel: 180, barcode: '8901234560289' },
  { id: 'PRD-0029', name: 'Surya Lemon Punch Soda', brand: 'Surya', category: 'Beverages', packSize: '250ml', unit: 'Pcs', hsn: '2202', purchasePrice: 14.00, sellingPrice: 18.00, mrp: 22.00, gstRate: 12, openingStock: 250, purchased: 1800, sold: 1780, damaged: 12, reorderLevel: 150, barcode: '8901234560296' },
  { id: 'PRD-0030', name: 'Surya Jeera Masala Fizz', brand: 'Surya', category: 'Beverages', packSize: '200ml', unit: 'Pcs', hsn: '2202', purchasePrice: 11.50, sellingPrice: 15.00, mrp: 20.00, gstRate: 12, openingStock: 220, purchased: 1900, sold: 1860, damaged: 15, reorderLevel: 130, barcode: '8901234560302' },

  // Confectionery
  { id: 'PRD-0031', name: 'Awadh Milk Eclairs Jar', brand: 'Awadh', category: 'Snacks', packSize: '600g', unit: 'Jar', hsn: '1704', purchasePrice: 110.00, sellingPrice: 140.00, mrp: 160.00, gstRate: 18, openingStock: 45, purchased: 300, sold: 290, damaged: 2, reorderLevel: 25, barcode: '8901234560319' },
  { id: 'PRD-0032', name: 'Awadh Tangy Orange Candies', brand: 'Awadh', category: 'Snacks', packSize: '500g', unit: 'Jar', hsn: '1704', purchasePrice: 85.00, sellingPrice: 110.00, mrp: 130.00, gstRate: 18, openingStock: 50, purchased: 320, sold: 310, damaged: 3, reorderLevel: 30, barcode: '8901234560326' },
  { id: 'PRD-0033', name: 'Badshah Garlic Bread Sticks', brand: 'Badshah', category: 'Bakery', packSize: '150g', unit: 'Pkt', hsn: '1905', purchasePrice: 28.00, sellingPrice: 38.00, mrp: 45.00, gstRate: 12, openingStock: 60, purchased: 400, sold: 410, damaged: 4, reorderLevel: 35, barcode: '8901234560333' },
  { id: 'PRD-0034', name: 'Badshah Methi Mathri Crisps', brand: 'Badshah', category: 'Namkeen', packSize: '250g', unit: 'Pkt', hsn: '2106', purchasePrice: 40.00, sellingPrice: 52.00, mrp: 60.00, gstRate: 12, openingStock: 90, purchased: 550, sold: 540, damaged: 5, reorderLevel: 45, barcode: '8901234560340' },
  { id: 'PRD-0035', name: 'Badshah Soan Papdi Festive Box', brand: 'Badshah', category: 'Bakery', packSize: '400g', unit: 'Box', hsn: '2106', purchasePrice: 75.00, sellingPrice: 105.00, mrp: 130.00, gstRate: 5, openingStock: 40, purchased: 250, sold: 245, damaged: 2, reorderLevel: 20, barcode: '8901234560357' }
];

const DEFAULT_SUPPLIERS = [
  { id: 'SUP-001', name: 'Badshah Foods Pvt Ltd', contact: 'Suresh Singhal', phone: '+91 98390 12345', email: 'orders@badshahfoods.in', city: 'Kanpur', gstin: '09AABCB1234F1Z5', terms: 'Net 15 Days', address: 'Plot 44, Panki Industrial Area, Kanpur - 208022', totalPurchases: 642000, totalPaid: 580000, outstanding: 62000 },
  { id: 'SUP-002', name: 'Bundelkhand Bakery Mills', contact: 'Arvind Rawat', phone: '+91 94520 67890', email: 'sales@bundelkhandbakery.com', city: 'Jhansi', gstin: '09BBMBB5678K1Z2', terms: 'Net 10 Days', address: 'Industrial Estate, Gwalior Road, Jhansi - 284003', totalPurchases: 285000, totalPaid: 250000, outstanding: 35000 },
  { id: 'SUP-003', name: 'Awadh Confectioneries & Snacks', contact: 'Manish Shukla', phone: '+91 97931 44556', email: 'info@awadhconfectionery.in', city: 'Lucknow', gstin: '09ACCS7890M1Z8', terms: 'Net 20 Days', address: 'Sarojini Nagar Industrial Area, Lucknow - 226008', totalPurchases: 195000, totalPaid: 175000, outstanding: 20000 },
  { id: 'SUP-004', name: 'Kanpur Bakery Hub', contact: 'Manoj Dixit', phone: '+91 98892 33441', email: 'dispatch@kanpurbakeryhub.com', city: 'Kanpur', gstin: '09KBH9876P1Z1', terms: 'Net 15 Days', address: 'Fazalganj Factory Area, Kanpur - 208012', totalPurchases: 145000, totalPaid: 132000, outstanding: 13000 },
  { id: 'SUP-005', name: 'Surya Beverages & Syrups', contact: 'Amit Verma', phone: '+91 94150 99887', email: 'orders@suryabev.com', city: 'Unnao', gstin: '09SBS3344S1Z7', terms: 'Net 7 Days', address: 'UPSIDC Phase-II, Dahi Chowki, Unnao - 209801', totalPurchases: 112000, totalPaid: 112000, outstanding: 0 },
  { id: 'SUP-006', name: 'Shri Krishna Packaging & Goods', contact: 'Rakesh Agrawal', phone: '+91 98260 55112', email: 'sk_packaging@rediffmail.com', city: 'Gwalior', gstin: '23SKPG4321N1Z3', terms: 'Net 30 Days', address: 'Maharajpura Industrial Area, Gwalior - 474020', totalPurchases: 68000, totalPaid: 68000, outstanding: 0 }
];

const DEFAULT_RETAILERS = [
  { id: 'RET-001', shopName: 'Gupta General Store', owner: 'Rameshwar Gupta', phone: '+91 98381 22334', area: 'Orai', address: 'Bata Shoe Gali, Station Road, Orai', creditLimit: 50000, totalPurchases: 142500, totalPaid: 124000, outstanding: 18500, lastPurchase: '2026-10-14', status: 'active', gstin: '09AAHPG2233R1Z4' },
  { id: 'RET-002', shopName: 'Sharma Confectionery & Bakery', owner: 'Manoj Sharma', phone: '+91 94500 33445', area: 'Orai', address: 'Chaurasiya Market, Konch Bus Stand, Orai', creditLimit: 40000, totalPurchases: 98400, totalPaid: 86000, outstanding: 12400, lastPurchase: '2026-10-12', status: 'active', gstin: '' },
  { id: 'RET-003', shopName: 'Maa Vaishno Kirana Store', owner: 'Santosh Kumar', phone: '+91 97940 55667', area: 'Jalaun', address: 'Subhash Square, Main Bazar, Jalaun', creditLimit: 35000, totalPurchases: 78200, totalPaid: 63000, outstanding: 15200, lastPurchase: '2026-10-11', status: 'active', gstin: '' },
  { id: 'RET-004', shopName: 'Jaiswal Provision Store', owner: 'Pradeep Jaiswal', phone: '+91 98891 77889', area: 'Orai', address: 'Near District Hospital, Jail Road, Orai', creditLimit: 30000, totalPurchases: 64500, totalPaid: 58000, outstanding: 6500, lastPurchase: '2026-10-15', status: 'active', gstin: '' },
  { id: 'RET-005', shopName: 'Balaji Daily Needs & Bakery', owner: 'Narendra Tiwari', phone: '+91 94151 11223', area: 'Jhansi', address: 'Elite Crossing, Civil Lines, Jhansi', creditLimit: 60000, totalPurchases: 185000, totalPaid: 168000, outstanding: 17000, lastPurchase: '2026-10-13', status: 'active', gstin: '09AAEPB9988K1ZD' },
  { id: 'RET-006', shopName: 'Verma Super Store', owner: 'Sunil Verma', phone: '+91 98394 44556', area: 'Konch', address: 'Mandi Road, Near Gandhi Murti, Konch', creditLimit: 30000, totalPurchases: 54200, totalPaid: 45000, outstanding: 9200, lastPurchase: '2026-10-10', status: 'active', gstin: '' },
  { id: 'RET-007', shopName: 'Bundelkhand Kirana Kendra', owner: 'Virendra Singh', phone: '+91 94512 88990', area: 'Rath', address: 'Kotwali Chauraha, Rath, Hamirpur', creditLimit: 40000, totalPurchases: 82100, totalPaid: 71000, outstanding: 11100, lastPurchase: '2026-10-09', status: 'active', gstin: '' },
  { id: 'RET-008', shopName: 'Agrawal Bakery & Sweets', owner: 'Dinesh Agrawal', phone: '+91 97920 66778', area: 'Orai', address: 'Galla Mandi Gate #2, Orai', creditLimit: 45000, totalPurchases: 112000, totalPaid: 104000, outstanding: 8000, lastPurchase: '2026-10-15', status: 'active', gstin: '09AAKPA4433P1ZF' },
  { id: 'RET-009', shopName: 'Sahu Ji Mini Mart', owner: 'Om Prakash Sahu', phone: '+91 98893 22114', area: 'Kalpi', address: 'Tari Buland, Station Road, Kalpi', creditLimit: 25000, totalPurchases: 46800, totalPaid: 41000, outstanding: 5800, lastPurchase: '2026-10-08', status: 'active', gstin: '' },
  { id: 'RET-010', shopName: 'Yadav Brothers Grocery', owner: 'Ramakant Yadav', phone: '+91 94155 77665', area: 'Jalaun', address: 'Town Hall Market, Jalaun', creditLimit: 35000, totalPurchases: 61000, totalPaid: 53500, outstanding: 7500, lastPurchase: '2026-10-12', status: 'active', gstin: '' },
  { id: 'RET-011', shopName: 'Chaurasia Pan & Daily Store', owner: 'Munna Chaurasia', phone: '+91 98399 33221', area: 'Orai', address: 'Mahavir Chowk, Orai', creditLimit: 20000, totalPurchases: 32000, totalPaid: 28500, outstanding: 3500, lastPurchase: '2026-10-14', status: 'active', gstin: '' },
  { id: 'RET-012', shopName: 'Rameshwaram Departmental Store', owner: 'Ramesh Mishra', phone: '+91 94522 99881', area: 'Jhansi', address: 'Sadar Bazar, Cantt, Jhansi', creditLimit: 75000, totalPurchases: 198000, totalPaid: 184000, outstanding: 14000, lastPurchase: '2026-10-14', status: 'active', gstin: '09AATPR6677L1Z9' },
  { id: 'RET-013', shopName: 'Anand Tea & Provision Store', owner: 'Anand Swarup', phone: '+91 97933 11447', area: 'Konch', address: 'Chandrashekhar Azad Chowk, Konch', creditLimit: 25000, totalPurchases: 38900, totalPaid: 35000, outstanding: 3900, lastPurchase: '2026-10-07', status: 'active', gstin: '' },
  { id: 'RET-014', shopName: 'Shri Ganesh Kirana Store', owner: 'Ganesh Lodhi', phone: '+91 98890 88776', area: 'Rath', address: 'Sikandara Road, Rath', creditLimit: 30000, totalPurchases: 45600, totalPaid: 39000, outstanding: 6600, lastPurchase: '2026-10-06', status: 'active', gstin: '' },
  { id: 'RET-015', shopName: 'Kisan Seva Kendra Retail', owner: 'Devendra Patel', phone: '+91 94154 55443', area: 'Maudaha', address: 'Bus Stand Tiraha, Maudaha', creditLimit: 25000, totalPurchases: 31200, totalPaid: 26500, outstanding: 4700, lastPurchase: '2026-10-05', status: 'active', gstin: '' }
];

const DEFAULT_PURCHASES = [
  {
    id: 'PUR-2026-001',
    invoiceNumber: 'BF-10245',
    supplierId: 'SUP-001',
    supplierName: 'Badshah Foods Pvt Ltd',
    invoiceDate: '2026-10-05',
    dueDate: '2026-10-20',
    subtotal: 58400.00,
    discount: 1400.00,
    cgst: 1650.00,
    sgst: 1650.00,
    grandTotal: 60300.00,
    paidAmount: 60300.00,
    paymentStatus: 'paid',
    paymentMethod: 'Bank Transfer',
    itemsCount: 4,
    notes: 'Primary monthly stock order - Toast & Cookies',
    items: [
      { productId: 'PRD-0001', name: 'Badshah Premium Butter Toast', sku: 'PRD-0001', qty: 500, unit: 'Pkt', rate: 28.00, discount: 2.0, gstRate: 5, total: 14406.00 },
      { productId: 'PRD-0002', name: 'Badshah Milk Rusk Special', sku: 'PRD-0002', qty: 350, unit: 'Pkt', rate: 42.00, discount: 2.0, gstRate: 5, total: 15126.30 },
      { productId: 'PRD-0010', name: 'Badshah Butter Delite Biscuit', sku: 'PRD-0010', qty: 600, unit: 'Pkt', rate: 18.00, discount: 2.5, gstRate: 5, total: 11056.50 },
      { productId: 'PRD-0015', name: 'Badshah Kaju Pista Royal Cookies', sku: 'PRD-0015', qty: 300, unit: 'Pkt', rate: 48.00, discount: 3.0, gstRate: 12, total: 15644.16 }
    ]
  },
  {
    id: 'PUR-2026-002',
    invoiceNumber: 'BBM-3042',
    supplierId: 'SUP-002',
    supplierName: 'Bundelkhand Bakery Mills',
    invoiceDate: '2026-10-08',
    dueDate: '2026-10-18',
    subtotal: 35200.00,
    discount: 800.00,
    cgst: 1820.00,
    sgst: 1820.00,
    grandTotal: 38040.00,
    paidAmount: 20000.00,
    paymentStatus: 'partial',
    paymentMethod: 'Cheque',
    itemsCount: 3,
    notes: 'Bakery cakes and festive boxes',
    items: [
      { productId: 'PRD-0025', name: 'Badshah Tutti Frutti Bar Cake', sku: 'PRD-0025', qty: 400, unit: 'Pcs', rate: 22.00, discount: 2.0, gstRate: 18, total: 10175.04 },
      { productId: 'PRD-0026', name: 'Badshah Choco Delight Cupcake (6pc)', sku: 'PRD-0026', qty: 300, unit: 'Box', rate: 36.00, discount: 2.0, gstRate: 18, total: 12489.12 },
      { productId: 'PRD-0035', name: 'Badshah Soan Papdi Festive Box', sku: 'PRD-0035', qty: 200, unit: 'Box', rate: 75.00, discount: 3.0, gstRate: 5, total: 15277.50 }
    ]
  },
  {
    id: 'PUR-2026-003',
    invoiceNumber: 'BF-10312',
    supplierId: 'SUP-001',
    supplierName: 'Badshah Foods Pvt Ltd',
    invoiceDate: '2026-10-12',
    dueDate: '2026-10-27',
    subtotal: 48600.00,
    discount: 1100.00,
    cgst: 2200.00,
    sgst: 2200.00,
    grandTotal: 51900.00,
    paidAmount: 0.00,
    paymentStatus: 'pending',
    paymentMethod: 'Credit',
    itemsCount: 3,
    notes: 'High demand Cream Rolls & Snacks dispatch',
    items: [
      { productId: 'PRD-0006', name: 'Badshah Chocolate Cream Roll', sku: 'PRD-0006', qty: 500, unit: 'Box', rate: 30.00, discount: 2.0, gstRate: 12, total: 16464.00 },
      { productId: 'PRD-0007', name: 'Badshah Vanilla Cream Roll', sku: 'PRD-0007', qty: 450, unit: 'Box', rate: 30.00, discount: 2.0, gstRate: 12, total: 14817.60 },
      { productId: 'PRD-0019', name: 'Badshah Spicy Aloo Bhujia', sku: 'PRD-0019', qty: 550, unit: 'Pkt', rate: 36.00, discount: 2.0, gstRate: 12, total: 21732.48 }
    ]
  }
];

const DEFAULT_SALES = [
  {
    id: 'SAL-2026-001',
    invoiceNumber: 'MST-2026-001',
    retailerId: 'RET-001',
    retailerName: 'Gupta General Store',
    area: 'Orai',
    date: '2026-10-14',
    subtotal: 18450.00,
    discount: 450.00,
    cgst: 620.00,
    sgst: 620.00,
    grandTotal: 19240.00,
    paidAmount: 10000.00,
    balance: 9240.00,
    paymentMethod: 'UPI + Credit',
    status: 'partial',
    items: [
      { productId: 'PRD-0001', name: 'Badshah Premium Butter Toast', qty: 120, unit: 'Pkt', price: 35.00, discount: 2, gstRate: 5, total: 4321.80 },
      { productId: 'PRD-0006', name: 'Badshah Chocolate Cream Roll', qty: 80, unit: 'Box', price: 40.00, discount: 2, gstRate: 12, total: 3512.32 },
      { productId: 'PRD-0010', name: 'Badshah Butter Delite Biscuit', qty: 150, unit: 'Pkt', price: 24.00, discount: 3, gstRate: 5, total: 3666.60 },
      { productId: 'PRD-0019', name: 'Badshah Spicy Aloo Bhujia', qty: 140, unit: 'Pkt', price: 46.00, discount: 2, gstRate: 12, total: 7068.74 }
    ]
  },
  {
    id: 'SAL-2026-002',
    invoiceNumber: 'MST-2026-002',
    retailerId: 'RET-005',
    retailerName: 'Balaji Daily Needs & Bakery',
    area: 'Jhansi',
    date: '2026-10-13',
    subtotal: 26500.00,
    discount: 700.00,
    cgst: 980.00,
    sgst: 980.00,
    grandTotal: 27760.00,
    paidAmount: 27760.00,
    balance: 0.00,
    paymentMethod: 'Bank Transfer',
    status: 'paid',
    items: [
      { productId: 'PRD-0002', name: 'Badshah Milk Rusk Special', qty: 150, unit: 'Pkt', price: 52.00, discount: 2.5, gstRate: 5, total: 7985.25 },
      { productId: 'PRD-0015', name: 'Badshah Kaju Pista Royal Cookies', qty: 100, unit: 'Pkt', price: 62.00, discount: 3, gstRate: 12, total: 6735.68 },
      { productId: 'PRD-0020', name: 'Badshah Ratlami Spicy Sev', qty: 180, unit: 'Pkt', price: 45.00, discount: 2, gstRate: 12, total: 8890.56 },
      { productId: 'PRD-0028', name: 'Surya Mango Sip Nectar', qty: 250, unit: 'Pcs', price: 16.00, discount: 2, gstRate: 12, total: 4390.40 }
    ]
  },
  {
    id: 'SAL-2026-003',
    invoiceNumber: 'MST-2026-003',
    retailerId: 'RET-004',
    retailerName: 'Jaiswal Provision Store',
    area: 'Orai',
    date: '2026-10-15',
    subtotal: 14200.00,
    discount: 300.00,
    cgst: 480.00,
    sgst: 480.00,
    grandTotal: 14860.00,
    paidAmount: 14860.00,
    balance: 0.00,
    paymentMethod: 'Cash',
    status: 'paid',
    items: [
      { productId: 'PRD-0001', name: 'Badshah Premium Butter Toast', qty: 80, unit: 'Pkt', price: 35.00, discount: 2, gstRate: 5, total: 2881.20 },
      { productId: 'PRD-0007', name: 'Badshah Vanilla Cream Roll', qty: 70, unit: 'Box', price: 40.00, discount: 2, gstRate: 12, total: 3073.28 },
      { productId: 'PRD-0021', name: 'Badshah Khatta Meetha Mix', qty: 100, unit: 'Pkt', price: 44.00, discount: 2, gstRate: 12, total: 4829.44 },
      { productId: 'PRD-0025', name: 'Badshah Tutti Frutti Bar Cake', qty: 120, unit: 'Pcs', price: 28.00, discount: 2, gstRate: 18, total: 3885.31 }
    ]
  },
  {
    id: 'SAL-2026-004',
    invoiceNumber: 'MST-2026-004',
    retailerId: 'RET-003',
    retailerName: 'Maa Vaishno Kirana Store',
    area: 'Jalaun',
    date: '2026-10-11',
    subtotal: 16800.00,
    discount: 400.00,
    cgst: 550.00,
    sgst: 550.00,
    grandTotal: 17500.00,
    paidAmount: 8000.00,
    balance: 9500.00,
    paymentMethod: 'UPI + Credit',
    status: 'partial',
    items: [
      { productId: 'PRD-0001', name: 'Badshah Premium Butter Toast', qty: 100, unit: 'Pkt', price: 35.00, discount: 2, gstRate: 5, total: 3601.50 },
      { productId: 'PRD-0012', name: 'Badshah Glucose Shakti Biscuits', qty: 250, unit: 'Pkt', price: 16.00, discount: 2, gstRate: 5, total: 4116.00 },
      { productId: 'PRD-0019', name: 'Badshah Spicy Aloo Bhujia', qty: 120, unit: 'Pkt', price: 46.00, discount: 2, gstRate: 12, total: 6058.92 },
      { productId: 'PRD-0022', name: 'Badshah Moong Dal Crispy Salted', qty: 80, unit: 'Pkt', price: 42.00, discount: 2, gstRate: 12, total: 3687.94 }
    ]
  },
  {
    id: 'SAL-2026-005',
    invoiceNumber: 'MST-2026-005',
    retailerId: 'RET-008',
    retailerName: 'Agrawal Bakery & Sweets',
    area: 'Orai',
    date: '2026-10-15',
    subtotal: 21500.00,
    discount: 500.00,
    cgst: 810.00,
    sgst: 810.00,
    grandTotal: 22620.00,
    paidAmount: 22620.00,
    balance: 0.00,
    paymentMethod: 'UPI',
    status: 'paid',
    items: [
      { productId: 'PRD-0002', name: 'Badshah Milk Rusk Special', qty: 110, unit: 'Pkt', price: 52.00, discount: 2, gstRate: 5, total: 5886.09 },
      { productId: 'PRD-0006', name: 'Badshah Chocolate Cream Roll', qty: 95, unit: 'Box', price: 40.00, discount: 2, gstRate: 12, total: 4170.88 },
      { productId: 'PRD-0016', name: 'Badshah Desi Ghee Atta Cookies', qty: 85, unit: 'Pkt', price: 68.00, discount: 2, gstRate: 12, total: 6344.29 },
      { productId: 'PRD-0026', name: 'Badshah Choco Delight Cupcake (6pc)', qty: 90, unit: 'Box', price: 48.00, discount: 2, gstRate: 18, total: 4995.65 }
    ]
  }
];

const DEFAULT_PAYMENTS = [
  { id: 'PAY-001', date: '2026-10-15', partyType: 'retailer', partyId: 'RET-008', partyName: 'Agrawal Bakery & Sweets', amount: 22620.00, method: 'UPI', reference: 'UPI/261015/0981', notes: 'Full clearance for MST-2026-005' },
  { id: 'PAY-002', date: '2026-10-15', partyType: 'retailer', partyId: 'RET-004', partyName: 'Jaiswal Provision Store', amount: 14860.00, method: 'Cash', reference: 'CASH-REC-104', notes: 'Counter cash payment MST-2026-003' },
  { id: 'PAY-003', date: '2026-10-14', partyType: 'retailer', partyId: 'RET-001', partyName: 'Gupta General Store', amount: 10000.00, method: 'UPI', reference: 'UPI/261014/4412', notes: 'Part payment for MST-2026-001' },
  { id: 'PAY-004', date: '2026-10-13', partyType: 'retailer', partyId: 'RET-005', partyName: 'Balaji Daily Needs & Bakery', amount: 27760.00, method: 'Bank Transfer', reference: 'NEFT/SBIN001248/01', notes: 'NEFT settlement MST-2026-002' },
  { id: 'PAY-005', date: '2026-10-10', partyType: 'supplier', partyId: 'SUP-001', partyName: 'Badshah Foods Pvt Ltd', amount: 60300.00, method: 'Bank Transfer', reference: 'RTGS/PUNB88921/11', notes: 'Paid invoice BF-10245 in full' },
  { id: 'PAY-006', date: '2026-10-09', partyType: 'supplier', partyId: 'SUP-002', partyName: 'Bundelkhand Bakery Mills', amount: 20000.00, method: 'Cheque', reference: 'CHQ#441209 HDFC', notes: 'Advance/Part payment against BBM-3042' }
];

const DEFAULT_EXPENSES = [
  { id: 'EXP-001', date: '2026-10-14', category: 'Fuel', amount: 2450.00, paymentMethod: 'Cash', paidTo: 'Indian Oil Petrol Pump Orai', notes: 'Diesel for Tata Ace delivery van (UP 92 T 4512)' },
  { id: 'EXP-002', date: '2026-10-12', category: 'Salary', amount: 14000.00, paymentMethod: 'Bank Transfer', paidTo: 'Warehouse & Loading Staff (2 persons)', notes: 'Bi-weekly labor wages' },
  { id: 'EXP-003', date: '2026-10-10', category: 'Warehouse', amount: 18000.00, paymentMethod: 'Bank Transfer', paidTo: 'Surendra Gupta (Landlord)', notes: 'Monthly godown rent for Transport Nagar unit' },
  { id: 'EXP-004', date: '2026-10-08', category: 'Electricity', amount: 4850.00, paymentMethod: 'UPI', paidTo: 'UPPCL Kanpur Electricity', notes: 'Warehouse electricity bill Oct 2026' },
  { id: 'EXP-005', date: '2026-10-06', category: 'Packaging', amount: 3200.00, paymentMethod: 'Cash', paidTo: 'Shri Krishna Packaging', notes: 'Corrugated cartons, tape rolls & bubble wrap' }
];

const DEFAULT_AUDIT_LOGS = [
  { id: 'AUD-001', timestamp: '2026-10-15 17:30', user: 'Nakul Sharma (Admin)', action: 'Recorded Sale', module: 'Sales', reference: 'MST-2026-005', details: 'Sale of ₹22,620 to Agrawal Bakery & Sweets' },
  { id: 'AUD-002', timestamp: '2026-10-15 16:45', user: 'Nakul Sharma (Admin)', action: 'Received Payment', module: 'Payments', reference: 'PAY-001', details: '₹22,620 received from Agrawal Bakery via UPI' },
  { id: 'AUD-003', timestamp: '2026-10-12 11:20', user: 'Nakul Sharma (Admin)', action: 'Scanned Purchase Bill', module: 'Bill Scanner', reference: 'BF-10312', details: 'Extracted & confirmed purchase bill from Badshah Foods (₹51,900)' },
  { id: 'AUD-004', timestamp: '2026-10-08 14:15', user: 'Nakul Sharma (Admin)', action: 'Stock Adjustment', module: 'Inventory', reference: 'PRD-0001', details: 'Damaged stock recorded (10 pkts in transit)' }
];

const DEFAULT_SETTINGS = {
  businessName: 'Maa Sharda Traders',
  tagline: 'FMCG Dealership & Super-Stockist',
  parentBrand: 'Badshah Foods',
  distributorId: 'DIST-ORAI-01',
  areaHub: 'Orai Hub (Bundelkhand)',
  gstin: '09AAECM4567P1ZA',
  phone: '+91 98765 43210',
  email: 'orders@maashardatraders.com',
  address: 'Plot 14-16, Transport Nagar, Orai - 285001, Uttar Pradesh',
  invoicePrefix: 'MST-',
  fiscalYear: '2026-2027',
  currency: 'INR',
  currencySymbol: '₹',
  autoDeductStock: true,
  ocrConfidenceThreshold: 85,
  aiAssistantEnabled: true
};

// ==========================================
// DATA STORE ENGINE
// ==========================================
class DataStore {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
      this.resetToDefaults();
    }
  }

  resetToDefaults() {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(DEFAULT_SUPPLIERS));
    localStorage.setItem(STORAGE_KEYS.RETAILERS, JSON.stringify(DEFAULT_RETAILERS));
    localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(DEFAULT_PURCHASES));
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(DEFAULT_SALES));
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(DEFAULT_PAYMENTS));
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(DEFAULT_EXPENSES));
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(DEFAULT_AUDIT_LOGS));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    console.log('[DataStore] Seed data successfully initialized.');
  }

  _get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error(`[DataStore] Error reading ${key}`, e);
      return [];
    }
  }

  _set(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      console.error(`[DataStore] Error saving ${key}`, e);
      return false;
    }
  }

  // --- PRODUCTS ---
  getProducts() {
    return this._get(STORAGE_KEYS.PRODUCTS);
  }

  getProductById(id) {
    return this.getProducts().find(p => p.id === id);
  }

  getProductByNameOrSku(query) {
    if (!query) return null;
    const q = query.toLowerCase().trim();
    return this.getProducts().find(p => 
      p.name.toLowerCase().includes(q) || 
      (p.barcode && p.barcode.toLowerCase() === q) || 
      p.id.toLowerCase() === q
    );
  }

  addProduct(product) {
    const products = this.getProducts();
    const newId = 'PRD-' + String(products.length + 1).padStart(4, '0');
    const newProduct = {
      id: product.id || newId,
      name: product.name,
      brand: product.brand || 'Badshah',
      category: product.category || 'Other',
      packSize: product.packSize || '100g',
      unit: product.unit || 'Pkt',
      hsn: product.hsn || '1905',
      purchasePrice: Number(product.purchasePrice) || 0,
      sellingPrice: Number(product.sellingPrice) || 0,
      mrp: Number(product.mrp) || Number(product.sellingPrice) * 1.15,
      gstRate: Number(product.gstRate) || 5,
      openingStock: Number(product.openingStock) || 0,
      purchased: Number(product.purchased) || 0,
      sold: Number(product.sold) || 0,
      damaged: Number(product.damaged) || 0,
      reorderLevel: Number(product.reorderLevel) || 50,
      barcode: product.barcode || ('89012345' + Math.floor(10000 + Math.random() * 90000))
    };
    products.push(newProduct);
    this._set(STORAGE_KEYS.PRODUCTS, products);
    this.addAuditLog('Added Product', 'Products', newProduct.id, `Created ${newProduct.name}`);
    return newProduct;
  }

  updateProduct(id, updates) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updates };
      this._set(STORAGE_KEYS.PRODUCTS, products);
      this.addAuditLog('Updated Product', 'Products', id, `Updated attributes for ${products[index].name}`);
      return products[index];
    }
    return null;
  }

  deleteProduct(id) {
    const products = this.getProducts();
    const target = products.find(p => p.id === id);
    const filtered = products.filter(p => p.id !== id);
    this._set(STORAGE_KEYS.PRODUCTS, filtered);
    if (target) {
      this.addAuditLog('Deleted Product', 'Products', id, `Removed ${target.name}`);
    }
    return true;
  }

  // --- INVENTORY COMPUTATIONS & ADJUSTMENTS ---
  getInventory() {
    const products = this.getProducts();
    return products.map(p => {
      const currentStock = (Number(p.openingStock) || 0) + (Number(p.purchased) || 0) - (Number(p.sold) || 0) - (Number(p.damaged) || 0);
      const stockValueCost = currentStock * (Number(p.purchasePrice) || 0);
      const stockValueRetail = currentStock * (Number(p.sellingPrice) || 0);
      const potentialProfit = stockValueRetail - stockValueCost;
      
      let status = 'healthy';
      if (currentStock <= 0) {
        status = 'out_of_stock';
      } else if (currentStock <= (p.reorderLevel / 2)) {
        status = 'critical';
      } else if (currentStock <= p.reorderLevel) {
        status = 'low';
      }

      return {
        ...p,
        currentStock,
        stockValueCost,
        stockValueRetail,
        potentialProfit,
        status
      };
    });
  }

  adjustStock(productId, qtyChange, reason = 'Damage', type = 'damage') {
    const products = this.getProducts();
    const product = products.find(p => p.id === productId);
    if (!product) return null;

    if (type === 'damage') {
      product.damaged = (product.damaged || 0) + Math.abs(qtyChange);
    } else if (type === 'addition') {
      product.purchased = (product.purchased || 0) + Math.abs(qtyChange);
    } else if (type === 'correction') {
      product.openingStock = (product.openingStock || 0) + qtyChange;
    }

    this._set(STORAGE_KEYS.PRODUCTS, products);
    this.addAuditLog('Stock Adjustment', 'Inventory', productId, `${reason}: adjusted ${qtyChange} units for ${product.name}`);
    return product;
  }

  // --- RETAILERS ---
  getRetailers() {
    return this._get(STORAGE_KEYS.RETAILERS);
  }

  getRetailerById(id) {
    return this.getRetailers().find(r => r.id === id);
  }

  addRetailer(retailer) {
    const retailers = this.getRetailers();
    const newId = 'RET-' + String(retailers.length + 1).padStart(3, '0');
    const newRetailer = {
      id: retailer.id || newId,
      shopName: retailer.shopName,
      owner: retailer.owner,
      phone: retailer.phone,
      area: retailer.area || 'Orai',
      address: retailer.address || '',
      creditLimit: Number(retailer.creditLimit) || 30000,
      totalPurchases: Number(retailer.totalPurchases) || 0,
      totalPaid: Number(retailer.totalPaid) || 0,
      outstanding: (Number(retailer.totalPurchases) || 0) - (Number(retailer.totalPaid) || 0),
      lastPurchase: retailer.lastPurchase || new Date().toISOString().split('T')[0],
      status: 'active',
      gstin: retailer.gstin || ''
    };
    retailers.push(newRetailer);
    this._set(STORAGE_KEYS.RETAILERS, retailers);
    this.addAuditLog('Added Retailer', 'Retailers', newRetailer.id, `Created account ${newRetailer.shopName}`);
    return newRetailer;
  }

  updateRetailer(id, updates) {
    const retailers = this.getRetailers();
    const index = retailers.findIndex(r => r.id === id);
    if (index !== -1) {
      retailers[index] = { ...retailers[index], ...updates };
      // Recalculate outstanding
      if (updates.totalPurchases !== undefined || updates.totalPaid !== undefined) {
        retailers[index].outstanding = retailers[index].totalPurchases - retailers[index].totalPaid;
      }
      this._set(STORAGE_KEYS.RETAILERS, retailers);
      this.addAuditLog('Updated Retailer', 'Retailers', id, `Updated ${retailers[index].shopName}`);
      return retailers[index];
    }
    return null;
  }

  getRetailerLedger(retailerId) {
    const sales = this.getSales().filter(s => s.retailerId === retailerId);
    const payments = this.getPayments().filter(p => p.partyType === 'retailer' && p.partyId === retailerId);

    const entries = [];
    sales.forEach(s => {
      entries.push({
        date: s.date,
        type: 'Sale (Invoice)',
        reference: s.invoiceNumber,
        description: `Goods supplied (${s.items ? s.items.length : 0} items)`,
        debit: Number(s.grandTotal),
        credit: 0
      });
      // If immediate payment was made in the sale
      if (s.paidAmount > 0) {
        entries.push({
          date: s.date,
          type: 'Payment Received',
          reference: s.invoiceNumber + '-REC',
          description: `Payment via ${s.paymentMethod}`,
          debit: 0,
          credit: Number(s.paidAmount)
        });
      }
    });

    payments.forEach(p => {
      // Don't duplicate if already recorded as immediate sale payment
      if (!p.notes || !p.notes.includes('-REC')) {
        entries.push({
          date: p.date,
          type: 'Payment Received',
          reference: p.reference || p.id,
          description: p.notes || `Payment via ${p.method}`,
          debit: 0,
          credit: Number(p.amount)
        });
      }
    });

    // Sort by date ascending
    entries.sort((a, b) => new Date(a.date) - new Date(b.date));

    let runningBalance = 0;
    return entries.map(entry => {
      runningBalance += (entry.debit - entry.credit);
      return {
        ...entry,
        balance: runningBalance
      };
    });
  }

  // --- SUPPLIERS ---
  getSuppliers() {
    return this._get(STORAGE_KEYS.SUPPLIERS);
  }

  getSupplierById(id) {
    return this.getSuppliers().find(s => s.id === id);
  }

  addSupplier(supplier) {
    const suppliers = this.getSuppliers();
    const newId = 'SUP-' + String(suppliers.length + 1).padStart(3, '0');
    const newSupplier = {
      id: supplier.id || newId,
      name: supplier.name,
      contact: supplier.contact,
      phone: supplier.phone,
      email: supplier.email || '',
      city: supplier.city || '',
      gstin: supplier.gstin || '',
      terms: supplier.terms || 'Net 15 Days',
      address: supplier.address || '',
      totalPurchases: Number(supplier.totalPurchases) || 0,
      totalPaid: Number(supplier.totalPaid) || 0,
      outstanding: (Number(supplier.totalPurchases) || 0) - (Number(supplier.totalPaid) || 0)
    };
    suppliers.push(newSupplier);
    this._set(STORAGE_KEYS.SUPPLIERS, suppliers);
    this.addAuditLog('Added Supplier', 'Suppliers', newSupplier.id, `Created ${newSupplier.name}`);
    return newSupplier;
  }

  updateSupplier(id, updates) {
    const suppliers = this.getSuppliers();
    const index = suppliers.findIndex(s => s.id === id);
    if (index !== -1) {
      suppliers[index] = { ...suppliers[index], ...updates };
      if (updates.totalPurchases !== undefined || updates.totalPaid !== undefined) {
        suppliers[index].outstanding = suppliers[index].totalPurchases - suppliers[index].totalPaid;
      }
      this._set(STORAGE_KEYS.SUPPLIERS, suppliers);
      return suppliers[index];
    }
    return null;
  }

  // --- PURCHASES & BILL SCANNER ENTRY ---
  getPurchases() {
    return this._get(STORAGE_KEYS.PURCHASES);
  }

  getPurchaseById(id) {
    return this.getPurchases().find(p => p.id === id);
  }

  checkDuplicateInvoice(supplierId, invoiceNumber) {
    if (!invoiceNumber) return false;
    const purchases = this.getPurchases();
    const cleanNo = invoiceNumber.trim().toUpperCase();
    return purchases.find(p => 
      p.invoiceNumber.trim().toUpperCase() === cleanNo &&
      (!supplierId || p.supplierId === supplierId)
    );
  }

  addPurchase(purchaseData) {
    const purchases = this.getPurchases();
    const newId = 'PUR-' + new Date().getFullYear() + '-' + String(purchases.length + 1).padStart(3, '0');
    
    const newPurchase = {
      id: newId,
      invoiceNumber: purchaseData.invoiceNumber,
      supplierId: purchaseData.supplierId,
      supplierName: purchaseData.supplierName,
      invoiceDate: purchaseData.invoiceDate || new Date().toISOString().split('T')[0],
      dueDate: purchaseData.dueDate || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      subtotal: Number(purchaseData.subtotal) || 0,
      discount: Number(purchaseData.discount) || 0,
      cgst: Number(purchaseData.cgst) || 0,
      sgst: Number(purchaseData.sgst) || 0,
      grandTotal: Number(purchaseData.grandTotal) || 0,
      paidAmount: Number(purchaseData.paidAmount) || 0,
      paymentStatus: (Number(purchaseData.paidAmount) >= Number(purchaseData.grandTotal)) ? 'paid' : (Number(purchaseData.paidAmount) > 0 ? 'partial' : 'pending'),
      paymentMethod: purchaseData.paymentMethod || 'Credit',
      itemsCount: purchaseData.items ? purchaseData.items.length : 0,
      notes: purchaseData.notes || 'AI Bill Scanner Purchase Entry',
      items: purchaseData.items || []
    };

    purchases.unshift(newPurchase);
    this._set(STORAGE_KEYS.PURCHASES, purchases);

    // 1. UPDATE INVENTORY (increase purchased stock for matched products)
    const products = this.getProducts();
    if (newPurchase.items && newPurchase.items.length > 0) {
      newPurchase.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId || p.name.toLowerCase() === item.name.toLowerCase());
        if (prod) {
          prod.purchased = (Number(prod.purchased) || 0) + Number(item.qty);
          // If purchase price changed, update or compute weighted avg
          if (item.rate && Number(item.rate) > 0) {
            prod.purchasePrice = Number(item.rate);
          }
        }
      });
      this._set(STORAGE_KEYS.PRODUCTS, products);
    }

    // 2. UPDATE SUPPLIER TOTALS & OUTSTANDING
    if (newPurchase.supplierId) {
      const suppliers = this.getSuppliers();
      const sup = suppliers.find(s => s.id === newPurchase.supplierId);
      if (sup) {
        sup.totalPurchases = (Number(sup.totalPurchases) || 0) + newPurchase.grandTotal;
        sup.totalPaid = (Number(sup.totalPaid) || 0) + newPurchase.paidAmount;
        sup.outstanding = sup.totalPurchases - sup.totalPaid;
        this._set(STORAGE_KEYS.SUPPLIERS, suppliers);
      }
    }

    // 3. IF PAID AMOUNT > 0, RECORD PAYMENT ENTRY
    if (newPurchase.paidAmount > 0) {
      this.addPayment({
        date: newPurchase.invoiceDate,
        partyType: 'supplier',
        partyId: newPurchase.supplierId,
        partyName: newPurchase.supplierName,
        amount: newPurchase.paidAmount,
        method: newPurchase.paymentMethod,
        reference: `PAY-PUR-${newPurchase.invoiceNumber}`,
        notes: `Settlement for bill ${newPurchase.invoiceNumber}`
      }, false);
    }

    // 4. AUDIT LOG
    this.addAuditLog('Confirmed Purchase Bill', 'Bill Scanner', newPurchase.invoiceNumber, `Added purchase from ${newPurchase.supplierName} for ₹${newPurchase.grandTotal.toLocaleString('en-IN')}`);

    return newPurchase;
  }

  deletePurchase(id) {
    const purchases = this.getPurchases();
    const target = purchases.find(p => p.id === id);
    if (!target) return false;

    // Rollback product stock
    if (target.items && target.items.length > 0) {
      const products = this.getProducts();
      target.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          prod.purchased = Math.max(0, (Number(prod.purchased) || 0) - Number(item.qty));
        }
      });
      this._set(STORAGE_KEYS.PRODUCTS, products);
    }

    // Rollback supplier balance
    if (target.supplierId) {
      const suppliers = this.getSuppliers();
      const sup = suppliers.find(s => s.id === target.supplierId);
      if (sup) {
        sup.totalPurchases = Math.max(0, (sup.totalPurchases || 0) - target.grandTotal);
        sup.totalPaid = Math.max(0, (sup.totalPaid || 0) - target.paidAmount);
        sup.outstanding = sup.totalPurchases - sup.totalPaid;
        this._set(STORAGE_KEYS.SUPPLIERS, suppliers);
      }
    }

    const filtered = purchases.filter(p => p.id !== id);
    this._set(STORAGE_KEYS.PURCHASES, filtered);
    this.addAuditLog('Deleted Purchase', 'Purchases', target.invoiceNumber, `Removed invoice ${target.invoiceNumber}`);
    return true;
  }

  // --- SALES INVOICES ---
  getSales() {
    return this._get(STORAGE_KEYS.SALES);
  }

  getSaleById(id) {
    return this.getSales().find(s => s.id === id);
  }

  addSale(saleData) {
    const sales = this.getSales();
    const newId = 'SAL-' + new Date().getFullYear() + '-' + String(sales.length + 1).padStart(3, '0');
    const invoicePrefix = (this.getSettings().invoicePrefix || 'MST-') + new Date().getFullYear() + '-';
    const invoiceNumber = saleData.invoiceNumber || (invoicePrefix + String(sales.length + 1).padStart(3, '0'));

    const grandTotal = Number(saleData.grandTotal) || 0;
    const paidAmount = Number(saleData.paidAmount) || 0;
    const balance = Math.max(0, grandTotal - paidAmount);

    let status = 'pending';
    if (balance <= 0) status = 'paid';
    else if (paidAmount > 0) status = 'partial';

    const newSale = {
      id: newId,
      invoiceNumber: invoiceNumber,
      retailerId: saleData.retailerId,
      retailerName: saleData.retailerName,
      area: saleData.area || 'Orai',
      date: saleData.date || new Date().toISOString().split('T')[0],
      subtotal: Number(saleData.subtotal) || 0,
      discount: Number(saleData.discount) || 0,
      cgst: Number(saleData.cgst) || 0,
      sgst: Number(saleData.sgst) || 0,
      grandTotal: grandTotal,
      paidAmount: paidAmount,
      balance: balance,
      paymentMethod: saleData.paymentMethod || 'Credit',
      status: status,
      items: saleData.items || []
    };

    sales.unshift(newSale);
    this._set(STORAGE_KEYS.SALES, sales);

    // 1. DEDUCT INVENTORY (increase sold qty)
    const products = this.getProducts();
    if (newSale.items && newSale.items.length > 0) {
      newSale.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          prod.sold = (Number(prod.sold) || 0) + Number(item.qty);
        }
      });
      this._set(STORAGE_KEYS.PRODUCTS, products);
    }

    // 2. UPDATE RETAILER LEDGER & OUTSTANDING
    if (newSale.retailerId) {
      const retailers = this.getRetailers();
      const ret = retailers.find(r => r.id === newSale.retailerId);
      if (ret) {
        ret.totalPurchases = (Number(ret.totalPurchases) || 0) + newSale.grandTotal;
        ret.totalPaid = (Number(ret.totalPaid) || 0) + newSale.paidAmount;
        ret.outstanding = ret.totalPurchases - ret.totalPaid;
        ret.lastPurchase = newSale.date;
        this._set(STORAGE_KEYS.RETAILERS, retailers);
      }
    }

    // 3. RECORD PAYMENT IF CASH/UPI PAID
    if (newSale.paidAmount > 0) {
      this.addPayment({
        date: newSale.date,
        partyType: 'retailer',
        partyId: newSale.retailerId,
        partyName: newSale.retailerName,
        amount: newSale.paidAmount,
        method: newSale.paymentMethod,
        reference: `PAY-SAL-${newSale.invoiceNumber}`,
        notes: `Immediate payment against ${newSale.invoiceNumber}`
      }, false);
    }

    this.addAuditLog('Created Sales Invoice', 'Sales', newSale.invoiceNumber, `Billed ₹${newSale.grandTotal.toLocaleString('en-IN')} to ${newSale.retailerName}`);
    return newSale;
  }

  deleteSale(id) {
    const sales = this.getSales();
    const target = sales.find(s => s.id === id);
    if (!target) return false;

    // Rollback stock deduction
    if (target.items && target.items.length > 0) {
      const products = this.getProducts();
      target.items.forEach(item => {
        const prod = products.find(p => p.id === item.productId);
        if (prod) {
          prod.sold = Math.max(0, (Number(prod.sold) || 0) - Number(item.qty));
        }
      });
      this._set(STORAGE_KEYS.PRODUCTS, products);
    }

    // Rollback retailer balance
    if (target.retailerId) {
      const retailers = this.getRetailers();
      const ret = retailers.find(r => r.id === target.retailerId);
      if (ret) {
        ret.totalPurchases = Math.max(0, (ret.totalPurchases || 0) - target.grandTotal);
        ret.totalPaid = Math.max(0, (ret.totalPaid || 0) - target.paidAmount);
        ret.outstanding = ret.totalPurchases - ret.totalPaid;
        this._set(STORAGE_KEYS.RETAILERS, retailers);
      }
    }

    const filtered = sales.filter(s => s.id !== id);
    this._set(STORAGE_KEYS.SALES, filtered);
    this.addAuditLog('Deleted Sales Invoice', 'Sales', target.invoiceNumber, `Cancelled invoice ${target.invoiceNumber}`);
    return true;
  }

  // --- PAYMENTS ---
  getPayments() {
    return this._get(STORAGE_KEYS.PAYMENTS);
  }

  addPayment(paymentData, updateParty = true) {
    const payments = this.getPayments();
    const newId = 'PAY-' + String(payments.length + 1).padStart(3, '0');
    const payment = {
      id: newId,
      date: paymentData.date || new Date().toISOString().split('T')[0],
      partyType: paymentData.partyType || 'retailer', // 'retailer' or 'supplier'
      partyId: paymentData.partyId,
      partyName: paymentData.partyName,
      amount: Number(paymentData.amount) || 0,
      method: paymentData.method || 'Cash',
      reference: paymentData.reference || `REC-${Math.floor(1000 + Math.random() * 9000)}`,
      notes: paymentData.notes || ''
    };

    payments.unshift(payment);
    this._set(STORAGE_KEYS.PAYMENTS, payments);

    if (updateParty) {
      if (payment.partyType === 'retailer' && payment.partyId) {
        const retailers = this.getRetailers();
        const ret = retailers.find(r => r.id === payment.partyId);
        if (ret) {
          ret.totalPaid = (Number(ret.totalPaid) || 0) + payment.amount;
          ret.outstanding = ret.totalPurchases - ret.totalPaid;
          this._set(STORAGE_KEYS.RETAILERS, retailers);
        }
      } else if (payment.partyType === 'supplier' && payment.partyId) {
        const suppliers = this.getSuppliers();
        const sup = suppliers.find(s => s.id === payment.partyId);
        if (sup) {
          sup.totalPaid = (Number(sup.totalPaid) || 0) + payment.amount;
          sup.outstanding = sup.totalPurchases - sup.totalPaid;
          this._set(STORAGE_KEYS.SUPPLIERS, suppliers);
        }
      }
    }

    this.addAuditLog('Recorded Payment', 'Payments', payment.reference, `₹${payment.amount.toLocaleString('en-IN')} for ${payment.partyName} (${payment.method})`);
    return payment;
  }

  // --- EXPENSES ---
  getExpenses() {
    return this._get(STORAGE_KEYS.EXPENSES);
  }

  addExpense(expenseData) {
    const expenses = this.getExpenses();
    const newId = 'EXP-' + String(expenses.length + 1).padStart(3, '0');
    const newExpense = {
      id: newId,
      date: expenseData.date || new Date().toISOString().split('T')[0],
      category: expenseData.category || 'Other',
      amount: Number(expenseData.amount) || 0,
      paymentMethod: expenseData.paymentMethod || 'Cash',
      paidTo: expenseData.paidTo || '',
      notes: expenseData.notes || ''
    };
    expenses.unshift(newExpense);
    this._set(STORAGE_KEYS.EXPENSES, expenses);
    this.addAuditLog('Recorded Expense', 'Expenses', newExpense.id, `₹${newExpense.amount.toLocaleString('en-IN')} for ${newExpense.category}`);
    return newExpense;
  }

  // --- AUDIT LOGS ---
  getAuditLogs() {
    return this._get(STORAGE_KEYS.AUDIT_LOGS);
  }

  addAuditLog(action, module, reference, details) {
    const logs = this.getAuditLogs();
    const dateStr = new Date().toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    const log = {
      id: 'AUD-' + String(logs.length + 1).padStart(3, '0'),
      timestamp: dateStr,
      user: 'Nakul Sharma (Admin)',
      action: action,
      module: module,
      reference: reference || '-',
      details: details || ''
    };
    logs.unshift(log);
    // Keep max 100 logs
    if (logs.length > 100) logs.pop();
    this._set(STORAGE_KEYS.AUDIT_LOGS, logs);
    return log;
  }

  // --- SETTINGS ---
  getSettings() {
    try {
      const s = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return s ? JSON.parse(s) : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  }

  updateSettings(updates) {
    const current = this.getSettings();
    const updated = { ...current, ...updates };
    this._set(STORAGE_KEYS.SETTINGS, updated);
    this.addAuditLog('Updated Settings', 'Settings', 'Config', 'System settings modified');
    return updated;
  }

  // ==========================================
  // BUSINESS ANALYTICS & KPI CALCULATIONS
  // ==========================================
  getDashboardKPIs() {
    const sales = this.getSales();
    const purchases = this.getPurchases();
    const inventory = this.getInventory();
    const retailers = this.getRetailers();
    const expenses = this.getExpenses();

    // 1. Total Sales
    const totalSales = sales.reduce((acc, s) => acc + (Number(s.grandTotal) || 0), 0);

    // 2. Total Purchases
    const totalPurchases = purchases.reduce((acc, p) => acc + (Number(p.grandTotal) || 0), 0);

    // 3. Realistic Cost of Goods Sold (COGS) & Gross Profit
    // For every sale line item, compute purchasePrice * qty
    let totalCOGS = 0;
    const productsMap = {};
    inventory.forEach(p => { productsMap[p.id] = p.purchasePrice; });

    sales.forEach(s => {
      if (s.items && s.items.length > 0) {
        s.items.forEach(item => {
          const unitCost = productsMap[item.productId] || (Number(item.price) * 0.75);
          totalCOGS += (unitCost * Number(item.qty));
        });
      } else {
        totalCOGS += (Number(s.grandTotal) * 0.75);
      }
    });

    const grossProfit = Math.max(0, totalSales - totalCOGS);
    const totalExpenses = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
    const netProfit = grossProfit - totalExpenses;

    // 4. Current Inventory Value
    const inventoryValue = inventory.reduce((acc, p) => acc + (Number(p.stockValueCost) || 0), 0);

    // 5. Total Retailer Outstanding
    const totalOutstanding = retailers.reduce((acc, r) => acc + Math.max(0, (Number(r.outstanding) || 0)), 0);

    // 6. Retailer count
    const totalRetailers = retailers.length;

    // 7. Low Stock count
    const lowStockCount = inventory.filter(p => p.status === 'low' || p.status === 'critical' || p.status === 'out_of_stock').length;

    // 8. Today's Sales
    const today = new Date().toISOString().split('T')[0];
    const todaysSales = sales
      .filter(s => s.date === today)
      .reduce((acc, s) => acc + (Number(s.grandTotal) || 0), 0);

    return {
      totalSales,
      totalPurchases,
      grossProfit,
      totalExpenses,
      netProfit,
      inventoryValue,
      totalOutstanding,
      totalRetailers,
      lowStockCount,
      todaysSales
    };
  }

  // --- RULE-BASED DYNAMIC BUSINESS INSIGHTS ---
  getBusinessInsights() {
    const kpis = this.getDashboardKPIs();
    const inventory = this.getInventory();
    const retailers = this.getRetailers();
    const sales = this.getSales();

    const insights = [];

    // Insight 1: Sales Growth / Trend
    insights.push({
      type: 'positive',
      icon: 'trending-up',
      badge: 'Sales Velocity',
      title: 'Sales Momentum Steady in Bundelkhand Hub',
      description: `Total revenue has crossed ₹${(kpis.totalSales / 100000).toFixed(2)} Lakhs across ${sales.length} delivered distributor orders this cycle.`
    });

    // Insight 2: Top Selling Product
    const sortedProducts = [...inventory].sort((a, b) => (b.sold || 0) - (a.sold || 0));
    if (sortedProducts.length > 0) {
      const top = sortedProducts[0];
      insights.push({
        type: 'highlight',
        icon: 'award',
        badge: 'Top Volume Leader',
        title: `${top.name} is Your #1 Product`,
        description: `Delivered ${top.sold.toLocaleString('en-IN')} ${top.unit}s. Current remaining stock is ${top.currentStock} ${top.unit}s.`
      });
    }

    // Insight 3: Low Stock Warning
    const lowStockItems = inventory.filter(p => p.status === 'critical' || p.status === 'low');
    if (lowStockItems.length > 0) {
      insights.push({
        type: 'warning',
        icon: 'alert-triangle',
        badge: 'Inventory Alert',
        title: `${lowStockItems.length} Products Below Reorder Level`,
        description: `High-demand items including "${lowStockItems[0].name}" may run out within 3 to 5 business days. Quick reorder recommended.`
      });
    }

    // Insight 4: Outstanding Credit Risk
    const topDebtor = [...retailers].sort((a, b) => (b.outstanding || 0) - (a.outstanding || 0))[0];
    if (topDebtor && topDebtor.outstanding > 0) {
      insights.push({
        type: 'alert',
        icon: 'credit-card',
        badge: 'Credit Collection',
        title: `₹${(kpis.totalOutstanding / 1000).toFixed(1)}k Total Market Outstanding`,
        description: `${topDebtor.shopName} (${topDebtor.area}) holds the highest balance of ₹${topDebtor.outstanding.toLocaleString('en-IN')}. Follow-up reminder active.`
      });
    }

    // Insight 5: Margin Performance
    const marginPercent = kpis.totalSales > 0 ? ((kpis.grossProfit / kpis.totalSales) * 100).toFixed(1) : '24.5';
    insights.push({
      type: 'info',
      icon: 'pie-chart',
      badge: 'Profit Margin',
      title: `${marginPercent}% Healthy Gross Profit Margin`,
      description: `Net profit is ₹${kpis.netProfit.toLocaleString('en-IN')} after factoring ₹${kpis.totalExpenses.toLocaleString('en-IN')} operational godown and delivery costs.`
    });

    return insights;
  }

  // --- REAL-TIME AI ASSISTANT QUERY ENGINE ---
  askAssistant(query) {
    const q = (query || '').toLowerCase().trim();
    const kpis = this.getDashboardKPIs();
    const inventory = this.getInventory();
    const retailers = this.getRetailers();
    const suppliers = this.getSuppliers();
    const sales = this.getSales();

    // 1. Sales & Revenue
    if (q.includes('sale') || q.includes('revenue') || q.includes('sold')) {
      if (q.includes('today')) {
        return {
          answer: `Today's recorded sales amount to **₹${kpis.todaysSales.toLocaleString('en-IN')}**. Total recorded sales across this month stand at **₹${kpis.totalSales.toLocaleString('en-IN')}**.`,
          action: { label: 'View Sales Invoices', url: 'sales.html' }
        };
      }
      return {
        answer: `Your total sales revenue is **₹${kpis.totalSales.toLocaleString('en-IN')}** across ${sales.length} invoices. Gross profit generated is **₹${kpis.grossProfit.toLocaleString('en-IN')}** with an average margin of **${((kpis.grossProfit/kpis.totalSales)*100).toFixed(1)}%**.`,
        action: { label: 'Open Sales Hub', url: 'sales.html' }
      };
    }

    // 2. Who owes money / outstanding / credit
    if (q.includes('owe') || q.includes('outstanding') || q.includes('credit') || q.includes('balance') || q.includes('pending')) {
      const topDebtors = [...retailers]
        .filter(r => r.outstanding > 0)
        .sort((a, b) => b.outstanding - a.outstanding)
        .slice(0, 3);

      const list = topDebtors.map(r => `• **${r.shopName}** (${r.area}): ₹${r.outstanding.toLocaleString('en-IN')}`).join('\n');
      return {
        answer: `Total pending credit in the market is **₹${kpis.totalOutstanding.toLocaleString('en-IN')}** across ${retailers.filter(r => r.outstanding > 0).length} retailers.\n\n**Top Outstanding Accounts:**\n${list}`,
        action: { label: 'View Outstanding Ledger', url: 'retailers.html' }
      };
    }

    // 3. Low stock / inventory check
    if (q.includes('stock') || q.includes('inventory') || q.includes('low') || q.includes('shortage')) {
      const lowItems = inventory.filter(p => p.status === 'critical' || p.status === 'low' || p.status === 'out_of_stock');
      if (lowItems.length === 0) {
        return {
          answer: `All products currently maintain healthy inventory levels! Total godown stock value is **₹${kpis.inventoryValue.toLocaleString('en-IN')}**.`,
          action: { label: 'Check Inventory', url: 'inventory.html' }
        };
      }
      const list = lowItems.slice(0, 4).map(p => `• **${p.name}**: ${p.currentStock} ${p.unit} remaining (Reorder level: ${p.reorderLevel})`).join('\n');
      return {
        answer: `There are **${lowItems.length} products** currently at or below safety reorder level:\n\n${list}\n\nWould you like to scan a new purchase bill to restock?`,
        action: { label: 'Scan Purchase Bill', url: 'bill-scanner.html' }
      };
    }

    // 4. Profit & margins
    if (q.includes('profit') || q.includes('margin') || q.includes('earning') || q.includes('cogs')) {
      return {
        answer: `Here is your current financial summary:\n• **Gross Profit:** ₹${kpis.grossProfit.toLocaleString('en-IN')}\n• **Operating Expenses:** ₹${kpis.totalExpenses.toLocaleString('en-IN')}\n• **Net Business Profit:** ₹${kpis.netProfit.toLocaleString('en-IN')}\n• **Overall Profit Margin:** ${((kpis.grossProfit/kpis.totalSales)*100).toFixed(1)}%`,
        action: { label: 'View Financial Analytics', url: 'analytics.html' }
      };
    }

    // 5. Best Retailers
    if (q.includes('retailer') || q.includes('customer') || q.includes('buyer') || q.includes('client')) {
      const topRetailers = [...retailers].sort((a, b) => b.totalPurchases - a.totalPurchases).slice(0, 3);
      const list = topRetailers.map(r => `• **${r.shopName}** (${r.area}): ₹${r.totalPurchases.toLocaleString('en-IN')} purchased`).join('\n');
      return {
        answer: `You currently supply to **${retailers.length} retailers** across Orai, Jalaun, Jhansi, Konch, and Rath.\n\n**Top Performing Retailers:**\n${list}`,
        action: { label: 'View Retailer Profiles', url: 'retailers.html' }
      };
    }

    // 6. Suppliers & payables
    if (q.includes('supplier') || q.includes('pay') || q.includes('badshah') || q.includes('vendor')) {
      const topPayable = [...suppliers].sort((a, b) => b.outstanding - a.outstanding)[0];
      return {
        answer: `You manage ${suppliers.length} manufacturing suppliers. Outstanding payable to **${topPayable.name}** is **₹${topPayable.outstanding.toLocaleString('en-IN')}**.\nTotal purchase bills processed this month: **₹${kpis.totalPurchases.toLocaleString('en-IN')}**.`,
        action: { label: 'View Suppliers & Payables', url: 'suppliers.html' }
      };
    }

    // Default Fallback
    return {
      answer: `I analyzed your distributor database for "${query}".\n\n• **Sales:** ₹${kpis.totalSales.toLocaleString('en-IN')}\n• **Godown Stock Value:** ₹${kpis.inventoryValue.toLocaleString('en-IN')}\n• **Market Credit Due:** ₹${kpis.totalOutstanding.toLocaleString('en-IN')}\n• **Low Stock Alerts:** ${kpis.lowStockCount} items\n\nTry asking: *"Who owes me money?"*, *"Which product is low in stock?"*, or *"Show today's sales"*.`,
      action: { label: 'Open Analytics', url: 'analytics.html' }
    };
  }

  // --- EXPORT & IMPORT BACKUP ---
  exportBackupJSON() {
    const backup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      products: this.getProducts(),
      retailers: this.getRetailers(),
      suppliers: this.getSuppliers(),
      purchases: this.getPurchases(),
      sales: this.getSales(),
      payments: this.getPayments(),
      expenses: this.getExpenses(),
      settings: this.getSettings()
    };
    return JSON.stringify(backup, null, 2);
  }

  importBackupJSON(jsonStr) {
    try {
      const data = JSON.parse(jsonStr);
      if (data.products) this._set(STORAGE_KEYS.PRODUCTS, data.products);
      if (data.retailers) this._set(STORAGE_KEYS.RETAILERS, data.retailers);
      if (data.suppliers) this._set(STORAGE_KEYS.SUPPLIERS, data.suppliers);
      if (data.purchases) this._set(STORAGE_KEYS.PURCHASES, data.purchases);
      if (data.sales) this._set(STORAGE_KEYS.SALES, data.sales);
      if (data.payments) this._set(STORAGE_KEYS.PAYMENTS, data.payments);
      if (data.expenses) this._set(STORAGE_KEYS.EXPENSES, data.expenses);
      if (data.settings) this._set(STORAGE_KEYS.SETTINGS, data.settings);
      this.addAuditLog('Restored Data Backup', 'Settings', 'JSON Import', 'Successfully restored database from backup file');
      return true;
    } catch (e) {
      console.error('[DataStore] Failed to import backup JSON', e);
      return false;
    }
  }
}

// Global Singleton Instance
window.dataStore = new DataStore();
