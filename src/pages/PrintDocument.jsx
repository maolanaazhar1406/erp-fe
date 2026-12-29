import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { ArrowLeftOutlined, PrinterOutlined } from '@ant-design/icons';
import { api, errMsg } from '../api/client';
import { resources } from '../config/resources';
import { formatDate } from '../utils/date';

const COMPANY = { name: 'PT Small ERP Indonesia', address: 'Jl. Contoh No. 1, Jakarta', phone: '021-000000' };

const rp = n => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;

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
  payments: {
    title: 'Bukti Pembayaran', no: 'payment_number', partyLabel: 'Referensi', party: 'number',
    meta: d => [
      ['Jenis', d.payment_type === 'receivable' ? 'Penerimaan' : 'Pengeluaran'],
      ['Tanggal bayar', formatDate(d.payment_date)],
      ['Metode', d.payment_method],
      ...(d.account_name ? [['Akun Kas / Bank', d.account_code ? `${d.account_code} - ${d.account_name}` : d.account_name]] : []),
    ],
    items: () => [],
    total: d => d.amount,
  },
};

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
  const sumItems = items.reduce((s, it) => s + Number(it.total_price ?? it.quantity * it.unit_price), 0);
  const total = Number(cfg.total(d) ?? sumItems);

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
          <div><span>{cfg.partyLabel}</span><b>{d[cfg.party] || '-'}</b></div>
          {cfg.meta(d).map(([k, v]) => (
            <div key={k}><span>{k}</span><b>{v || '-'}</b></div>
          ))}
        </section>

        {items.length > 0 && (
          <table className="sheet-table">
            <thead>
              <tr>
                <th>No</th><th>Produk</th><th className="r">Qty</th><th className="r">Harga</th><th className="r">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{it.product_name || '-'}</td>
                  <td className="r">{it.quantity}</td>
                  <td className="r">{rp(it.unit_price)}</td>
                  <td className="r">{rp(it.total_price ?? it.quantity * it.unit_price)}</td>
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
          <span>Total</span><b>{rp(total)}</b>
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
