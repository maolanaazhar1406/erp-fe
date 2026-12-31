import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormControl, FormControlLabel, Grid, InputLabel, MenuItem, Paper,
  Select, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tabs, TextField, Typography,
} from '@mui/material';
import {
  ClockCircleOutlined, CoffeeOutlined, FileTextOutlined, LoginOutlined, LogoutOutlined,
  NotificationOutlined, ProfileOutlined, ReloadOutlined, SendOutlined, UserOutlined,
} from '@ant-design/icons';
import { api, errMsg, notifyError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/FeedbackContext';
import MainCard from '../components/MainCard';
import {
  formatClock, formatDateTime, formatMinutes, formatRupiah, leaveStatusLabel,
  timesheetStatusLabel,
} from '../utils/hr';

const statusColor = { pending: 'warning', approved: 'success', rejected: 'error', cancelled: 'default' };
const emptyLeaveForm = { leave_type_id: '', start_date: '', end_date: '', half_day: false, reason: '' };

export default function EssPage() {
  const { can } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [today, setToday] = useState(null);
  const [timesheets, setTimesheets] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [payslips, setPayslips] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [leaveForm, setLeaveForm] = useState(emptyLeaveForm);
  const [profileForm, setProfileForm] = useState({ contact: '', address: '', bank_name: '', bank_account: '', bank_account_name: '' });
  const [clockNote, setClockNote] = useState('');
  const [busy, setBusy] = useState('');
  const [payslip, setPayslip] = useState(null);
  const [payslipOpen, setPayslipOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [sumRes, tsRes, typeRes, leaveRes, slipRes, notifRes] = await Promise.allSettled([
      api.get('/api/v1/ess/summary'),
      api.get('/api/v1/hr/attendance/my/timesheets', { params: { per_page: 30 } }),
      api.get('/api/v1/ess/leave/types'),
      api.get('/api/v1/ess/leave/requests', { params: { per_page: 50 } }),
      api.get('/api/v1/ess/payslips', { params: { per_page: 50 } }),
      api.get('/api/v1/ess/notifications', { params: { per_page: 50 } }),
    ]);
    if (sumRes.status === 'fulfilled') {
      const s = sumRes.value.data.data;
      setSummary(s);
      setToday(s.today || null);
      setProfileForm({
        contact: s.profile?.worker?.contact || '',
        address: s.profile?.worker?.address || '',
        bank_name: s.profile?.worker?.bank_name || '',
        bank_account: s.profile?.worker?.bank_account || '',
        bank_account_name: s.profile?.worker?.bank_account_name || '',
      });
    }
    if (tsRes.status === 'fulfilled') setTimesheets(tsRes.value.data.data || []);
    if (typeRes.status === 'fulfilled') setLeaveTypes(typeRes.value.data.data || []);
    if (leaveRes.status === 'fulfilled') setLeaveRequests(leaveRes.value.data.data || []);
    if (slipRes.status === 'fulfilled') setPayslips(slipRes.value.data.data || []);
    if (notifRes.status === 'fulfilled') setNotifications(notifRes.value.data.data || []);
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const clock = async type => {
    setBusy(type);
    try {
      const { data } = await api.post(`/api/v1/hr/attendance/clock-${type}`, { note: clockNote });
      toast.success(data.message || 'Absensi berhasil dicatat');
      setClockNote('');
      await loadAll();
    } catch (e) {
      notifyError(toast, e, 'Gagal mencatat absensi');
    } finally {
      setBusy('');
    }
  };

  const submitLeave = async e => {
    e.preventDefault();
    if (!leaveForm.leave_type_id || !leaveForm.start_date || !leaveForm.end_date) {
      toast.warning('Jenis cuti, tanggal mulai, dan tanggal selesai wajib diisi.');
      return;
    }
    setBusy('leave');
    try {
      await api.post('/api/v1/ess/leave/requests', {
        ...leaveForm,
        leave_type_id: Number(leaveForm.leave_type_id),
      });
      toast.success('Pengajuan cuti berhasil dikirim');
      setLeaveForm(emptyLeaveForm);
      await loadAll();
    } catch (e) {
      notifyError(toast, e, 'Gagal mengajukan cuti');
    } finally {
      setBusy('');
    }
  };

  const cancelLeave = async id => {
    setBusy(`cancel-${id}`);
    try {
      await api.post(`/api/v1/hr/leave/requests/${id}/cancel`);
      toast.success('Pengajuan cuti dibatalkan');
      await loadAll();
    } catch (e) {
      notifyError(toast, e, 'Gagal membatalkan cuti');
    } finally {
      setBusy('');
    }
  };

  const saveProfile = async e => {
    e.preventDefault();
    setBusy('profile');
    try {
      await api.put('/api/v1/ess/profile', profileForm);
      toast.success('Profil berhasil diperbarui');
      await loadAll();
    } catch (ex) {
      notifyError(toast, ex, 'Gagal menyimpan profil');
    } finally {
      setBusy('');
    }
  };

  const openPayslip = async id => {
    try {
      const { data } = await api.get(`/api/v1/ess/payslips/${id}`);
      setPayslip(data.data);
      setPayslipOpen(true);
      await loadAll();
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat slip gaji');
    }
  };

  const markRead = async id => {
    try {
      await api.post(`/api/v1/ess/notifications/${id}/read`);
      setNotifications(list => list.map(n => (n.id === id ? { ...n, is_read: true } : n)));
      setSummary(s => (s ? { ...s, unread_notifications: Math.max(0, (s.unread_notifications || 0) - 1) } : s));
    } catch (e) {
      notifyError(toast, e);
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('/api/v1/ess/notifications/read-all');
      setNotifications(list => list.map(n => ({ ...n, is_read: true })));
      setSummary(s => (s ? { ...s, unread_notifications: 0 } : s));
    } catch (e) {
      notifyError(toast, e);
    }
  };

  if (loading && !summary) {
    return <MainCard><Stack alignItems="center" sx={{ py: 8 }}><CircularProgress size={28} /></Stack></MainCard>;
  }

  const worker = summary?.profile?.worker;
  const totalBalance = (summary?.leave_balances || []).reduce((acc, b) => acc + Number(b.balance || 0), 0);
  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1.5}>
        <Box>
          <Typography variant="h2">Employee Self-Service</Typography>
          <Typography variant="body1" color="text.secondary">
            {worker ? `${worker.full_name} • ${worker.worker_no}` : 'Profil karyawan'}
            {summary?.profile?.assignment ? ` • ${summary.profile.assignment.job_title || '-'} / ${summary.profile.assignment.department_name || '-'}` : ''}
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={loadAll} disabled={loading}>
          Muat ulang
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto">
          <Tab icon={<UserOutlined />} label="Ringkasan" />
          <Tab icon={<ClockCircleOutlined />} label="Absensi Web" />
          <Tab icon={<CoffeeOutlined />} label="Cuti" />
          <Tab icon={<FileTextOutlined />} label="Slip Gaji" />
          <Tab icon={<NotificationOutlined />} label={`Notifikasi${unread ? ` (${unread})` : ''}`} />
          <Tab icon={<ProfileOutlined />} label="Profil" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <MainCard contentSX={{ p: 2 }}>
                <Typography variant="caption" color="text.secondary">Absensi hari ini</Typography>
                <Typography variant="h4" sx={{ mt: 0.5 }}>
                  {today?.clock_in ? `${formatClock(today.clock_in)} - ${today?.clock_out ? formatClock(today.clock_out) : '...'}` : 'Belum absen'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {today ? `${formatMinutes(today.worked_minutes)} kerja` : 'Gunakan tab Absensi Web'}
                </Typography>
              </MainCard>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MainCard contentSX={{ p: 2 }}>
                <Typography variant="caption" color="text.secondary">Sisa saldo cuti</Typography>
                <Typography variant="h4" sx={{ mt: 0.5 }}>{totalBalance.toLocaleString('id-ID')} hari</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Gabungan semua jenis cuti</Typography>
              </MainCard>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MainCard contentSX={{ p: 2 }}>
                <Typography variant="caption" color="text.secondary">Slip gaji terakhir</Typography>
                <Typography variant="h4" sx={{ mt: 0.5 }}>
                  {summary?.latest_payslip ? formatRupiah(summary.latest_payslip.net) : '-'}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  {summary?.latest_payslip ? `Periode ${summary.latest_payslip.period}` : 'Belum ada slip gaji'}
                </Typography>
              </MainCard>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <MainCard contentSX={{ p: 2 }}>
                <Typography variant="caption" color="text.secondary">Notifikasi belum dibaca</Typography>
                <Typography variant="h4" sx={{ mt: 0.5 }}>{unread}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>Pengajuan cuti & slip gaji</Typography>
              </MainCard>
            </Grid>
          </Grid>

          <MainCard title="Akses Cepat">
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button variant="contained" startIcon={<LoginOutlined />} disabled={busy !== ''} onClick={() => clock('in')}>
                Absen Masuk
              </Button>
              <Button variant="outlined" startIcon={<LogoutOutlined />} disabled={busy !== ''} onClick={() => clock('out')}>
                Absen Keluar
              </Button>
              <Button variant="outlined" startIcon={<CoffeeOutlined />} onClick={() => setTab(2)}>Ajukan Cuti</Button>
              <Button variant="outlined" startIcon={<FileTextOutlined />} onClick={() => setTab(3)}>Lihat Slip Gaji</Button>
            </Stack>
          </MainCard>

          {summary?.leave_balances?.length > 0 && (
            <MainCard title="Saldo Cuti">
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Jenis Cuti</TableCell><TableCell>Akrual</TableCell><TableCell>Terpakai</TableCell>
                      <TableCell>Penyesuaian</TableCell><TableCell>Saldo</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {summary.leave_balances.map(b => (
                      <TableRow key={b.leave_type_id}>
                        <TableCell>{b.name} ({b.code})</TableCell>
                        <TableCell>{Number(b.accrued || 0).toLocaleString('id-ID')}</TableCell>
                        <TableCell>{Number(b.taken || 0).toLocaleString('id-ID')}</TableCell>
                        <TableCell>{Number(b.adjusted || 0).toLocaleString('id-ID')}</TableCell>
                        <TableCell><strong>{Number(b.balance || 0).toLocaleString('id-ID')}</strong></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </MainCard>
          )}
        </Stack>
      )}

      {tab === 1 && (
        <Stack spacing={2}>
          <MainCard title="Absensi Web (tanpa GPS / QR / fingerprint)">
            <Stack spacing={1.5}>
              <Alert severity="info">
                Absensi dicatat langsung dari browser Anda dan tersimpan sebagai raw time event yang tidak dapat diubah. Koreksi dilakukan melalui alur HR.
              </Alert>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  size="small" label="Catatan (opsional)" value={clockNote}
                  onChange={e => setClockNote(e.target.value)} sx={{ flex: 1 }}
                />
                <Button
                  variant="contained" color="success" startIcon={busy === 'in' ? <CircularProgress size={14} color="inherit" /> : <LoginOutlined />}
                  disabled={busy !== ''} onClick={() => clock('in')}
                >
                  Absen Masuk
                </Button>
                <Button
                  variant="contained" color="warning" startIcon={busy === 'out' ? <CircularProgress size={14} color="inherit" /> : <LogoutOutlined />}
                  disabled={busy !== ''} onClick={() => clock('out')}
                >
                  Absen Keluar
                </Button>
              </Stack>
              {today && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Ringkasan hari ini ({today.work_date})</Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                    <Typography variant="body2">Masuk: <strong>{formatClock(today.clock_in)}</strong></Typography>
                    <Typography variant="body2">Keluar: <strong>{formatClock(today.clock_out)}</strong></Typography>
                    <Typography variant="body2">Jam kerja: <strong>{formatMinutes(today.worked_minutes)}</strong></Typography>
                    <Typography variant="body2">Terlambat: <strong>{formatMinutes(today.late_minutes)}</strong></Typography>
                    <Typography variant="body2">Lembur: <strong>{formatMinutes(today.overtime_minutes)}</strong></Typography>
                  </Stack>
                </Paper>
              )}
            </Stack>
          </MainCard>

          <MainCard title="Riwayat Timesheet">
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Tanggal</TableCell><TableCell>Masuk</TableCell><TableCell>Keluar</TableCell>
                    <TableCell>Jam Kerja</TableCell><TableCell>Terlambat</TableCell><TableCell>Lembur</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {timesheets.length === 0 ? (
                    <TableRow><TableCell colSpan={7}><Typography variant="body2" color="text.secondary">Belum ada data absensi.</Typography></TableCell></TableRow>
                  ) : timesheets.map(ts => (
                    <TableRow key={ts.id}>
                      <TableCell>{ts.work_date}</TableCell>
                      <TableCell>{formatClock(ts.clock_in)}</TableCell>
                      <TableCell>{formatClock(ts.clock_out)}</TableCell>
                      <TableCell>{formatMinutes(ts.worked_minutes)}</TableCell>
                      <TableCell>{formatMinutes(ts.late_minutes)}</TableCell>
                      <TableCell>{formatMinutes(ts.overtime_minutes)}</TableCell>
                      <TableCell><Chip size="small" label={timesheetStatusLabel(ts.status)} color={ts.status === 'finalized' ? 'success' : 'default'} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </MainCard>
        </Stack>
      )}

      {tab === 2 && (
        <Stack spacing={2}>
          <MainCard title="Ajukan Cuti">
            <Box component="form" onSubmit={submitLeave}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel shrink>Jenis cuti</InputLabel>
                    <Select
                      displayEmpty label="Jenis cuti" value={leaveForm.leave_type_id}
                      onChange={e => setLeaveForm(f => ({ ...f, leave_type_id: e.target.value }))}
                    >
                      <MenuItem value=""><Typography variant="body2" color="text.secondary">-- pilih --</Typography></MenuItem>
                      {leaveTypes.map(t => <MenuItem key={t.id} value={t.id}>{t.name} ({t.code})</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth size="small" type="date" label="Tanggal mulai" InputLabelProps={{ shrink: true }}
                    value={leaveForm.start_date} onChange={e => setLeaveForm(f => ({ ...f, start_date: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth size="small" type="date" label="Tanggal selesai" InputLabelProps={{ shrink: true }}
                    value={leaveForm.end_date} onChange={e => setLeaveForm(f => ({ ...f, end_date: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControlLabel
                    control={<Checkbox size="small" checked={leaveForm.half_day} onChange={e => setLeaveForm(f => ({ ...f, half_day: e.target.checked }))} />}
                    label="Setengah hari"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth size="small" label="Alasan" value={leaveForm.reason}
                    onChange={e => setLeaveForm(f => ({ ...f, reason: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Button
                    type="submit" variant="contained" startIcon={busy === 'leave' ? <CircularProgress size={14} color="inherit" /> : <SendOutlined />}
                    disabled={busy !== ''}
                  >
                    Kirim Pengajuan
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </MainCard>

          <MainCard title="Saldo Cuti">
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Jenis</TableCell><TableCell>Tipe</TableCell><TableCell>Akrual</TableCell>
                    <TableCell>Terpakai</TableCell><TableCell>Penyesuaian</TableCell><TableCell>Saldo</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(summary?.leave_balances || []).map(b => (
                    <TableRow key={b.leave_type_id}>
                      <TableCell>{b.name} ({b.code})</TableCell>
                      <TableCell>{b.is_paid ? 'Dibayar' : 'Tidak dibayar'}</TableCell>
                      <TableCell>{Number(b.accrued || 0).toLocaleString('id-ID')}</TableCell>
                      <TableCell>{Number(b.taken || 0).toLocaleString('id-ID')}</TableCell>
                      <TableCell>{Number(b.adjusted || 0).toLocaleString('id-ID')}</TableCell>
                      <TableCell><strong>{Number(b.balance || 0).toLocaleString('id-ID')}</strong></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </MainCard>

          <MainCard title="Riwayat Pengajuan Cuti">
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Jenis</TableCell><TableCell>Mulai</TableCell><TableCell>Selesai</TableCell>
                    <TableCell>Hari</TableCell><TableCell>Alasan</TableCell><TableCell>Status</TableCell><TableCell align="right">Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {leaveRequests.length === 0 ? (
                    <TableRow><TableCell colSpan={7}><Typography variant="body2" color="text.secondary">Belum ada pengajuan cuti.</Typography></TableCell></TableRow>
                  ) : leaveRequests.map(r => (
                    <TableRow key={r.id}>
                      <TableCell>{r.leave_type_name || r.leave_type_code}</TableCell>
                      <TableCell>{r.start_date}</TableCell>
                      <TableCell>{r.end_date}</TableCell>
                      <TableCell>{Number(r.days || 0).toLocaleString('id-ID')}</TableCell>
                      <TableCell>{r.reason || '-'}</TableCell>
                      <TableCell><Chip size="small" label={leaveStatusLabel(r.status)} color={statusColor[r.status] || 'default'} /></TableCell>
                      <TableCell align="right">
                        {r.status === 'pending' && (
                          <Button
                            size="small" color="error" variant="outlined"
                            disabled={busy === `cancel-${r.id}`}
                            onClick={() => cancelLeave(r.id)}
                          >
                            Batalkan
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </MainCard>
        </Stack>
      )}

      {tab === 3 && (
        <MainCard title="Slip Gaji Saya">
          <Alert severity="info" sx={{ mb: 2 }}>
            Slip gaji hanya tersedia setelah payroll run disetujui dan diproses (status dibayar) oleh HR/Finance.
          </Alert>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nomor</TableCell><TableCell>Periode</TableCell><TableCell>Bruto</TableCell>
                  <TableCell>Bersih</TableCell><TableCell>Diterbitkan</TableCell><TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {payslips.length === 0 ? (
                  <TableRow><TableCell colSpan={6}><Typography variant="body2" color="text.secondary">Belum ada slip gaji.</Typography></TableCell></TableRow>
                ) : payslips.map(p => (
                  <TableRow key={p.id}>
                    <TableCell>{p.payslip_number}</TableCell>
                    <TableCell>{p.period}</TableCell>
                    <TableCell>{formatRupiah(p.gross)}</TableCell>
                    <TableCell><strong>{formatRupiah(p.net)}</strong></TableCell>
                    <TableCell>{formatDateTime(p.published_at)}</TableCell>
                    <TableCell align="right">
                      <Button size="small" variant="outlined" onClick={() => openPayslip(p.id)}>Lihat</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </MainCard>
      )}

      {tab === 4 && (
        <MainCard
          title="Notifikasi"
          secondary={<Button size="small" onClick={markAllRead} disabled={!unread}>Tandai semua dibaca</Button>}
        >
          <Stack spacing={1}>
            {notifications.length === 0 && <Typography variant="body2" color="text.secondary">Belum ada notifikasi.</Typography>}
            {notifications.map(n => (
              <Paper
                key={n.id}
                variant="outlined"
                sx={{ p: 1.5, bgcolor: n.is_read ? 'transparent' : 'action.hover', cursor: n.is_read ? 'default' : 'pointer' }}
                onClick={() => !n.is_read && markRead(n.id)}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                  <Box>
                    <Typography variant="subtitle2">{n.is_read ? '' : '● '}{n.title}</Typography>
                    <Typography variant="body2" color="text.secondary">{n.message}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDateTime(n.created_at)}</Typography>
                  </Box>
                  {!n.is_read && <Chip size="small" color="primary" label="Baru" />}
                </Stack>
              </Paper>
            ))}
          </Stack>
        </MainCard>
      )}

      {tab === 5 && (
        <MainCard title="Profil Karyawan">
          <Box component="form" onSubmit={saveProfile}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Nama lengkap" value={worker?.full_name || ''} disabled />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Nomor karyawan" value={worker?.worker_no || ''} disabled />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Kontak" value={profileForm.contact} onChange={e => setProfileForm(f => ({ ...f, contact: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Nama bank" value={profileForm.bank_name} onChange={e => setProfileForm(f => ({ ...f, bank_name: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Nomor rekening" value={profileForm.bank_account} onChange={e => setProfileForm(f => ({ ...f, bank_account: e.target.value }))} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth size="small" label="Nama pemilik rekening" value={profileForm.bank_account_name} onChange={e => setProfileForm(f => ({ ...f, bank_account_name: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth size="small" multiline rows={2} label="Alamat" value={profileForm.address} onChange={e => setProfileForm(f => ({ ...f, address: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" disabled={busy !== ''}>
                  {busy === 'profile' ? 'Menyimpan...' : 'Simpan Profil'}
                </Button>
              </Grid>
            </Grid>
          </Box>
        </MainCard>
      )}

      <Dialog open={payslipOpen} onClose={() => setPayslipOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Slip Gaji {payslip?.payslip_number}</DialogTitle>
        <Divider />
        <DialogContent>
          {payslip && (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Box>
                <Typography variant="subtitle1">{payslip.worker_name} ({payslip.worker_no})</Typography>
                <Typography variant="body2" color="text.secondary">Periode {payslip.period}</Typography>
              </Box>
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Komponen</TableCell><TableCell>Tipe</TableCell><TableCell align="right">Nominal</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {(payslip.components || []).map((c, i) => (
                    <TableRow key={`${c.component_code}-${i}`}>
                      <TableCell>{c.component_name}</TableCell>
                      <TableCell>{c.component_type}</TableCell>
                      <TableCell align="right">{formatRupiah(c.amount)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="subtitle2">Bruto</Typography><Typography>{formatRupiah(payslip.gross)}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="subtitle1">Take Home Pay</Typography><Typography variant="subtitle1"><strong>{formatRupiah(payslip.net)}</strong></Typography>
              </Stack>
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setPayslipOpen(false)}>Tutup</Button></DialogActions>
      </Dialog>
    </Stack>
  );
}
