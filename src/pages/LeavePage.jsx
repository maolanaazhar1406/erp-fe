import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, FormControl, InputLabel, MenuItem, Paper, Select, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import { CheckOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons';
import { api, notifyError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useConfirm, useToast } from '../context/FeedbackContext';
import MainCard from '../components/MainCard';
import { leaveStatusLabel } from '../utils/hr';

const statusColor = { pending: 'warning', approved: 'success', rejected: 'error', cancelled: 'default' };

export default function LeavePage() {
  const { can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [acting, setActing] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const canApprove = can('hr:leave:approve');
  const canManage = can('hr:leave:manage');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/v1/hr/leave/requests', {
        params: { per_page: 100, status: status || undefined },
      });
      setRows(data.data || []);
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat pengajuan cuti');
    } finally {
      setLoading(false);
    }
  }, [status, toast]);

  useEffect(() => { load(); }, [load]);

  const approve = async row => {
    const ok = await confirm({
      title: 'Setujui pengajuan cuti?',
      message: `Setujui cuti ${row.worker_name || row.worker_no} (${row.start_date} s/d ${row.end_date}, ${Number(row.days || 0)} hari)? Saldo cuti akan dipotong dan event leave.approved dikirim ke outbox.`,
      confirmText: 'Setujui',
    });
    if (!ok) return;
    setActing(row.id);
    try {
      await api.post(`/api/v1/hr/leave/requests/${row.id}/approve`, {});
      toast.success('Pengajuan cuti disetujui');
      await load();
    } catch (e) {
      notifyError(toast, e, 'Gagal menyetujui cuti');
    } finally {
      setActing(null);
    }
  };

  const reject = async () => {
    if (!rejectTarget) return;
    setActing(rejectTarget.id);
    try {
      await api.post(`/api/v1/hr/leave/requests/${rejectTarget.id}/reject`, { reason: rejectReason });
      toast.success('Pengajuan cuti ditolak');
      setRejectTarget(null);
      setRejectReason('');
      await load();
    } catch (e) {
      notifyError(toast, e, 'Gagal menolak cuti');
    } finally {
      setActing(null);
    }
  };

  const cancel = async row => {
    const ok = await confirm({
      title: 'Batalkan pengajuan cuti?',
      message: `Batalkan pengajuan cuti ${row.worker_name || row.worker_no}?`,
      confirmText: 'Batalkan Cuti',
      danger: true,
    });
    if (!ok) return;
    setActing(row.id);
    try {
      await api.post(`/api/v1/hr/leave/requests/${row.id}/cancel`);
      toast.success('Pengajuan cuti dibatalkan');
      await load();
    } catch (e) {
      notifyError(toast, e, 'Gagal membatalkan cuti');
    } finally {
      setActing(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Box>
          <Typography variant="h2">Persetujuan Cuti</Typography>
          <Typography variant="body1" color="text.secondary">
            Setujui atau tolak pengajuan cuti karyawan. Persetujuan menambah entri ledger saldo secara append-only.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={load} disabled={loading}>Muat ulang</Button>
      </Stack>

      {!canApprove && (
        <Alert severity="info">Anda dapat melihat daftar ini, tetapi hanya role dengan izin <code>hr:leave:approve</code> yang dapat menyetujui/menolak.</Alert>
      )}

      <MainCard contentSX={{ p: 0 }}>
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel shrink>Status</InputLabel>
            <Select displayEmpty label="Status" value={status} onChange={e => setStatus(e.target.value)}>
              <MenuItem value="">Semua status</MenuItem>
              <MenuItem value="pending">Menunggu</MenuItem>
              <MenuItem value="approved">Disetujui</MenuItem>
              <MenuItem value="rejected">Ditolak</MenuItem>
              <MenuItem value="cancelled">Dibatalkan</MenuItem>
            </Select>
          </FormControl>
          {loading && <CircularProgress size={18} />}
        </Stack>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Karyawan</TableCell><TableCell>Jenis Cuti</TableCell><TableCell>Tanggal</TableCell>
                <TableCell>Hari</TableCell><TableCell>Alasan</TableCell><TableCell>Status</TableCell>
                <TableCell>Diputuskan</TableCell><TableCell align="right">Aksi</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow><TableCell colSpan={8}><Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>Tidak ada pengajuan cuti.</Typography></TableCell></TableRow>
              ) : rows.map(row => (
                <TableRow key={row.id} hover>
                  <TableCell>{row.worker_name || '-'} <Typography component="span" variant="caption" color="text.secondary">({row.worker_no})</Typography></TableCell>
                  <TableCell>{row.leave_type_name || row.leave_type_code}</TableCell>
                  <TableCell>{row.start_date} s/d {row.end_date}</TableCell>
                  <TableCell>{Number(row.days || 0).toLocaleString('id-ID')}{row.half_day ? ' (½)' : ''}</TableCell>
                  <TableCell>{row.reason || '-'}</TableCell>
                  <TableCell><Chip size="small" label={leaveStatusLabel(row.status)} color={statusColor[row.status] || 'default'} /></TableCell>
                  <TableCell>
                    {row.approved_by_name ? `${row.approved_by_name}` : '-'}
                    {row.rejection_reason ? <Typography variant="caption" display="block" color="error.main">{row.rejection_reason}</Typography> : null}
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                      {row.status === 'pending' && canApprove && (
                        <>
                          <Button
                            size="small" variant="contained" color="success" startIcon={<CheckOutlined />}
                            disabled={acting !== null} onClick={() => approve(row)}
                          >
                            Setujui
                          </Button>
                          <Button
                            size="small" variant="outlined" color="error" startIcon={<CloseOutlined />}
                            disabled={acting !== null} onClick={() => { setRejectTarget(row); setRejectReason(''); }}
                          >
                            Tolak
                          </Button>
                        </>
                      )}
                      {['pending', 'approved'].includes(row.status) && (canManage || canApprove) && (
                        <Button size="small" color="secondary" disabled={acting !== null} onClick={() => cancel(row)}>
                          Batalkan
                        </Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </MainCard>

      <Dialog open={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Tolak Pengajuan Cuti</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {rejectTarget?.worker_name} • {rejectTarget?.start_date} s/d {rejectTarget?.end_date}
          </Typography>
          <TextField
            fullWidth multiline rows={3} label="Alasan penolakan" autoFocus
            value={rejectReason} onChange={e => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectTarget(null)}>Batal</Button>
          <Button color="error" variant="contained" onClick={reject} disabled={acting !== null}>Tolak Pengajuan</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
