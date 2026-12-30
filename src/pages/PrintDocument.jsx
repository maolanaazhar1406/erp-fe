import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { ArrowLeftOutlined, PrinterOutlined } from '@ant-design/icons';
import { api, errMsg } from '../api/client';
import { resources } from '../config/resources';
import { formatDate } from '../utils/date';

const COMPANY = { name: 'PT Small ERP Indonesia', address: 'Jl. Contoh No. 1, Jakarta', phone: '021-000000' };

const rp = n => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
const qty = n => Number(n || 0).toLocaleString('id-ID');

const JOURNAL_COLUMNS = [
  { label: 'No', value: (_, i) => i + 1 },
  { label: 'Akun', value: it => `${it.account_code ? `${it.account_code} - ` : ''}${it.account_name || '-'}` },
  { label: 'Keterangan', value: it => it.description || '-' },
  { label: 'Debit', align: 'r', value: it => rp(it.debit) },
  { label: 'Kredit', align: 'r', value: it => rp(it.credit) },
];

const DOCS = {
  'purchase-orders': {
    title: 'Purchase Order', no: 'po_number', partyLabel: 'Supplier', party: 'supplier_name',
    meta: d => [['Tanggal order', formatDate(d.order_date)], ['Status', d.status]],
    items: d => d.items || [],
    total: d => d.total_amount,
  },
  'sales-orders': {
    title: 'Sales Order', no: 'so_number', partyLabel: 'Pelanggan', party: 'customer_name',
    meta: d => [
      ...(d.warehouse_name ? [['Gudang', d.warehouse_name]] : []),
      ['Tanggal order', formatDate(d.order_date)],
      ['Status', d.status],
    ],
    items: d => d.items || [],
    total: d => d.total_amount,
  },
  'goods-receipts': {
    title: 'Goods Receipt', no: 'gr_number', partyLabel: 'Purchase Order', party: 'po_number',
    meta: d => [
      ...(d.warehouse_name ? [['Gudang', d.warehouse_name]] : []),
      ['Tanggal terima', formatDate(d.receipt_date)],
    ],
    items: d => (d.items || []).map(it => ({ ...it, quantity: it.quantity_received })),
    showPrice: false,
    total: d => d.total_amount,
  },
  'purchase-returns': {
    title: 'Retur Pembelian', no: 'pr_number', partyLabel: 'Supplier', party: 'supplier_name',
    meta: d => [
      ...(d.po_number ? [['No. PO', d.po_number]] : []),
      ...(d.warehouse_name ? [['Gudang', d.warehouse_name]] : []),
      ['Tanggal retur', formatDate(d.return_date)],
      ['Status', d.status],
      ...(Number(d.refund_amount) > 0 ? [['Nilai Refund', rp(d.refund_amount)], ['Status Refund', d.refund_status]] : []),
    ],
    items: d => (d.items || []).map(it => ({ ...it, quantity: it.quantity_returned })),
    total: d => d.total_amount,
  },
  'sales-returns': {
    title: 'Retur Penjualan', no: 'sr_number', partyLabel: 'Pelanggan', party: 'customer_name',
    meta: d => [
      ...(d.so_number ? [['No. SO', d.so_number]] : []),
      ...(d.warehouse_name ? [['Gudang', d.warehouse_name]] : []),
      ['Tanggal retur', formatDate(d.return_date)],
      ['Status', d.status],
      ...(Number(d.refund_amount) > 0 ? [['Nilai Refund', rp(d.refund_amount)], ['Status Refund', d.refund_status]] : []),
    ],
    items: d => (d.items || []).map(it => ({ ...it, quantity: it.quantity_returned })),
    total: d => d.total_amount,
  },
  'journal-entries': {
    title: 'Jurnal Umum', no: 'entry_number',
    partyLabel: 'Referensi',
    party: d => (d.reference_type ? `${d.reference_type}${d.reference_id ? ` #${d.reference_id}` : ''}` : '-'),
    meta: d => [['Tanggal', formatDate(d.entry_date)], ['Keterangan', d.description]],
    items: d => d.lines || [],
    columns: JOURNAL_COLUMNS,
    total: d => (d.lines || []).reduce((s, l) => s + Number(l.debit || 0), 0),
    totalLabel: 'Total Debit',
  },
  'opening-balance': {
    title: 'Saldo Awal', no: 'entry_number', partyLabel: 'Keterangan', party: 'description',
    meta: d => [['Tanggal', formatDate(d.entry_date)]],
    items: d => d.lines || [],
    columns: JOURNAL_COLUMNS,
    total: d => (d.lines || []).reduce((s, l) => s + Number(l.debit || 0), 0),
    totalLabel: 'Total Debit',
  },
  payments: {
    title: 'Bukti Pembayaran', no: 'payment_number', partyLabel: 'Referensi', party: 'number',
    meta: d => [
      ['Jenis', d.payment_type === 'receivable' ? 'Penerimaan' : 'Pengeluaran'],
      ['Tanggal bayar', formatDate(d.payment_date)],
      ['Metode', d.payment_method],
      ...(d.status ? [['Status', d.status === 'approved' ? 'Disetujui' : d.status === 'pending' ? 'Menunggu persetujuan' : d.status]] : []),
      ...(d.account_name ? [['Akun Kas / Bank', d.account_code ? `${d.account_code} - ${d.account_name}` : d.account_name]] : []),
    ],
    items: () => [],
    total: d => d.amount,
  },
  'return-refunds': {
    title: 'Pengembalian Dana Retur', no: 'refund_number', partyLabel: 'Retur',
    party: d => `${d.return_type === 'purchase_return' ? 'Retur Pembelian' : 'Retur Penjualan'} ${d.return_number || ''}`.trim(),
    meta: d => [
      ...(d.party_name ? [['Supplier / Pelanggan', d.party_name]] : []),
      ...(d.account_name ? [['Akun Kas / Bank', d.account_code ? `${d.account_code} - ${d.account_name}` : d.account_name]] : []),
      ['Tanggal pengembalian', formatDate(d.refund_date)],
      ['Metode', d.refund_method],
    ],
    items: () => [],
    total: d => d.amount,
  },
};

const DEFAULT_COLUMNS = cfg => [
  { label: 'No', value: (_, i) => i + 1 },
  { label: 'Produk', value: it => it.product_name || '-' },
  { label: 'Qty', align: 'r', value: it => qty(it.quantity ?? it.quantity_received) },
  ...(cfg.showPrice === false ? [] : [
    { label: 'Harga', align: 'r', value: it => rp(it.unit_price) },
    { label: 'Subtotal', align: 'r', value: it => rp(it.total_price ?? (Number(it.quantity || 0) * Number(it.unit_price || 0))) },
  ]),
];
export default function PrintDocument() {
  const { key, id } = useParams();
  const cfg = DOCS[key];
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!cfg) return;
    api.get(`${resources[key].path}/${id}`)
      .then(({ data }) => setD(data.data))
      .catch(e => setErr(errMsg(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, id]);

  if (!cfg) return <Box sx={{ p: 3 }}><Alert severity="warning">Dokumen ini tidak bisa dicetak.</Alert></Box>;
  if (err) return <Box sx={{ p: 3 }}><Alert severity="error">{err}</Alert></Box>;
  if (!d) return <Box sx={{ p: 3 }}><Typography>Memuat dokumen...</Typography></Box>;

  const items = cfg.items(d);
  const columns = cfg.columns || DEFAULT_COLUMNS(cfg);
  const sumItems = items.reduce((s, it) => s + Number(it.total_price ?? (Number(it.quantity || 0) * Number(it.unit_price || 0))), 0);
  const total = Number(cfg.total(d) ?? sumItems);
  const party = typeof cfg.party === 'function' ? cfg.party(d) : d[cfg.party];

  return (
    <div className="print-wrap">
      <Stack direction="row" spacing={1.25} className="print-bar no-print" justifyContent="space-between">
        <Button variant="outlined" color="secondary" startIcon={<ArrowLeftOutlined />} onClick={() => window.close()}>
          Tutup
        </Button>
        <Button variant="contained" startIcon={<PrinterOutlined />} onClick={() => window.print()}>
          Cetak / Simpan PDF
        </Button>
      </Stack>

      <article className="sheet">
        <header className="sheet-head">
          <div>
            <h1>{COMPANY.name}</h1>
            <p>{COMPANY.address}<br />Telp. {COMPANY.phone}</p>
          </div>
          <div className="sheet-title">
            <h2>{cfg.title}</h2>
            <b>{d[cfg.no]}</b>
          </div>
        </header>

        <section className="sheet-meta">
          <div><span>{cfg.partyLabel}</span><b>{party || '-'}</b></div>
          {cfg.meta(d).map(([k, v]) => (
            <div key={k}><span>{k}</span><b>{v || '-'}</b></div>
          ))}
        </section>

        {items.length > 0 && (
          <table className="sheet-table">
            <thead>
              <tr>
                {columns.map(col => (
                  <th key={col.label} className={col.align === 'r' ? 'r' : undefined}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  {columns.map(col => (
                    <td key={col.label} className={col.align === 'r' ? 'r' : undefined}>{col.value(it, i)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="sheet-total">
          {(Number(d.tax_amount) > 0 || Number(d.subtotal) > 0) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end', marginRight: 24, fontSize: 13 }}>
              <span>Subtotal: {rp(d.subtotal ?? sumItems)}</span>
              <span>Pajak ({Number(d.tax_rate || 0)}%): {rp(d.tax_amount || 0)}</span>
            </div>
          )}
          <span>{cfg.totalLabel || 'Total'}</span><b>{rp(total)}</b>
        </div>
        {d.notes && <p className="sheet-notes"><b>Catatan:</b> {d.notes}</p>}

        <footer className="sheet-sign">
          <div><span>Dibuat oleh</span></div>
          <div><span>Disetujui oleh</span></div>
        </footer>
      </article>
    </div>
  );
}
