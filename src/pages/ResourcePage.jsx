import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, FormControl, IconButton, InputAdornment,
  InputLabel, MenuItem, OutlinedInput, Select, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';
import {
  ArrowLeftOutlined, CloseCircleOutlined, DeleteOutlined, EditOutlined, EyeOutlined,
  InboxOutlined, LeftOutlined, PlusOutlined, PrinterOutlined, RightOutlined, SearchOutlined,
} from '@ant-design/icons';
import { api, errMsg, notifyError } from '../api/client';
import {
  resources, permFor, statusPermFor, canEditResourceRow, canDeleteResourceRow,
} from '../config/resources';
import { useAuth } from '../context/AuthContext';
import { useConfirm, useToast } from '../context/FeedbackContext';
import { fmt, label } from '../components/DataView';
import { isHiddenField } from '../utils/display';
import { statusLabel } from '../utils/approval';
import DetailView, { colorFor } from '../components/DetailView';
import FormModal from '../components/FormModal';
import StatusControl from '../components/StatusControl';
import Forbidden from '../components/Forbidden';
import ExportMenu from '../components/ExportMenu';
import MainCard from '../components/MainCard';
import { fetchAll, exportCSV, exportXLSX } from '../utils/export';
import { SkeletonLines, SkeletonTable, useDelayed } from '../components/Loading';

const visibleFields = (data, hide = []) =>
  hide.length ? Object.fromEntries(Object.entries(data).filter(([k]) => !hide.includes(k))) : data;

const PRINTABLE = ['purchase-orders', 'sales-orders', 'payments'];
const isPrintable = (r, k) => Boolean(r?.printable) || PRINTABLE.includes(k);

function autoColumns(row, hasStatus) {
  return Object.keys(row)
    .filter(c => row[c] === null || typeof row[c] !== 'object')
    .filter(c => !isHiddenField(c))
    .filter(c => !(hasStatus && c === 'status'))
    .slice(0, 8)
    .map(c => ({ key: c, label: label(c) }));
}

const rowLabel = row =>
  row.po_number || row.so_number || row.gr_number || row.pr_number || row.sr_number ||
  row.payment_number || row.refund_number || row.entry_number || row.code || row.name || 'Data ini';

function useDebounced(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export default function ResourcePage() {
  const { key, id } = useParams();
  const { can } = useAuth();
  const r = resources[key];
  if (!r) return <Alert severity="warning">Resource tidak ditemukan.</Alert>;
  if (!can(permFor(key, 'read'))) return <Forbidden />;
  return id
    ? <Detail key={`${key}-${id}`} k={key} r={r} id={id} />
    : <List key={key} k={key} r={r} />;
}

function List({ k, r }) {
  const { can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const qd = useDebounced(q.trim(), 300);
  const [warehouseId, setWarehouseId] = useState('');
  const [warehouses, setWarehouses] = useState([]);
  const [refresh, setRefresh] = useState(0);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [err, setErr] = useState('');

  const busy = useDelayed(loading, 200);
  const hasStatus = Boolean(r.statuses);
  const canCreate = Boolean(r.create) && can(permFor(k, 'create'));
  const canUpdate = Boolean(r.update) && can(permFor(k, 'update'));
  const canRemove = Boolean(r.remove) && can(permFor(k, 'delete'));
  const canStatus = hasStatus && can(statusPermFor(k));
  const showWarehouseFilter = Boolean(r.filterByWarehouse) && can(permFor('warehouses', 'read'));

  useEffect(() => {
    if (!showWarehouseFilter) return;
    let cancelled = false;
    api.get(resources.warehouses.path, { params: { per_page: 100 } })
      .then(({ data }) => { if (!cancelled) setWarehouses(data.data || []); })
      .catch(() => { if (!cancelled) setWarehouses([]); });
    return () => { cancelled = true; };
  }, [showWarehouseFilter]);

  useEffect(() => { setPage(1); }, [qd, warehouseId]);

  useEffect(() => {
    if (r.list === false) return;
    let cancelled = false;
    setLoading(true);
    setErr('');
    api.get(r.path, { params: { page, per_page: 10, q: qd || undefined, warehouse_id: warehouseId || undefined } })
      .then(({ data }) => {
        if (cancelled) return;
        setRows(data.data || []);
        setMeta(data.meta || null);
      })
      .catch(e => { if (!cancelled) setErr(errMsg(e)); })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
        setLoaded(true);
      });
    return () => { cancelled = true; };
  }, [r, page, refresh, qd, warehouseId]);

  const remove = async row => {
    const ok = await confirm({
      title: 'Hapus data?',
      message: `"${rowLabel(row)}" akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmText: 'Hapus',
      danger: true,
    });
    if (!ok) return;

    setDeletingId(row.id);
    try {
      await api.delete(`${r.path}/${row.id}`);
      toast.success(`${rowLabel(row)} berhasil dihapus`);
      setRefresh(x => x + 1);
    } catch (e) {
      notifyError(toast, e, 'Gagal menghapus');
    } finally {
      setDeletingId(null);
    }
  };

  const exportList = async format => {
    const all = await fetchAll(r.path, { q: qd || undefined, warehouse_id: warehouseId || undefined });
    if (!all.length) throw new Error('Tidak ada data untuk diekspor');
    const cols = r.listColumns || autoColumns(all[0], hasStatus);
    if (format === 'csv') exportCSV(all, cols, r.title);
    else await exportXLSX([{ name: r.title, rows: all, columns: cols }], r.title);
  };

  const columns = r.listColumns || autoColumns(rows[0] || {}, hasStatus);
  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / meta.per_page)) : 1;

  let content;
  if (r.list === false) {
    content = (
      <Typography variant="body1" color="text.secondary" sx={{ p: 3 }}>
        {canCreate ? 'Klik "Tambah" untuk membuat data baru.' : 'Tidak ada data untuk ditampilkan.'}
      </Typography>
    );
  } else if (rows.length === 0 && busy) {
    content = <SkeletonTable rows={6} cols={5} />;
  } else if (rows.length === 0 && loaded) {
    content = (
      <Stack alignItems="center" spacing={1} sx={{ py: 7, px: 2, textAlign: 'center' }}>
        <InboxOutlined style={{ fontSize: 36, opacity: 0.45 }} />
        <Typography variant="h5">{qd ? 'Tidak ada hasil' : 'Belum ada data'}</Typography>
        {qd ? (
          <Typography variant="body2" color="text.secondary">
            Coba kata kunci lain untuk "{qd}".
          </Typography>
        ) : (
          canCreate && (
            <Button variant="contained" size="small" startIcon={<PlusOutlined />} onClick={() => setModal({})} sx={{ mt: 1 }}>
              Tambah pertama
            </Button>
          )
        )}
      </Stack>
    );
  } else if (rows.length === 0) {
    content = null;
  } else {
    content = (
      <TableContainer sx={{ opacity: busy ? 0.55 : 1, transition: 'opacity 0.15s ease' }}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map(c => <TableCell key={c.key}>{c.label}</TableCell>)}
              {hasStatus && <TableCell>{canStatus ? 'Ubah status' : 'Status'}</TableCell>}
              <TableCell align="right">Aksi</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(row => (
              <TableRow key={row.id} hover>
                {columns.map(c => <TableCell key={c.key}>{fmt(row[c.key])}</TableCell>)}
                {hasStatus && (
                  <TableCell>
                    {canStatus ? (
                      <StatusControl
                        basePath={r.path}
                        id={row.id}
                        current={row.status}
                        options={r.statuses}
                        title={rowLabel(row)}
                        compact
                        onChanged={() => setRefresh(x => x + 1)}
                      />
                    ) : (
                      <Typography variant="body2" color="text.secondary">{statusLabel(row.status)}</Typography>
                    )}
                  </TableCell>
                )}
                <TableCell align="right">
                  <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                    {r.detail && (
                      <Tooltip title="Lihat detail">
                        <IconButton component={Link} to={`/r/${k}/${row.id}`} size="small" color="primary">
                          <EyeOutlined />
                        </IconButton>
                      </Tooltip>
                    )}
                    {isPrintable(r, k) && (
                      <Tooltip title="Cetak PDF">
                        <IconButton size="small" onClick={() => window.open(`/print/${k}/${row.id}`, '_blank')}>
                          <PrinterOutlined />
                        </IconButton>
                      </Tooltip>
                    )}
                    {canUpdate && canEditResourceRow(r, row) && (
                      <Tooltip title="Edit data">
                        <IconButton size="small" color="info" onClick={() => setModal({ row })}>
                          <EditOutlined />
                        </IconButton>
                      </Tooltip>
                    )}
                    {canRemove && canDeleteResourceRow(r, row) && (
                      <Tooltip title="Hapus data">
                        <span>
                          <IconButton
                            size="small"
                            color="error"
                            disabled={deletingId === row.id}
                            onClick={() => remove(row)}
                          >
                            {deletingId === row.id ? <CircularProgress size={14} color="inherit" /> : <DeleteOutlined />}
                          </IconButton>
                        </span>
                      </Tooltip>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Typography variant="h2">{r.title}</Typography>
        {canCreate && (
          <Button variant="contained" startIcon={<PlusOutlined />} onClick={() => setModal({})}>
            Tambah
          </Button>
        )}
      </Stack>

      <MainCard contentSX={{ p: 0 }}>
        {r.list !== false && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <OutlinedInput
              size="small"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder={`Cari ${r.title.toLowerCase()}...`}
              inputProps={{ 'aria-label': 'Cari data' }}
              sx={{ flex: { sm: '0 1 320px' } }}
              startAdornment={
                <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
                  <SearchOutlined />
                </InputAdornment>
              }
              endAdornment={
                q ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setQ('')} aria-label="Hapus pencarian">
                      <CloseCircleOutlined />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }
            />
            {showWarehouseFilter && (
              <FormControl size="small" sx={{ minWidth: { sm: 210 } }}>
                <InputLabel shrink>Gudang</InputLabel>
                <Select
                  displayEmpty
                  label="Gudang"
                  value={warehouseId}
                  onChange={e => setWarehouseId(e.target.value)}
                >
                  <MenuItem value="">
                    <Typography variant="body2" color="text.secondary">Semua gudang</Typography>
                  </MenuItem>
                  {warehouses.map(w => (
                    <MenuItem key={w.id} value={String(w.id)}>
                      {w.code ? `${w.code} - ${w.name}` : w.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
            <ExportMenu onExport={exportList} disabled={!meta || rows.length === 0} />
            {qd && meta && (
              <Typography variant="body2" color="text.secondary">
                {meta.total} hasil untuk "{qd}"
              </Typography>
            )}
          </Stack>
        )}

        {err && <Alert severity="error" sx={{ m: 2 }}>{err}</Alert>}
        {content}

        {meta && r.list !== false && (
          <Stack
            direction="row"
            justifyContent="flex-end"
            alignItems="center"
            spacing={1.5}
            sx={{ p: 1.75, borderTop: '1px solid', borderColor: 'divider' }}
          >
            {busy && <CircularProgress size={14} />}
            <Typography variant="body2" color="text.secondary">
              Total {meta.total} • Halaman {page} / {totalPages}
            </Typography>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              startIcon={<LeftOutlined />}
              disabled={page <= 1 || loading}
              onClick={() => setPage(p => p - 1)}
            >
              Prev
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              size="small"
              endIcon={<RightOutlined />}
              disabled={page >= totalPages || loading}
              onClick={() => setPage(p => p + 1)}
            >
              Next
            </Button>
          </Stack>
        )}
      </MainCard>

      {modal && (
        <FormModal
          r={r}
          row={modal.row}
          onClose={() => setModal(null)}
          onSaved={() => {
            const wasEdit = Boolean(modal?.row);
            setModal(null);
            setRefresh(x => x + 1);
            toast.success(wasEdit ? 'Perubahan berhasil disimpan' : 'Data berhasil ditambahkan');
          }}
        />
      )}
    </Stack>
  );
}

function Detail({ k, r, id }) {
  const { can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [edit, setEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [err, setErr] = useState('');

  const busy = useDelayed(loading, 200);
  const color = colorFor(k);
  const canUpdate = Boolean(r.update) && can(permFor(k, 'update'));
  const canRemove = Boolean(r.remove) && can(permFor(k, 'delete'));
  const canStatus = Boolean(r.statuses) && can(statusPermFor(k));

  const remove = async () => {
    const ok = await confirm({
      title: 'Hapus data?',
      message: `"${rowLabel(data)}" akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmText: 'Hapus',
      danger: true,
    });
    if (!ok) return;
    setDeleting(true);
    try {
      await api.delete(`${r.path}/${id}`);
      toast.success(`${rowLabel(data)} berhasil dihapus`);
      navigate(`/r/${k}`);
    } catch (e) {
      notifyError(toast, e, 'Gagal menghapus');
      setDeleting(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr('');
    api.get(`${r.path}/${id}`)
      .then(({ data }) => { if (!cancelled) setData(data.data); })
      .catch(e => { if (!cancelled) setErr(errMsg(e)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [r.path, id, refresh]);

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Button
          component={Link}
          to={`/r/${k}`}
          variant="text"
          color="secondary"
          startIcon={<ArrowLeftOutlined />}
        >
          Kembali ke {r.title}
        </Button>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          {r.statuses && data && (
            canStatus ? (
              <StatusControl
                basePath={r.path}
                id={id}
                current={data.status}
                options={r.statuses}
                title={rowLabel(data)}
                onChanged={() => setRefresh(x => x + 1)}
              />
            ) : (
              <Typography variant="body2" color="text.secondary">Status: {statusLabel(data.status)}</Typography>
            )
          )}
          {isPrintable(r, k) && data && (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<PrinterOutlined />}
              onClick={() => window.open(`/print/${k}/${id}`, '_blank')}
            >
              Cetak PDF
            </Button>
          )}
          {canUpdate && data && canEditResourceRow(r, data) && (
            <Button variant="contained" startIcon={<EditOutlined />} onClick={() => setEdit(true)}>
              Edit
            </Button>
          )}
          {canRemove && data && canDeleteResourceRow(r, data) && (
            <Button
              variant="outlined"
              color="error"
              startIcon={deleting ? <CircularProgress size={14} color="inherit" /> : <DeleteOutlined />}
              disabled={deleting}
              onClick={remove}
            >
              Hapus
            </Button>
          )}
        </Stack>
      </Stack>

      {err && <Alert severity="error">{err}</Alert>}
      {!data && !err && busy && <MainCard><SkeletonLines /></MainCard>}
      {data && (
        <Box sx={{ opacity: busy ? 0.6 : 1, transition: 'opacity 0.15s ease' }}>
          <DetailView data={visibleFields(data, r.detailHide)} color={color} />
        </Box>
      )}

      {edit && (
        <FormModal
          r={r}
          row={data}
          onClose={() => setEdit(false)}
          onSaved={() => {
            setEdit(false);
            setRefresh(x => x + 1);
            toast.success('Perubahan berhasil disimpan');
          }}
        />
      )}
    </Stack>
  );
}
