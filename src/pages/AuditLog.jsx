import { useEffect, useState } from 'react';
import {
  Alert, Button, Chip, CircularProgress, InputAdornment, OutlinedInput, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, ToggleButton,
  ToggleButtonGroup, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { HistoryOutlined, LeftOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons';
import { api, errMsg } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { resources } from '../config/resources';
import { formatDate } from '../utils/date';
import Forbidden from '../components/Forbidden';
import MainCard from '../components/MainCard';
import { SkeletonTable } from '../components/Loading';

const METHODS = ['', 'POST', 'PUT', 'PATCH', 'DELETE'];
const ACTION = { POST: 'Membuat', PUT: 'Mengubah', PATCH: 'Mengubah', DELETE: 'Menghapus' };
const METHOD_COLOR = {
  POST: '#52c41a',
  PUT: '#1677ff',
  PATCH: '#faad14',
  DELETE: '#ff4d4f',
};

export default function AuditLog() {
  const theme = useTheme();
  const { can } = useAuth();
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [qd, setQd] = useState('');
  const [method, setMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    const t = setTimeout(() => { setQd(q.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    if (!can('audit:read')) return;
    let cancelled = false;
    setLoading(true);
    setErr('');
    api.get('/api/v1/audit-logs', {
      params: { page, per_page: 15, q: qd || undefined, method: method || undefined },
    })
      .then(({ data }) => { if (!cancelled) { setRows(data.data || []); setMeta(data.meta); } })
      .catch(e => { if (!cancelled) setErr(errMsg(e)); })
      .finally(() => { if (!cancelled) { setLoading(false); setLoaded(true); } });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, qd, method]);

  if (!can('audit:read')) return <Forbidden />;

  const totalPages = meta ? Math.max(1, Math.ceil(meta.total / meta.per_page)) : 1;

  return (
    <Stack spacing={2}>
      <div>
        <Typography variant="h2">Audit log</Typography>
        <Typography variant="body1" color="text.secondary">
          Riwayat perubahan data oleh pengguna.
        </Typography>
      </div>

      <MainCard contentSX={{ p: 0 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <OutlinedInput
            size="small"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Cari pengguna, path, modul..."
            sx={{ flex: { md: '0 1 300px' } }}
            startAdornment={
              <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
                <SearchOutlined />
              </InputAdornment>
            }
          />
          <ToggleButtonGroup
            size="small"
            exclusive
            color="primary"
            value={method}
            onChange={(_, val) => { if (val !== null) { setMethod(val); setPage(1); } }}
          >
            {METHODS.map(m => (
              <ToggleButton key={m || 'all'} value={m} sx={{ textTransform: 'none', px: 1.5 }}>
                {m || 'Semua'}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {loading && <CircularProgress size={16} />}
        </Stack>

        {err && <Alert severity="error" sx={{ m: 2 }}>{err}</Alert>}

        {!loaded ? (
          <SkeletonTable rows={6} cols={6} />
        ) : rows.length === 0 ? (
          <Stack alignItems="center" spacing={1} sx={{ py: 7, px: 2, textAlign: 'center' }}>
            <HistoryOutlined style={{ fontSize: 36, opacity: 0.45 }} />
            <Typography variant="h5">Belum ada aktivitas</Typography>
          </Stack>
        ) : (
          <TableContainer sx={{ opacity: loading ? 0.55 : 1, transition: 'opacity 0.15s ease' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Waktu</TableCell>
                  <TableCell>Pengguna</TableCell>
                  <TableCell>Aksi</TableCell>
                  <TableCell>Modul</TableCell>
                  <TableCell>Data</TableCell>
                  <TableCell>Hasil</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map(a => {
                  const mc = METHOD_COLOR[a.method] || theme.palette.text.secondary;
                  const ok = a.status_code < 400;
                  const sc = ok ? theme.palette.success.main : theme.palette.error.main;
                  return (
                    <TableRow key={a.id} hover>
                      <TableCell>
                        {formatDate(a.created_at)}{' '}
                        <Typography component="span" variant="caption" color="text.secondary">
                          {new Date(a.created_at).toLocaleTimeString('id-ID')}
                        </Typography>
                      </TableCell>
                      <TableCell>{a.username || '-'}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Chip
                            size="small"
                            label={a.method}
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.68rem',
                              height: 20,
                              color: mc,
                              bgcolor: alpha(mc, 0.12),
                            }}
                          />
                          <span>{ACTION[a.method] || ''}</span>
                        </Stack>
                      </TableCell>
                      <TableCell>{resources[a.resource]?.title || a.resource || '-'}</TableCell>
                      <TableCell>{a.record_id ? `#${a.record_id}` : '-'}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={ok ? 'Berhasil' : `Gagal (${a.status_code})`}
                          sx={{
                            fontWeight: 600,
                            color: sc,
                            bgcolor: alpha(sc, 0.12),
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {meta && (
          <Stack
            direction="row"
            justifyContent="flex-end"
            alignItems="center"
            spacing={1.5}
            sx={{ p: 1.75, borderTop: '1px solid', borderColor: 'divider' }}
          >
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
    </Stack>
  );
}
