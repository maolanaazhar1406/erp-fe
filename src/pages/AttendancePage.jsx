import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, FormControl, InputLabel, MenuItem, Paper,
  Select, Stack, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs,
  TextField, Typography,
} from '@mui/material';
import { CheckCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { api, notifyError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/FeedbackContext';
import { useConfirm } from '../context/FeedbackContext';
import MainCard from '../components/MainCard';
import { formatClock, formatDateTime, formatMinutes, timesheetStatusLabel } from '../utils/hr';

export default function AttendancePage() {
  const { can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [timesheets, setTimesheets] = useState([]);
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [finalizing, setFinalizing] = useState(null);

  const canManage = can('hr:attendance:manage');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 0) {
        const { data } = await api.get('/api/v1/hr/attendance/timesheets', {
          params: { per_page: 100, status: status || undefined, from: from || undefined, to: to || undefined },
        });
        setTimesheets(data.data || []);
      } else {
        const { data } = await api.get('/api/v1/hr/attendance/events', {
          params: { per_page: 100, from: from || undefined, to: to || undefined },
        });
        setEvents(data.data || []);
      }
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat data absensi');
    } finally {
      setLoading(false);
    }
  }, [tab, status, from, to, toast]);

  useEffect(() => { load(); }, [load]);

  const finalize = async row => {
    const ok = await confirm({
      title: 'Finalisasi timesheet?',
      message: `Timesheet ${row.worker_name || row.worker_no} tanggal ${row.work_date} akan difinalisasi. Setelah final, timesheet dikonsumsi payroll dan perubahan hanya lewat koreksi.`,
      confirmText: 'Finalisasi',
    });
    if (!ok) return;
    setFinalizing(row.id);
    try {
      await api.post(`/api/v1/hr/attendance/timesheets/${row.id}/finalize`);
      toast.success('Timesheet berhasil difinalisasi');
      await load();
    } catch (e) {
      notifyError(toast, e, 'Gagal finalisasi timesheet');
    } finally {
      setFinalizing(null);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1.5}>
        <Box>
          <Typography variant="h2">Timesheet &amp; Absensi</Typography>
          <Typography variant="body1" color="text.secondary">
            Absensi web-only (tanpa GPS, QR, atau fingerprint). Raw event bersifat append-only.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={load} disabled={loading}>Muat ulang</Button>
      </Stack>

      <Alert severity="info">
        Finalisasi timesheet menerbitkan event <code>attendance.timesheet.finalized</code> ke outbox untuk dikonsumsi payroll.
      </Alert>

      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Timesheet" />
          <Tab label="Raw Time Event" />
        </Tabs>
      </Paper>

      <MainCard contentSX={{ p: 0 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }} flexWrap="wrap">
          {tab === 0 && (
            <FormControl size="small" sx={{ minWidth: 180 }}>
              <InputLabel shrink>Status</InputLabel>
              <Select displayEmpty label="Status" value={status} onChange={e => setStatus(e.target.value)}>
                <MenuItem value="">Semua status</MenuItem>
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="finalized">Final</MenuItem>
              </Select>
            </FormControl>
          )}
          <TextField size="small" type="date" label="Dari tanggal" InputLabelProps={{ shrink: true }} value={from} onChange={e => setFrom(e.target.value)} />
          <TextField size="small" type="date" label="Sampai tanggal" InputLabelProps={{ shrink: true }} value={to} onChange={e => setTo(e.target.value)} />
          {loading && <CircularProgress size={18} sx={{ alignSelf: 'center' }} />}
        </Stack>

        {tab === 0 && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Karyawan</TableCell><TableCell>Tanggal</TableCell><TableCell>Masuk</TableCell>
                  <TableCell>Keluar</TableCell><TableCell>Jam Kerja</TableCell><TableCell>Terlambat</TableCell>
                  <TableCell>Lembur</TableCell><TableCell>Status</TableCell><TableCell align="right">Aksi</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {timesheets.length === 0 ? (
                  <TableRow><TableCell colSpan={9}><Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>Tidak ada timesheet.</Typography></TableCell></TableRow>
                ) : timesheets.map(ts => (
                  <TableRow key={ts.id} hover>
                    <TableCell>{ts.worker_name || '-'} <Typography component="span" variant="caption" color="text.secondary">({ts.worker_no})</Typography></TableCell>
                    <TableCell>{ts.work_date}</TableCell>
                    <TableCell>{formatClock(ts.clock_in)}</TableCell>
                    <TableCell>{formatClock(ts.clock_out)}</TableCell>
                    <TableCell>{formatMinutes(ts.worked_minutes)}</TableCell>
                    <TableCell>{formatMinutes(ts.late_minutes)}</TableCell>
                    <TableCell>{formatMinutes(ts.overtime_minutes)}</TableCell>
                    <TableCell>
                      <Chip size="small" label={timesheetStatusLabel(ts.status)} color={ts.status === 'finalized' ? 'success' : 'default'} />
                    </TableCell>
                    <TableCell align="right">
                      {ts.status === 'draft' && canManage && (
                        <Button
                          size="small" variant="outlined" color="success"
                          startIcon={finalizing === ts.id ? <CircularProgress size={12} color="inherit" /> : <CheckCircleOutlined />}
                          disabled={finalizing !== null}
                          onClick={() => finalize(ts)}
                        >
                          Finalisasi
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {tab === 1 && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Waktu</TableCell><TableCell>Karyawan</TableCell><TableCell>Tipe</TableCell>
                  <TableCell>Sumber</TableCell><TableCell>Catatan</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {events.length === 0 ? (
                  <TableRow><TableCell colSpan={5}><Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>Tidak ada raw event.</Typography></TableCell></TableRow>
                ) : events.map(ev => (
                  <TableRow key={ev.id} hover>
                    <TableCell>{formatDateTime(ev.event_time)}</TableCell>
                    <TableCell>{ev.worker_name || '-'} <Typography component="span" variant="caption" color="text.secondary">({ev.worker_no})</Typography></TableCell>
                    <TableCell>
                      <Chip size="small" label={ev.event_type === 'clock_in' ? 'Masuk' : 'Keluar'} color={ev.event_type === 'clock_in' ? 'success' : 'warning'} />
                    </TableCell>
                    <TableCell>{ev.source}</TableCell>
                    <TableCell>{ev.note || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </MainCard>
    </Stack>
  );
}
