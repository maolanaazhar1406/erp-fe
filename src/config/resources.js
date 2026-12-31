// Konfigurasi semua endpoint dari Postman collection.
// Setiap resource otomatis mendapat halaman list, detail, tambah, edit, hapus
// sesuai flag yang diisi di sini.
//
// Tipe field: text | number | date | email | password | textarea | select | permissions | lines
//  - select: pakai optionsFrom (key resource lain) atau options (array string statis)
//  - lines : daftar baris item (dengan fields di dalamnya), untuk PO, SO, GR, jurnal
//  - only  : 'create' | 'edit' -> field hanya tampil saat tambah/edit

// const PO_STATUS = ['draft', 'confirmed', 'received'];
// const SO_STATUS = ['draft', 'confirmed', 'delivered'];

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Transfer Bank' },
  { value: 'cash', label: 'Tunai (Cash)' },
  { value: 'qris', label: 'QRIS' },
  { value: 'edc', label: 'Kartu / EDC' },
  { value: 'giro', label: 'Cek / Giro' },
];

const PO_STATUS = ['confirmed', 'cancelled'];
const SO_STATUS = ['confirmed', 'delivered', 'cancelled'];
const RETURN_STATUS = ['approved', 'rejected'];

export const resources = {
  users: {
    title: 'Pengguna', path: '/api/v1/users', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'username', label: 'Username', required: true },
      { name: 'full_name', label: 'Nama lengkap' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'password', label: 'Password', type: 'password', required: true, only: 'create' },
      { name: 'role_id', label: 'Role', type: 'select', optionsFrom: 'roles', required: true },
    ],
  },
  roles: {
    title: 'Role', path: '/api/v1/roles', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'name', label: 'Nama role', required: true },
      { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'permissions', label: 'Permission', type: 'permissions' },
    ],
  },
  products: {
    title: 'Produk', path: '/api/v1/products', detail: true, create: true, update: true, remove: true,
    listColumns: [
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama' },
      { key: 'category_name', label: 'Kategori' },
      { key: 'purchase_cost', label: 'Harga Beli' },
      { key: 'overhead_cost', label: 'Overhead/Unit' },
      { key: 'cost', label: 'HPP (Pokok)' },
      { key: 'margin_percent', label: 'Margin %' },
      { key: 'price', label: 'Harga Jual' },
    ],
    fields: [
      { name: 'code', label: 'Kode', required: true },
      { name: 'name', label: 'Nama', required: true },
      { name: 'description', label: 'Deskripsi', type: 'textarea' },
      { name: 'category_id', label: 'Kategori', type: 'select', optionsFrom: 'product-categories', required: true },
      { name: 'unit_id', label: 'Satuan', type: 'select', optionsFrom: 'units', required: true },
      { name: 'purchase_cost', label: 'Harga Beli (per unit)', type: 'number', required: true, hint: 'Harga beli dari supplier / biaya bahan per unit.' },
      { name: 'overhead_cost', label: 'Biaya Overhead/Lain (per unit)', type: 'number', hint: 'Alokasi gaji, listrik, sewa, ongkir, packing, dll per unit. HPP = Harga Beli + Overhead.' },
      { name: 'cost', label: 'HPP Final (otomatis)', type: 'number', hint: 'HPP = Harga Beli + Overhead. Dipakai sebagai nilai persediaan/COGS. Bisa diisi manual jika perlu.' },
      { name: 'margin_percent', label: 'Margin (%)', type: 'number', hint: 'Jika diisi, harga jual dihitung otomatis: HPP x (1 + Margin%).' },
      { name: 'price', label: 'Harga Jual', type: 'number', required: true, hint: 'Patokan harga jual. Akan dihitung otomatis bila margin diisi.' },
    ],
  },
  'product-categories': {
    title: 'Kategori Produk', path: '/api/v1/product-categories', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'name', label: 'Nama', required: true },
      { name: 'description', label: 'Deskripsi', type: 'textarea' },
    ],
  },
  units: {
    title: 'Satuan (UOM)', path: '/api/v1/units', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'name', label: 'Nama', required: true },
      { name: 'abbreviation', label: 'Singkatan', required: true },
    ],
  },
  customers: {
    title: 'Pelanggan', path: '/api/v1/customers', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'name', label: 'Nama', required: true },
      { name: 'code', label: 'Kode' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Telepon' },
      { name: 'address', label: 'Alamat', type: 'textarea' },
    ],
  },
  suppliers: {
    title: 'Supplier', path: '/api/v1/suppliers', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'name', label: 'Nama', required: true },
      { name: 'code', label: 'Kode' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'phone', label: 'Telepon' },
      { name: 'address', label: 'Alamat', type: 'textarea' },
    ],
  },
  accounts: {
    title: 'Chart of Accounts', path: '/api/v1/accounts', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'code', label: 'Kode', required: true, only: 'create' },
      { name: 'name', label: 'Nama akun', required: true },
      {
        name: 'account_type', label: 'Tipe', type: 'select',
        options: [
          { value: 'asset', label: 'Aset (Asset)' },
          { value: 'liability', label: 'Liabilitas / Kewajiban (Liability)' },
          { value: 'equity', label: 'Ekuitas / Modal (Equity)' },
          { value: 'revenue', label: 'Pendapatan (Revenue)' },
          { value: 'expense', label: 'Beban / Biaya (Expense)' },
        ],
        required: true, only: 'create',
      },
      { name: 'parent_id', label: 'Induk akun', type: 'select', optionsFrom: 'accounts', only: 'create' },
    ],
  },
  'purchase-orders': {
    title: 'Purchase Order', path: '/api/v1/purchase-orders', detail: true, create: true, update: true, remove: true,
    printable: true, statuses: PO_STATUS, editableStatuses: ['draft'], deletableStatuses: ['draft', 'cancelled'],
    orderSummary: { taxField: 'tax_id', taxesFrom: 'taxes', dateField: 'order_date', scope: 'purchase', linesField: 'items' },
    fields: [
      { name: 'supplier_id', label: 'Supplier', type: 'select', optionsFrom: 'suppliers', required: true },
      { name: 'order_date', label: 'Tanggal order', type: 'date', required: true },
      {
        name: 'tax_id', label: 'Pajak pembelian (opsional, default sesuai tanggal)', type: 'select', optionsFrom: 'taxes',
        optionLabel: t => `${t.name} (${t.rate}%)`,
      },
      { name: 'notes', label: 'Catatan', type: 'textarea' },
      {
        name: 'items', label: 'Item', type: 'lines', lockOnEdit: true,
        fields: [
          {
            name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products', required: true,
            // Saat produk dipilih, ambil detail produk dan isi unit_price dari cost
            onLineSelect: {
              path: '/api/v1/products',
              fill: product => ({ unit_price: product.cost ?? '' }),
            },
          },
          { name: 'quantity', label: 'Qty', type: 'number', required: true },
          { name: 'unit_price', label: 'Harga satuan', type: 'number', required: true, readOnly: true },
        ],
      },
    ],
  },
  warehouses: {
    title: 'Gudang', path: '/api/v1/warehouses', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'code', label: 'Kode gudang', required: true },
      { name: 'name', label: 'Nama gudang', required: true },
      { name: 'address', label: 'Alamat', type: 'textarea' },
      { name: 'description', label: 'Deskripsi', type: 'textarea' },
    ],
    listColumns: [
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama Gudang' },
      { key: 'address', label: 'Alamat' },
    ],
  },
  'goods-receipts': {
    title: 'Goods Receipt', path: '/api/v1/goods-receipts', detail: true, create: true, update: true, remove: true,
    printable: true, filterByWarehouse: true,
    fields: [
      {
        name: 'po_id', label: 'Purchase Order', type: 'select', optionsFrom: 'purchase-orders', optionLabel: 'po_number',
        optionFilter: o => o.status === 'confirmed',
        required: true, lockOnEdit: true, editLabel: row => row.po_number,
        // Saat PO dipilih, ambil detailnya dan isi otomatis baris "items"
        onSelect: {
          path: '/api/v1/purchase-orders',
          target: 'items',
          map: po => (po.items || []).map(it => ({
            po_item_id: it.id,
            product_id: it.product_id,
            quantity_received: it.quantity,
          })),
        },
      },
      {
        name: 'warehouse_id', label: 'Gudang tujuan', type: 'select', optionsFrom: 'warehouses', required: true, lockOnEdit: true,
        optionLabel: o => (o.code ? `${o.code} - ${o.name}` : o.name),
      },
      { name: 'receipt_date', label: 'Tanggal terima', type: 'date', required: true },
      { name: 'notes', label: 'Catatan', type: 'textarea' },
      {
        name: 'items', label: 'Item diterima', type: 'lines', lockOnEdit: true,
        lockOnEditHint: 'Item dan gudang tidak dapat diubah saat edit; hanya tanggal terima dan catatan yang dapat disesuaikan.',
        fields: [
          { name: 'po_item_id', label: 'ID item PO', type: 'number', hidden: true, required: true },
          { name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products', required: true },
          { name: 'quantity_received', label: 'Qty diterima', type: 'number', required: true, lockOnEdit: true },
        ],
      },
    ],
  },
  'purchase-returns': {
    title: 'Retur Pembelian', path: '/api/v1/purchase-returns', detail: true, create: true, update: true, remove: true,
    printable: true, filterByWarehouse: true, statuses: RETURN_STATUS,
    editableStatuses: ['pending'], deletableStatuses: ['pending'],
    fields: [
      {
        name: 'po_id', label: 'Purchase Order', type: 'select', optionsFrom: 'purchase-orders', optionLabel: 'po_number',
        optionFilter: o => o.status === 'received',
        required: true, lockOnEdit: true, editLabel: row => row.po_number,
        onSelect: {
          path: '/api/v1/purchase-orders',
          target: 'items',
          mapFields: po => (po.warehouse_id ? { warehouse_id: po.warehouse_id } : {}),
          map: po => (po.items || []).map(it => ({
            po_item_id: it.id,
            product_id: it.product_id,
            quantity_returned: it.quantity,
            max_quantity: it.quantity,
          })),
        },
      },
      {
        name: 'warehouse_id', label: 'Gudang asal', type: 'select', optionsFrom: 'warehouses', required: true,
        optionLabel: o => (o.code ? `${o.code} - ${o.name}` : o.name),
      },
      { name: 'return_date', label: 'Tanggal retur', type: 'date', required: true },
      { name: 'notes', label: 'Alasan / Catatan', type: 'textarea' },
      {
        name: 'items', label: 'Item diretur', type: 'lines', lockOnEdit: true,
        lockOnEditHint: 'Produk tidak dapat diganti saat edit; kuantitas retur masih dapat disesuaikan.',
        fields: [
          { name: 'po_item_id', label: 'ID item PO', type: 'number', hidden: true, required: true },
          { name: 'max_quantity', label: 'Maks', type: 'number', hidden: true },
          { name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products', required: true },
          { name: 'quantity_returned', label: 'Qty diretur', type: 'number', maxFrom: 'max_quantity', required: true },
        ],
      },
    ],
  },
  inventory: {
    title: 'Saldo Stok', path: '/api/v1/inventory', filterByWarehouse: true,
    listColumns: [
      { key: 'product_name', label: 'Produk' },
      { key: 'warehouse_name', label: 'Gudang' },
      { key: 'quantity', label: 'Stok' },
      { key: 'available_quantity', label: 'Tersedia' },
    ],
  },
  'stock-movements': { title: 'Pergerakan Stok', path: '/api/v1/inventory/movements', filterByWarehouse: true },
  'stock-adjustments': {
    title: 'Penyesuaian Stok', path: '/api/v1/inventory/adjustments', list: false, create: true,
    fields: [
      {
        name: 'warehouse_id', label: 'Gudang', type: 'select', optionsFrom: 'warehouses', required: true,
        optionLabel: o => (o.code ? `${o.code} - ${o.name}` : o.name),
      },
      { name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products', required: true },
      { name: 'quantity', label: 'Qty (negatif = kurang)', type: 'number', allowNegative: true, required: true },
      { name: 'notes', label: 'Alasan / Catatan', required: true },
    ],
  },
  'opening-stock': {
    title: 'Saldo Awal Stok', path: '/api/v1/inventory/opening-stocks', create: true, remove: true,
    listColumns: [
      { key: 'product_name', label: 'Produk' },
      { key: 'warehouse_name', label: 'Gudang' },
      { key: 'quantity', label: 'Qty Awal' },
      { key: 'unit_cost', label: 'Harga Pokok' },
      { key: 'total_cost', label: 'Nilai' },
      { key: 'notes', label: 'Catatan' },
      { key: 'created_at', label: 'Dibuat' },
    ],
    fields: [
      { name: 'entry_date', label: 'Tanggal saldo awal', type: 'date', required: true },
      { name: 'notes', label: 'Keterangan', type: 'textarea', default: 'Saldo awal stok migrasi' },
      {
        name: 'items', label: 'Item stok awal', type: 'lines', minRows: 1,
        helpText: 'Isi stok awal per produk dan gudang. Satu produk+gudang hanya bisa diinput sekali. Harga pokok dipakai untuk menjurnal nilai persediaan ke neraca (Debit Persediaan, Kredit Modal).',
        fields: [
          {
            name: 'warehouse_id', label: 'Gudang', type: 'select', optionsFrom: 'warehouses', required: true,
            optionLabel: o => (o.code ? `${o.code} - ${o.name}` : o.name),
          },
          { name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products', required: true },
          { name: 'quantity', label: 'Qty awal', type: 'number', required: true },
          { name: 'unit_cost', label: 'Harga pokok (opsional)', type: 'number' },
        ],
      },
    ],
  },
  'sales-orders': {
    title: 'Sales Order', path: '/api/v1/sales-orders', detail: true, create: true, update: true, remove: true,
    printable: true, statuses: SO_STATUS, editableStatuses: ['draft'], deletableStatuses: ['draft', 'cancelled'], filterByWarehouse: true,
    orderSummary: { taxField: 'tax_id', taxesFrom: 'taxes', dateField: 'order_date', scope: 'sales', linesField: 'items' },
    fields: [
      { name: 'customer_id', label: 'Pelanggan', type: 'select', optionsFrom: 'customers', required: true },
      {
        name: 'warehouse_id', label: 'Gudang asal', type: 'select', optionsFrom: 'warehouses', required: true,
        optionLabel: o => (o.code ? `${o.code} - ${o.name}` : o.name),
      },
      { name: 'order_date', label: 'Tanggal order', type: 'date', required: true },
      {
        name: 'tax_id', label: 'Pajak penjualan (opsional, default sesuai tanggal)', type: 'select', optionsFrom: 'taxes',
        optionLabel: t => `${t.name} (${t.rate}%)`,
      },
      { name: 'notes', label: 'Catatan', type: 'textarea' },
      {
        name: 'items', label: 'Item', type: 'lines', lockOnEdit: true,
        fields: [
          {
            name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products',
            stockFrom: 'inventory', stockWarehouseField: 'warehouse_id', required: true,
          },
          {
            name: 'quantity', label: 'Qty', type: 'number', required: true,
            availableFor: 'product_id', stockFrom: 'inventory', stockWarehouseField: 'warehouse_id',
          },
          { name: 'unit_price', label: 'Harga satuan', type: 'number', required: true },
        ],
      },
    ],
  },
  'sales-returns': {
    title: 'Retur Penjualan', path: '/api/v1/sales-returns', detail: true, create: true, update: true, remove: true,
    printable: true, filterByWarehouse: true, statuses: RETURN_STATUS,
    editableStatuses: ['pending'], deletableStatuses: ['pending'],
    fields: [
      {
        name: 'so_id', label: 'Sales Order', type: 'select', optionsFrom: 'sales-orders', optionLabel: 'so_number',
        optionFilter: o => o.status === 'delivered',
        required: true, lockOnEdit: true, editLabel: row => row.so_number,
        onSelect: {
          path: '/api/v1/sales-orders',
          target: 'items',
          mapFields: so => (so.warehouse_id ? { warehouse_id: so.warehouse_id } : {}),
          map: so => (so.items || []).map(it => ({
            so_item_id: it.id,
            product_id: it.product_id,
            quantity_returned: it.quantity,
            max_quantity: it.quantity,
          })),
        },
      },
      {
        name: 'warehouse_id', label: 'Gudang tujuan', type: 'select', optionsFrom: 'warehouses', required: true,
        optionLabel: o => (o.code ? `${o.code} - ${o.name}` : o.name),
      },
      { name: 'return_date', label: 'Tanggal retur', type: 'date', required: true },
      { name: 'notes', label: 'Alasan / Catatan', type: 'textarea' },
      {
        name: 'items', label: 'Item diretur', type: 'lines', lockOnEdit: true,
        lockOnEditHint: 'Produk tidak dapat diganti saat edit; kuantitas retur masih dapat disesuaikan.',
        fields: [
          { name: 'so_item_id', label: 'ID item SO', type: 'number', hidden: true, required: true },
          { name: 'max_quantity', label: 'Maks', type: 'number', hidden: true },
          { name: 'product_id', label: 'Produk', type: 'select', optionsFrom: 'products', required: true },
          { name: 'quantity_returned', label: 'Qty diretur', type: 'number', maxFrom: 'max_quantity', required: true },
        ],
      },
    ],
  },
  'journal-entries': {
    title: 'Jurnal Umum', path: '/api/v1/journal-entries', detail: true, create: true, update: true, remove: true,
    printable: true,
    canEditRow: row => !row?.reference_type || row.reference_type === 'manual',
    canDeleteRow: row => !row?.reference_type || row.reference_type === 'manual',
    fields: [
      { name: 'entry_date', label: 'Tanggal', type: 'date', required: true },
      { name: 'description', label: 'Keterangan', required: true },
      { name: 'reference_type', label: 'Tipe referensi' },
      { name: 'reference_id', label: 'ID referensi', type: 'number' },
      {
        name: 'lines', label: 'Baris jurnal (total debit harus = kredit)', type: 'lines',
        fields: [
          { name: 'account_id', label: 'Akun', type: 'select', optionsFrom: 'accounts', required: true },
          { name: 'debit', label: 'Debit', type: 'number', default: 0 },
          { name: 'credit', label: 'Kredit', type: 'number', default: 0 },
          { name: 'description', label: 'Keterangan' },
        ],
      },
    ],
  },
  payments: {
    title: 'Pembayaran', path: '/api/v1/payments', detail: true, create: true, update: true, remove: true,
    printable: true, statuses: ['approved'], editableStatuses: ['pending'], deletableStatuses: ['pending'],
    fields: [
      {
        name: 'payment_type', label: 'Jenis', type: 'select', lockOnEdit: true,
        options: [
          { value: 'receivable', label: 'Penerimaan Piutang (Pelanggan)' },
          { value: 'payable', label: 'Pembayaran Hutang (Supplier)' },
        ],
        required: true,
      },
      {
        name: 'reference_id', label: 'Referensi (Piutang/Hutang)', type: 'select', required: true, lockOnEdit: true,
        editLabel: row => row.number,
        // Pilihan bergantung pada payment_type dan hanya menampilkan tagihan/hutang yang belum lunas
        dependsOn: 'payment_type',
        refBy: {
          receivable: {
            resource: 'accounts-receivable',
            optionFilter: o => o.status !== 'paid' && Number(o.amount || 0) - Number(o.paid_amount || 0) > 0,
            emptyText: 'Semua piutang sudah lunas',
            autoFill: o => ({ amount: Math.max(0, Number(o.amount || 0) - Number(o.paid_amount || 0)) }),
            label: o => `${o.so_number || 'Piutang'} • ${o.customer_name} • Sisa Rp ${Math.max(0, Number(o.amount || 0) - Number(o.paid_amount || 0)).toLocaleString('id-ID')}`,
          },
          payable: {
            resource: 'accounts-payable',
            optionFilter: o => o.status !== 'paid' && Number(o.amount || 0) - Number(o.paid_amount || 0) > 0,
            emptyText: 'Semua hutang sudah lunas',
            autoFill: o => ({ amount: Math.max(0, Number(o.amount || 0) - Number(o.paid_amount || 0)) }),
            label: o => `${o.po_number || 'Hutang'} • ${o.supplier_name} • Sisa Rp ${Math.max(0, Number(o.amount || 0) - Number(o.paid_amount || 0)).toLocaleString('id-ID')}`,
          },
        },
      },
      { name: 'amount', label: 'Jumlah', type: 'currency', required: true, lockOnEdit: true, maxFromRef: 'reference_id', remainingOf: o => Math.max(0, Number(o.amount || 0) - Number(o.paid_amount || 0)) },
      { name: 'payment_date', label: 'Tanggal bayar', type: 'date', required: true },
      {
        name: 'payment_method', label: 'Metode', type: 'select',
        options: PAYMENT_METHODS,
        default: 'bank_transfer', required: true,
      },
      {
        name: 'account_id', label: 'Akun Kas / Bank', type: 'select', optionsFrom: 'accounts', required: true, lockOnEdit: true,
        optionFilter: a => a.account_type === 'asset' && /^11/.test(String(a.code || '')) && a.is_active !== false,
        optionLabel: a => `${a.code} - ${a.name}`,
      },
      { name: 'notes', label: 'Catatan', type: 'textarea' },
    ],
  },
  'return-refunds': {
    title: 'Pengembalian Dana Retur', path: '/api/v1/return-refunds', detail: true, create: true, update: true, remove: true,
    printable: true,
    fields: [
      {
        name: 'return_type', label: 'Jenis retur', type: 'select', lockOnEdit: true,
        options: [
          { value: 'purchase_return', label: 'Retur Pembelian (Dana Masuk dari Supplier)' },
          { value: 'sales_return', label: 'Retur Penjualan (Dana Keluar ke Pelanggan)' },
        ],
        required: true,
      },
      {
        name: 'reference_id', label: 'Referensi Retur', type: 'select', required: true, lockOnEdit: true,
        editLabel: row => row.return_number,
        dependsOn: 'return_type',
        refBy: {
          purchase_return: {
            resource: 'purchase-returns',
            optionFilter: o => o.status === 'approved' && Number(o.refund_amount || 0) - Number(o.refunded_amount || 0) > 0,
            emptyText: 'Tidak ada retur pembelian approved yang memiliki sisa refund',
            autoFill: o => ({ amount: Math.max(0, Number(o.refund_amount || 0) - Number(o.refunded_amount || 0)) }),
            label: o => `${o.pr_number} • ${o.supplier_name} • Sisa Refund Rp ${Math.max(0, Number(o.refund_amount || 0) - Number(o.refunded_amount || 0)).toLocaleString('id-ID')}`,
          },
          sales_return: {
            resource: 'sales-returns',
            optionFilter: o => o.status === 'approved' && Number(o.refund_amount || 0) - Number(o.refunded_amount || 0) > 0,
            emptyText: 'Tidak ada retur penjualan approved yang memiliki sisa refund',
            autoFill: o => ({ amount: Math.max(0, Number(o.refund_amount || 0) - Number(o.refunded_amount || 0)) }),
            label: o => `${o.sr_number} • ${o.customer_name} • Sisa Refund Rp ${Math.max(0, Number(o.refund_amount || 0) - Number(o.refunded_amount || 0)).toLocaleString('id-ID')}`,
          },
        },
      },
      {
        name: 'account_id', label: 'Akun Kas / Bank', type: 'select', optionsFrom: 'accounts', required: true,
        optionFilter: a => a.account_type === 'asset' && /^11/.test(String(a.code || '')) && a.is_active !== false,
        optionLabel: a => `${a.code} - ${a.name}`,
      },
      { name: 'amount', label: 'Jumlah', type: 'currency', required: true, maxFromRef: 'reference_id', remainingOf: o => Math.max(0, Number(o.refund_amount || 0) - Number(o.refunded_amount || 0)) },
      { name: 'refund_date', label: 'Tanggal pengembalian', type: 'date', required: true },
      {
        name: 'refund_method', label: 'Metode', type: 'select',
        options: PAYMENT_METHODS,
        default: 'bank_transfer', required: true,
      },
      { name: 'notes', label: 'Catatan', type: 'textarea' },
    ],
    listColumns: [
      { key: 'refund_number', label: 'No. Refund' },
      { key: 'return_type', label: 'Jenis' },
      { key: 'return_number', label: 'No. Retur' },
      { key: 'party_name', label: 'Supplier / Pelanggan' },
      { key: 'account_name', label: 'Akun Kas / Bank' },
      { key: 'amount', label: 'Jumlah' },
      { key: 'refund_date', label: 'Tanggal' },
      { key: 'refund_method', label: 'Metode' },
    ],
  },
  'opening-balance': {
    title: 'Saldo Awal', path: '/api/v1/opening-balance', detail: true, create: true, update: true, remove: true,
    printable: true,
    detailHide: ['reference_type', 'reference_id', 'created_by'],
    listColumns: [
      { key: 'entry_number', label: 'No. Saldo' },
      { key: 'entry_date', label: 'Tanggal' },
      { key: 'description', label: 'Keterangan' },
      { key: 'total_debit', label: 'Total Debit' },
      { key: 'total_credit', label: 'Total Kredit' },
      { key: 'is_balanced', label: 'Seimbang' },
    ],
    // Dijalankan sebelum request dikirim. Mengembalikan pesan error, atau null jika valid.
    validate: p => {
      const lines = p.lines || [];
      const sum = k => lines.reduce((s, l) => s + (Number(l[k]) || 0), 0);
      const fmt = n => Number(n).toLocaleString('id-ID');
      if (lines.length < 2) return 'Saldo awal minimal terdiri dari dua baris akun.';
      if (lines.some(l => !l.account_id)) return 'Setiap baris harus memilih akun.';
      if (lines.some(l => !(l.debit > 0) && !(l.credit > 0))) return 'Setiap baris harus berisi debit atau kredit.';
      if (lines.some(l => l.debit > 0 && l.credit > 0)) return 'Satu baris hanya boleh diisi debit atau kredit. Kosongkan sisi lainnya.';
      const d = sum('debit');
      const c = sum('credit');
      if (d !== c) return `Total debit (${fmt(d)}) harus sama dengan total kredit (${fmt(c)}).`;
      return null;
    },
    fields: [
      { name: 'entry_date', label: 'Tanggal saldo awal', type: 'date', required: true },
      { name: 'description', label: 'Keterangan', required: true, default: 'Saldo awal' },
      {
        name: 'lines', label: 'Saldo per akun', type: 'lines', minRows: 2, rowLayout: 'opening-balance',
        helpText: 'Isi satu sisi saja per akun. Debit dan kredit pada baris yang sama saling mengosongkan.',
        // Ringkasan keseimbangan di bawah baris, berubah saat user mengetik
        footer: rows => {
          const fmt = n => n.toLocaleString('id-ID');
          const d = rows.reduce((s, l) => s + (Number(l.debit) || 0), 0);
          const c = rows.reduce((s, l) => s + (Number(l.credit) || 0), 0);
          if (rows.length < 2) return { tone: 'bad', text: 'Saldo awal minimal terdiri dari dua baris akun.' };
          if (rows.some(l => l.debit > 0 && l.credit > 0)) {
            return { tone: 'bad', text: 'Satu baris hanya boleh diisi debit atau kredit. Kosongkan sisi lainnya.' };
          }
          if (!d && !c) return { tone: 'muted', text: 'Isi debit dan kredit untuk setiap akun.' };
          if (d === c) return { tone: 'ok', text: `Seimbang • Total ${fmt(d)}` };
          return { tone: 'bad', text: `Belum seimbang • Debit ${fmt(d)} · Kredit ${fmt(c)} · Selisih ${fmt(Math.abs(d - c))}` };
        },
        fields: [
          {
            name: 'account_id', label: 'Akun', type: 'select', optionsFrom: 'accounts', required: true,
            optionLabel: o => `${o.code} - ${o.name}`,
          },
          { name: 'debit', label: 'Debit', type: 'number', default: 0, clearWhenEntered: 'credit' },
          { name: 'credit', label: 'Kredit', type: 'number', default: 0, clearWhenEntered: 'debit' },
        ],
      },
    ],
  },
  taxes: {
    title: 'Tarif Pajak', path: '/api/v1/taxes', detail: true, create: true, update: true, remove: true,
    fields: [
      { name: 'code', label: 'Kode pajak', required: true },
      { name: 'name', label: 'Nama tarif', required: true },
      {
        name: 'tax_type', label: 'Berlaku untuk', type: 'select',
        options: [
          { value: 'both', label: 'Pembelian & Penjualan' },
          { value: 'purchase', label: 'Pembelian Saja (PPN Masukan)' },
          { value: 'sales', label: 'Penjualan Saja (PPN Keluaran)' },
        ],
        default: 'both', required: true,
      },
      { name: 'rate', label: 'Tarif (%)', type: 'number', required: true },
      { name: 'effective_from', label: 'Berlaku mulai', type: 'date', required: true },
      { name: 'effective_to', label: 'Berlaku sampai', type: 'date' },
      { name: 'is_default', label: 'Jadikan tarif default', type: 'checkbox', default: false },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
    listColumns: [
      { key: 'code', label: 'Kode' },
      { key: 'name', label: 'Nama Tarif' },
      { key: 'tax_type', label: 'Jenis' },
      { key: 'rate', label: 'Tarif (%)' },
      { key: 'effective_from', label: 'Mulai' },
      { key: 'effective_to', label: 'Sampai' },
      { key: 'is_default', label: 'Default' },
      { key: 'is_active', label: 'Aktif' },
    ],
  },
  'accounts-payable': { title: 'Hutang (AP)', path: '/api/v1/accounts-payable' },
  'accounts-receivable': { title: 'Piutang (AR)', path: '/api/v1/accounts-receivable' },

  // ============================================================
  // HRIS (schema hr, multi-company). Permission mapping khusus
  // karena backend memakai read/manage/create/update/delete terpisah.
  // ============================================================
  'hr-departments': {
    title: 'Departemen', path: '/api/v1/hr/departments', detail: true, create: true, update: true, remove: true,
    perms: { read: 'hr:organization:read', create: 'hr:organization:manage', update: 'hr:organization:manage', delete: 'hr:organization:manage' },
    listColumns: [
      { key: 'code', label: 'Kode' }, { key: 'name', label: 'Nama' },
      { key: 'parent_name', label: 'Induk' }, { key: 'is_active', label: 'Aktif' },
    ],
    fields: [
      { name: 'code', label: 'Kode', required: true },
      { name: 'name', label: 'Nama departemen', required: true },
      { name: 'parent_id', label: 'Departemen induk', type: 'select', optionsFrom: 'hr-departments', optionLabel: o => `${o.code} - ${o.name}` },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
  },
  'hr-jobs': {
    title: 'Jabatan', path: '/api/v1/hr/jobs', detail: true, create: true, update: true, remove: true,
    perms: { read: 'hr:organization:read', create: 'hr:organization:manage', update: 'hr:organization:manage', delete: 'hr:organization:manage' },
    listColumns: [
      { key: 'title', label: 'Jabatan' }, { key: 'job_level', label: 'Level' },
      { key: 'grade', label: 'Grade' }, { key: 'is_active', label: 'Aktif' },
    ],
    fields: [
      { name: 'title', label: 'Nama jabatan', required: true },
      { name: 'job_level', label: 'Level jabatan', type: 'number', default: 1 },
      { name: 'grade', label: 'Grade' },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
  },
  'hr-locations': {
    title: 'Lokasi Kerja', path: '/api/v1/hr/locations', detail: true, create: true, update: true, remove: true,
    perms: { read: 'hr:organization:read', create: 'hr:organization:manage', update: 'hr:organization:manage', delete: 'hr:organization:manage' },
    listColumns: [
      { key: 'name', label: 'Nama' }, { key: 'address', label: 'Alamat' }, { key: 'is_active', label: 'Aktif' },
    ],
    fields: [
      { name: 'name', label: 'Nama lokasi', required: true },
      { name: 'address', label: 'Alamat', type: 'textarea' },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
  },
  'hr-shifts': {
    title: 'Shift Kerja', path: '/api/v1/hr/shifts', detail: true, create: true, update: true, remove: true,
    perms: { read: 'hr:organization:read', create: 'hr:organization:manage', update: 'hr:organization:manage', delete: 'hr:organization:manage' },
    listColumns: [
      { key: 'name', label: 'Nama' }, { key: 'start_time', label: 'Masuk' }, { key: 'end_time', label: 'Pulang' },
      { key: 'break_minutes', label: 'Istirahat (menit)' }, { key: 'cross_midnight', label: 'Lintas Hari' },
      { key: 'is_active', label: 'Aktif' },
    ],
    fields: [
      { name: 'name', label: 'Nama shift', required: true },
      { name: 'start_time', label: 'Jam masuk (HH:MM)', required: true, default: '08:00' },
      { name: 'end_time', label: 'Jam pulang (HH:MM)', required: true, default: '17:00' },
      { name: 'break_minutes', label: 'Istirahat (menit)', type: 'number', default: 60 },
      { name: 'cross_midnight', label: 'Melewati tengah malam', type: 'checkbox', default: false },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
  },
  'hr-workers': {
    title: 'Karyawan', path: '/api/v1/hr/workers', detail: true, create: true, update: true, remove: true,
    perms: { read: 'hr:employees:read', create: 'hr:employees:create', update: 'hr:employees:update', delete: 'hr:employees:delete' },
    listColumns: [
      { key: 'worker_no', label: 'NIK Karyawan' }, { key: 'full_name', label: 'Nama' },
      { key: 'department_name', label: 'Departemen' }, { key: 'job_title', label: 'Jabatan' },
      { key: 'tax_status', label: 'Status Pajak' }, { key: 'status', label: 'Status' },
    ],
    fields: [
      { name: 'worker_no', label: 'Nomor karyawan', required: true },
      { name: 'full_name', label: 'Nama lengkap', required: true },
      { name: 'user_id', label: 'ID user ERP (opsional, untuk ESS)', type: 'number' },
      { name: 'tax_status', label: 'Status PTKP', type: 'select', default: 'TK/0',
        options: ['TK/0', 'TK/1', 'TK/2', 'TK/3', 'K/0', 'K/1', 'K/2', 'K/3'] },
      { name: 'status', label: 'Status karyawan', type: 'select', default: 'active',
        options: ['pre_hire', 'active', 'inactive', 'terminated'] },
      { name: 'join_date', label: 'Tanggal bergabung', type: 'date' },
      { name: 'exit_date', label: 'Tanggal keluar', type: 'date' },
      { name: 'nik', label: 'NIK' },
      { name: 'npwp', label: 'NPWP' },
      { name: 'contact', label: 'Kontak' },
      { name: 'address', label: 'Alamat', type: 'textarea' },
      { name: 'bank_name', label: 'Nama bank', only: 'create' },
      { name: 'bank_account', label: 'Nomor rekening', only: 'create' },
      { name: 'bank_account_name', label: 'Nama pemilik rekening', only: 'create' },
      { name: 'department_id', label: 'Departemen', type: 'select', optionsFrom: 'hr-departments', optionLabel: o => `${o.code} - ${o.name}`, only: 'create' },
      { name: 'job_id', label: 'Jabatan', type: 'select', optionsFrom: 'hr-jobs', only: 'create' },
      { name: 'location_id', label: 'Lokasi', type: 'select', optionsFrom: 'hr-locations', only: 'create' },
      { name: 'manager_id', label: 'Atasan (ID karyawan)', type: 'number', only: 'create' },
      { name: 'employment_type', label: 'Tipe kepegawaian', type: 'select', default: 'permanent', only: 'create',
        options: [{ value: 'permanent', label: 'Tetap' }, { value: 'contract', label: 'Kontrak' }, { value: 'intern', label: 'Magang' }] },
    ],
  },
  'hr-leave-types': {
    title: 'Jenis Cuti', path: '/api/v1/hr/leave/types', detail: false, create: true, update: true, remove: true,
    perms: { read: 'hr:leave:read', create: 'hr:leave:manage', update: 'hr:leave:manage', delete: 'hr:leave:manage' },
    listColumns: [
      { key: 'code', label: 'Kode' }, { key: 'name', label: 'Nama' },
      { key: 'is_paid', label: 'Dibayar' }, { key: 'requires_attachment', label: 'Lampiran' },
      { key: 'accrual_amount', label: 'Akrual/Tahun' }, { key: 'is_active', label: 'Aktif' },
    ],
    fields: [
      { name: 'code', label: 'Kode', required: true },
      { name: 'name', label: 'Nama jenis cuti', required: true },
      { name: 'is_paid', label: 'Cuti dibayar', type: 'checkbox', default: true },
      { name: 'requires_attachment', label: 'Wajib lampiran', type: 'checkbox', default: false },
      { name: 'accrual_amount', label: 'Akrual per tahun (hari)', type: 'number', default: 0 },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
  },
  'hr-pay-components': {
    title: 'Komponen Gaji', path: '/api/v1/hr/payroll/components', detail: false, create: true, update: true, remove: true,
    perms: { read: 'hr:payroll:read', create: 'hr:payroll:manage', update: 'hr:payroll:manage', delete: 'hr:payroll:manage' },
    listColumns: [
      { key: 'code', label: 'Kode' }, { key: 'name', label: 'Nama' },
      { key: 'component_type', label: 'Tipe' }, { key: 'calculation_type', label: 'Perhitungan' },
      { key: 'amount', label: 'Nominal' }, { key: 'percentage', label: 'Persen' },
      { key: 'taxable', label: 'Kena Pajak' }, { key: 'is_active', label: 'Aktif' },
    ],
    fields: [
      { name: 'code', label: 'Kode', required: true },
      { name: 'name', label: 'Nama komponen', required: true },
      { name: 'component_type', label: 'Tipe', type: 'select', required: true,
        options: [{ value: 'earning', label: 'Pendapatan' }, { value: 'deduction', label: 'Potongan' }] },
      { name: 'calculation_type', label: 'Cara hitung', type: 'select', default: 'fixed',
        options: [{ value: 'fixed', label: 'Nominal tetap' }, { value: 'percent_of_basic', label: 'Persen dari gaji pokok' }] },
      { name: 'amount', label: 'Nominal', type: 'currency', default: 0 },
      { name: 'percentage', label: 'Persen (%)', type: 'number', default: 0 },
      { name: 'taxable', label: 'Kena pajak', type: 'checkbox', default: true },
      { name: 'is_active', label: 'Aktif', type: 'checkbox', default: true },
    ],
  },
  'hr-compensations': {
    title: 'Kompensasi Karyawan', path: '/api/v1/hr/payroll/compensations', detail: false, create: true, remove: true,
    perms: { read: 'hr:payroll:read', create: 'hr:payroll:manage', delete: 'hr:payroll:manage' },
    listColumns: [
      { key: 'worker_no', label: 'NIK Karyawan' }, { key: 'worker_name', label: 'Nama' },
      { key: 'component_code', label: 'Kode Komponen' }, { key: 'component_name', label: 'Komponen' },
      { key: 'amount', label: 'Nominal' }, { key: 'effective_from', label: 'Mulai Berlaku' },
      { key: 'effective_to', label: 'Sampai' },
    ],
    fields: [
      { name: 'worker_id', label: 'Karyawan', type: 'select', optionsFrom: 'hr-workers', required: true,
        optionLabel: o => `${o.worker_no} - ${o.full_name}` },
      { name: 'component_id', label: 'Komponen gaji', type: 'select', optionsFrom: 'hr-pay-components', required: true,
        optionLabel: o => `${o.code} - ${o.name}` },
      { name: 'amount', label: 'Nominal', type: 'currency', required: true },
      { name: 'effective_from', label: 'Berlaku mulai', type: 'date', required: true },
      { name: 'effective_to', label: 'Berlaku sampai (opsional)', type: 'date' },
    ],
  },
  'hr-payslips': {
    title: 'Slip Gaji', path: '/api/v1/hr/payroll/payslips', detail: true,
    perms: { read: 'hr:payroll:read' },
    listColumns: [
      { key: 'payslip_number', label: 'Nomor Slip' }, { key: 'period', label: 'Periode' },
      { key: 'worker_no', label: 'NIK Karyawan' }, { key: 'worker_name', label: 'Nama' },
      { key: 'gross', label: 'Bruto' }, { key: 'net', label: 'Bersih' },
      { key: 'published_at', label: 'Diterbitkan' },
    ],
  },
};

export const reports = [
  { slug: 'sales', title: 'Laporan Penjualan' },
  { slug: 'purchases', title: 'Laporan Pembelian' },
  { slug: 'inventory', title: 'Laporan Inventori' },
  { slug: 'stock-movements', title: 'Laporan Pergerakan Stok' },
  { slug: 'accounts-payable', title: 'Laporan Hutang' },
  { slug: 'accounts-receivable', title: 'Laporan Piutang' },
  { slug: 'cash-flow', title: 'Arus Kas' },
  { slug: 'profit-loss', title: 'Laba Rugi' },
  { slug: 'balance-sheet', title: 'Neraca' },
  { slug: 'returns', title: 'Laporan Retur' },
];

export const menu = [
  { group: 'Pengguna', items: ['users', 'roles'] },
  { group: 'Master Data', items: ['products', 'product-categories', 'units', 'customers', 'suppliers'] },
  { group: 'Pengadaan', items: ['purchase-orders', 'goods-receipts', 'purchase-returns'] },
  { group: 'Inventori', items: ['warehouses', 'inventory', 'stock-movements', 'stock-adjustments', 'opening-stock'] },
  { group: 'Penjualan', items: ['sales-orders', 'sales-returns'] },
  { group: 'Keuangan', items: ['accounts', 'taxes', 'journal-entries', 'opening-balance', 'payments', 'return-refunds', 'accounts-payable', 'accounts-receivable'] },
  { group: 'HRIS', items: ['hr-workers', 'hr-departments', 'hr-jobs', 'hr-locations', 'hr-shifts', 'hr-leave-types'] },
  { group: 'Penggajian', items: ['hr-pay-components', 'hr-compensations', 'hr-payslips'] },
];

// Menu operasional HR/ESS yang memakai halaman khusus (bukan resource generik).
export const customMenu = [
  { key: 'ess', label: 'ESS Saya', to: '/ess', group: 'Employee Self-Service', perm: null, always: true },
  { key: 'hr-attendance', label: 'Timesheet & Absensi', to: '/hr/attendance', group: 'Operasional HR', perm: 'hr:attendance:read' },
  { key: 'hr-leave', label: 'Persetujuan Cuti', to: '/hr/leave', group: 'Operasional HR', perm: 'hr:leave:read' },
  { key: 'hr-payroll', label: 'Proses Payroll', to: '/hr/payroll', group: 'Operasional HR', perm: 'hr:payroll:read' },
  { key: 'companies', label: 'Perusahaan', to: '/companies', group: 'Operasional HR', perm: 'companies:read' },
];
// ===== Kolom list per modul (menampilkan kode, bukan ID) =====
// Jika modul tidak punya listColumns, kolom diambil otomatis dan kolom ID disembunyikan.
Object.assign(resources.payments, {
  listColumns: [
    { key: 'payment_number', label: 'No. Pembayaran' },
    { key: 'payment_type', label: 'Jenis' },
    { key: 'number', label: 'No. Referensi (SO/PO)' },
    { key: 'account_name', label: 'Akun Kas / Bank' },
    { key: 'amount', label: 'Jumlah' },
    { key: 'payment_date', label: 'Tanggal' },
    { key: 'payment_method', label: 'Metode' },
    { key: 'status', label: 'Status' },
  ],
});

Object.assign(resources['purchase-orders'], {
  listColumns: [
    { key: 'po_number', label: 'No. PO' },
    { key: 'supplier_name', label: 'Supplier' },
    { key: 'order_date', label: 'Tanggal Order' },
    { key: 'subtotal', label: 'Subtotal' },
    { key: 'tax_amount', label: 'Pajak' },
    { key: 'total_amount', label: 'Total' },
  ],
});

Object.assign(resources['sales-orders'], {
  listColumns: [
    { key: 'so_number', label: 'No. SO' },
    { key: 'customer_name', label: 'Pelanggan' },
    { key: 'warehouse_name', label: 'Gudang' },
    { key: 'order_date', label: 'Tanggal Order' },
    { key: 'subtotal', label: 'Subtotal' },
    { key: 'tax_amount', label: 'Pajak' },
    { key: 'total_amount', label: 'Total' },
  ],
});

Object.assign(resources['goods-receipts'], {
  listColumns: [
    { key: 'gr_number', label: 'No. GR' },
    { key: 'po_number', label: 'No. PO' },
    { key: 'warehouse_name', label: 'Gudang' },
    { key: 'receipt_date', label: 'Tanggal Terima' },
    { key: 'notes', label: 'Catatan' },
  ],
});

Object.assign(resources['purchase-returns'], {
  listColumns: [
    { key: 'pr_number', label: 'No. Retur' },
    { key: 'po_number', label: 'No. PO' },
    { key: 'supplier_name', label: 'Supplier' },
    { key: 'warehouse_name', label: 'Gudang' },
    { key: 'return_date', label: 'Tanggal Retur' },
    { key: 'total_amount', label: 'Total' },
    { key: 'refund_amount', label: 'Nilai Refund' },
    { key: 'refund_status', label: 'Status Refund' },
  ],
});

Object.assign(resources['sales-returns'], {
  listColumns: [
    { key: 'sr_number', label: 'No. Retur' },
    { key: 'so_number', label: 'No. SO' },
    { key: 'customer_name', label: 'Pelanggan' },
    { key: 'warehouse_name', label: 'Gudang' },
    { key: 'return_date', label: 'Tanggal Retur' },
    { key: 'total_amount', label: 'Total' },
    { key: 'refund_amount', label: 'Nilai Refund' },
    { key: 'refund_status', label: 'Status Refund' },
  ],
});

Object.assign(resources.products, {
  listColumns: [
    { key: 'code', label: 'Kode' },
    { key: 'name', label: 'Nama Produk' },
    { key: 'category_name', label: 'Kategori' },
    { key: 'unit_name', label: 'Satuan' },
    { key: 'cost', label: 'Harga' },
  ],
});

Object.assign(resources.customers, {
  listColumns: [
    { key: 'code', label: 'Kode' },
    { key: 'name', label: 'Nama' },
    { key: 'phone', label: 'Telepon' },
    { key: 'email', label: 'Email' },
  ],
});

Object.assign(resources.suppliers, {
  listColumns: [
    { key: 'code', label: 'Kode' },
    { key: 'name', label: 'Nama' },
    { key: 'phone', label: 'Telepon' },
    { key: 'email', label: 'Email' },
  ],
});

// Pemetaan modul ke prefix permission backend (lihat router.go).
// Aksi dibentuk otomatis: `${PERM[key]}:read|create|update|delete`.
export const PERM = {
  users: 'users',
  roles: 'roles',
  products: 'products',
  'product-categories': 'products',
  units: 'products',
  customers: 'customers',
  suppliers: 'suppliers',
  'purchase-orders': 'purchases',
  'goods-receipts': 'purchases',
  'purchase-returns': 'purchases',
  warehouses: 'inventory',
  inventory: 'inventory',
  'stock-movements': 'inventory',
  'stock-adjustments': 'inventory',
  'opening-stock': 'inventory',
  'sales-orders': 'sales',
  'sales-returns': 'sales',
  accounts: 'finance',
  taxes: 'finance',
  'journal-entries': 'finance',
  payments: 'finance',
  'return-refunds': 'finance',
  'accounts-payable': 'finance',
  'accounts-receivable': 'finance',
  'opening-balance': 'finance',
  'hr-departments': 'hr:organization',
  'hr-jobs': 'hr:organization',
  'hr-locations': 'hr:organization',
  'hr-shifts': 'hr:organization',
  'hr-workers': 'hr:employees',
  'hr-leave-types': 'hr:leave',
  'hr-pay-components': 'hr:payroll',
  'hr-compensations': 'hr:payroll',
  'hr-payslips': 'hr:payroll',
};

export const permFor = (key, action) => {
  const override = resources[key]?.perms?.[action];
  if (override) return override;
  return `${PERM[key]}:${action}`;
};

// Return approval uses dedicated backend permissions.
export const STATUS_ACTION = {
  'purchase-returns': 'approve',
  'sales-returns': 'approve',
  'payments': 'approve',
};
export const statusPermFor = key => permFor(key, STATUS_ACTION[key] || 'update');

export const canEditResourceRow = (r, row) => {
  if (!r?.update) return false;
  if (typeof r.canEditRow === 'function' && !r.canEditRow(row)) return false;
  if (!r.statuses) return true;
  const allowed = r.editableStatuses || ['draft'];
  return allowed.includes(row?.status);
};

export const canDeleteResourceRow = (r, row) => {
  if (!r?.remove) return false;
  if (typeof r.canDeleteRow === 'function' && !r.canDeleteRow(row)) return false;
  if (!r.statuses) return true;
  const allowed = r.deletableStatuses || r.editableStatuses || ['draft'];
  return allowed.includes(row?.status);
};

// Konfigurasi visibilitas sidebar per role.
// - Key = nama role (sesuai role di backend, huruf kecil).
// - groups: daftar grup menu yang ditampilkan; nilai '*' = semua item di grup, atau array item key.
// - reports/audit: tampilkan menu Laporan / Audit log.
// - Role yang TIDAK ada di sini otomatis memakai filter permission bawaan (aman untuk role baru).
// Tambahkan role baru di sini saat role baru dibuat.
export const ROLE_SIDEBAR_STORAGE_KEY = 'erp_role_sidebar_config';

export const ROLE_SIDEBAR = {
  finance: {
    groups: {
      Keuangan: '*',
      Penggajian: '*',
    },
    reports: true,
    audit: true,
  },
  scm: {
    groups: {
      'Master Data': ['products', 'product-categories', 'units', 'suppliers'],
      Pengadaan: '*',
      Inventori: '*',
    },
    reports: true,
    audit: false,
  },
  sales: {
    groups: {
      'Master Data': ['products', 'customers'],
      Penjualan: '*',
    },
    reports: true,
    audit: false,
  },
  hr: {
    groups: {
      Pengguna: '*',
      HRIS: '*',
      Penggajian: '*',
    },
    reports: true,
    audit: true,
  },
  manager: {
    groups: {
      HRIS: ['hr-workers', 'hr-departments', 'hr-shifts', 'hr-leave-types'],
    },
    reports: false,
    audit: false,
  },
};