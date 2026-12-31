import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Grid, Paper, Stack, Tab, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Tabs, TextField, Typography,
} from '@mui/material';
import {
  CheckCircleOutlined, CalculatorOutlined, DownloadOutlined, PlayCircleOutlined,
  ReloadOutlined, SaveOutlined, EyeOutlined,
} from '@ant-design/icons';
import { api, notifyError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useConfirm, useToast } from '../context/FeedbackContext';
import MainCard from '../components/MainCard';
import { downloadTextFile, formatRupiah, payrollRunActions, payrollStatusLabel } from '../utils/hr';

const statusColor = { draft: 'default', calculated: 'info', approved: 'success', paid: 'primary' };

const emptySettings = {
  effective_from: '', ptkp_amounts: {},
  bpjs_kesehatan_employee_rate: 0, bpjs_kesehatan_employer_rate: 0, bpjs_kesehatan_salary_cap: 0,
  bpjs_jht_employee_rate: 0, bpjs_jht_employer_rate: 0,
  bpjs_jp_employee_rate: 0, bpjs_jp_employer_rate: 0, bpjs_jp_salary_cap: 0,
  biaya_jabatan_rate: 0, biaya_jabatan_max_annual: 0,
};

export default function PayrollPage() {
  const { can } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState(0);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState('');
  const [period, setPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const [detail, setDetail] = useState(null);
  const [disbursement, setDisbursement] = useState(null);

  const [settings, setSettings] = useState(emptySettings);
  const [ptkpText, setPtkpText] = useState('{}');
  const [settingsSaving, setSettingsSaving] = useState(false);

  const [brackets, setBrackets] = useState([]);
  const [bracketEffective, setBracketEffective] = useState(`${new Date().getFullYear()}-01-01`);
  const [bracketText, setBracketText] = useState('[]');
  const [bracketSaving, setBracketSaving] = useState(false);

  const canManage = can('hr:payroll:manage');
  const canApprove = can('hr:payroll:approve');

  const loadRuns = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/api/v1/hr/payroll/runs', { params: { per_page: 100 } });
      setRuns(data.data || []);
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat payroll run');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const loadSettings = useCallback(async () => {
    try {
      const [sRes, bRes] = await Promise.allSettled([
        api.get('/api/v1/hr/payroll/settings'),
        api.get('/api/v1/hr/payroll/tax-brackets'),
      ]);
      if (sRes.status === 'fulfilled') {
        const s = { ...emptySettings, ...sRes.value.data.data };
        setSettings(s);
        setPtkpText(JSON.stringify(s.ptkp_amounts || {}, null, 2));
      }
      if (bRes.status === 'fulfilled') {
        const list = bRes.value.data.data || [];
        setBrackets(list);
        setBracketText(JSON.stringify(list.map(b => ({
          bracket_order: b.bracket_order,
          lower_bound: b.lower_bound,
          upper_bound: b.upper_bound ?? null,
          rate: b.rate,
        })), null, 2));
      }
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat pengaturan payroll');
    }
  }, [toast]);

  useEffect(() => { loadRuns(); }, [loadRuns]);
  useEffect(() => { if (tab > 0) loadSettings(); }, [tab, loadSettings]);

  const createRun = async () => {
    if (!period) {
      toast.warning('Pilih periode payroll terlebih dahulu.');
      return;
    }
    setBusy('create');
    try {
      await api.post('/api/v1/hr/payroll/runs', { period });
      toast.success(`Payroll run periode ${period} dibuat`);
      await loadRuns();
    } catch (e) {
      notifyError(toast, e, 'Gagal membuat payroll run');
    } finally {
      setBusy('');
    }
  };

  const runAction = async (run, action) => {
    const labels = { calculate: 'menghitung ulang', approve: 'menyetujui', disburse: 'membayar (simulasi)' };
    if (action !== 'calculate') {
      const messages = {
        approve: `Setujui payroll run periode ${run.period} dengan total bersih ${formatRupiah(run.total_net)}?`,
        disburse: `Proses pembayaran payroll periode ${run.period}? Aksi ini membuat file bank export SIMULASI (CSV dummy) dan TIDAK mengirim transfer nyata ke bank.`,
      };
      const ok = await confirm({
        title: action === 'approve' ? 'Setujui payroll?' : 'Proses pembayaran simulasi?',
        message: messages[action],
        confirmText: action === 'approve' ? 'Setujui' : 'Proses (Simulasi)',
        danger: action === 'disburse',
      });
      if (!ok) return;
    }
    setBusy(`${action}-${run.id}`);
    try {
      const { data } = await api.post(`/api/v1/hr/payroll/runs/${run.id}/${action}`);
      if (action === 'disburse') {
        const disb = data.data;
        setDisbursement(disb);
        if (disb?.content) downloadTextFile(disb.filename || `bank-export-${run.period}-SIMULATED.csv`, disb.content);
        toast.success('Payroll diproses. File bank export SIMULASI diunduh.');
      } else {
        toast.success(action === 'calculate' ? 'Payroll berhasil dihitung' : 'Payroll run disetujui');
      }
      await loadRuns();
    } catch (e) {
      notifyError(toast, e, `Gagal ${labels[action]} payroll`);
    } finally {
      setBusy('');
    }
  };

  const openDetail = async run => {
    setBusy(`detail-${run.id}`);
    try {
      const { data } = await api.get(`/api/v1/hr/payroll/runs/${run.id}`);
      setDetail(data.data);
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat detail payroll');
    } finally {
      setBusy('');
    }
  };

  const downloadExisting = async run => {
    setBusy(`download-${run.id}`);
    try {
      const { data } = await api.get(`/api/v1/hr/payroll/runs/${run.id}/disbursement`);
      const disb = data.data;
      setDisbursement(disb);
      if (disb?.content) downloadTextFile(disb.filename || `bank-export-${run.period}-SIMULATED.csv`, disb.content);
    } catch (e) {
      notifyError(toast, e, 'Gagal mengunduh bank export');
    } finally {
      setBusy('');
    }
  };

  const saveSettings = async e => {
    e.preventDefault();
    let ptkp;
    try {
      ptkp = JSON.parse(ptkpText || '{}');
    } catch {
      toast.error('Format JSON PTKP tidak valid.');
      return;
    }
    setSettingsSaving(true);
    try {
      const payload = {
        ...settings,
        ptkp_amounts: ptkp,
        bpjs_kesehatan_employee_rate: Number(settings.bpjs_kesehatan_employee_rate),
        bpjs_kesehatan_employer_rate: Number(settings.bpjs_kesehatan_employer_rate),
        bpjs_kesehatan_salary_cap: Number(settings.bpjs_kesehatan_salary_cap),
        bpjs_jht_employee_rate: Number(settings.bpjs_jht_employee_rate),
        bpjs_jht_employer_rate: Number(settings.bpjs_jht_employer_rate),
        bpjs_jp_employee_rate: Number(settings.bpjs_jp_employee_rate),
        bpjs_jp_employer_rate: Number(settings.bpjs_jp_employer_rate),
        bpjs_jp_salary_cap: Number(settings.bpjs_jp_salary_cap),
        biaya_jabatan_rate: Number(settings.biaya_jabatan_rate),
        biaya_jabatan_max_annual: Number(settings.biaya_jabatan_max_annual),
      };
      await api.put('/api/v1/hr/payroll/settings', payload);
      toast.success('Pengaturan payroll berhasil disimpan');
      await loadSettings();
    } catch (ex) {
      notifyError(toast, ex, 'Gagal menyimpan pengaturan payroll');
    } finally {
      setSettingsSaving(false);
    }
  };

  const saveBrackets = async e => {
    e.preventDefault();
    let parsed;
    try {
      parsed = JSON.parse(bracketText || '[]');
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('empty');
    } catch {
      toast.error('Bracket pajak harus berupa array JSON yang valid dan tidak kosong.');
      return;
    }
    setBracketSaving(true);
    try {
      await api.put('/api/v1/hr/payroll/tax-brackets', { effective_from: bracketEffective, brackets: parsed });
      toast.success('Bracket PPh 21 berhasil disimpan');
      await loadSettings();
    } catch (ex) {
      notifyError(toast, ex, 'Gagal menyimpan bracket pajak');
    } finally {
      setBracketSaving(false);
    }
  };

  const setS = (key, value) => setSettings(s => ({ ...s, [key]: value }));

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1.5}>
        <Box>
          <Typography variant="h2">Proses Payroll</Typography>
          <Typography variant="body1" color="text.secondary">
            Perhitungan PPh 21 &amp; BPJS Indonesia berbasis konfigurasi. Bank export selalu ditandai SIMULASI.
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={() => (tab === 0 ? loadRuns() : loadSettings())} disabled={loading}>
          Muat ulang
        </Button>
      </Stack>

      <Alert severity="warning">
        <strong>Mode simulasi:</strong> file bank export dibuat dari data dummy dan tidak pernah dikirim ke bank. Jangan gunakan untuk transfer nyata.
      </Alert>

      <Paper variant="outlined" sx={{ p: 1 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Payroll Run" />
          <Tab label="Pengaturan BPJS &amp; PTKP" />
          <Tab label="Bracket PPh 21" />
        </Tabs>
      </Paper>

      {tab === 0 && (
        <Stack spacing={2}>
          {canManage && (
            <MainCard title="Buat Payroll Run Baru">
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
                <TextField
                  size="small" type="month" label="Periode (YYYY-MM)" InputLabelProps={{ shrink: true }}
                  value={period} onChange={e => setPeriod(e.target.value)} sx={{ width: 220 }}
                />
                <Button
                  variant="contained" startIcon={busy === 'create' ? <CircularProgress size={14} color="inherit" /> : <PlayCircleOutlined />}
                  disabled={busy !== ''} onClick={createRun}
                >
                  Buat Draft
                </Button>
                <Typography variant="body2" color="text.secondary">
                  Draft dapat dihitung ulang sebelum disetujui.
                </Typography>
              </Stack>
            </MainCard>
          )}

          <MainCard contentSX={{ p: 0 }} title="Daftar Payroll Run">
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Periode</TableCell><TableCell>Status</TableCell><TableCell>Karyawan</TableCell>
                    <TableCell align="right">Bruto</TableCell><TableCell align="right">PPh 21</TableCell>
                    <TableCell align="right">BPJS Karyawan</TableCell><TableCell align="right">BPJS Perusahaan</TableCell>
                    <TableCell align="right">Total Bersih</TableCell><TableCell align="right">Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading && runs.length === 0 ? (
                    <TableRow><TableCell colSpan={9} align="center" sx={{ py: 3 }}><CircularProgress size={22} /></TableCell></TableRow>
                  ) : runs.length === 0 ? (
                    <TableRow><TableCell colSpan={9}><Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>Belum ada payroll run.</Typography></TableCell></TableRow>
                  ) : runs.map(run => {
                    const actions = payrollRunActions(run.status);
                    return (
                      <TableRow key={run.id} hover>
                        <TableCell><strong>{run.period}</strong></TableCell>
                        <TableCell><Chip size="small" label={payrollStatusLabel(run.status)} color={statusColor[run.status] || 'default'} /></TableCell>
                        <TableCell>{run.item_count ?? 0}</TableCell>
                        <TableCell align="right">{formatRupiah(run.total_gross)}</TableCell>
                        <TableCell align="right">{formatRupiah(run.total_tax)}</TableCell>
                        <TableCell align="right">{formatRupiah(run.total_bpjs_employee)}</TableCell>
                        <TableCell align="right">{formatRupiah(run.total_bpjs_employer)}</TableCell>
                        <TableCell align="right"><strong>{formatRupiah(run.total_net)}</strong></TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end" flexWrap="wrap">
                            <Button size="small" variant="outlined" startIcon={<EyeOutlined />} onClick={() => openDetail(run)} disabled={busy !== ''}>
                              Detail
                            </Button>
                            {actions.includes('calculate') && canManage && (
                              <Button
                                size="small" variant="outlined" color="info" startIcon={<CalculatorOutlined />}
                                disabled={busy !== ''} onClick={() => runAction(run, 'calculate')}
                              >
                                Hitung
                              </Button>
                            )}
                            {actions.includes('approve') && canApprove && (
                              <Button
                                size="small" variant="contained" color="success" startIcon={<CheckCircleOutlined />}
                                disabled={busy !== ''} onClick={() => runAction(run, 'approve')}
                              >
                                Setujui
                              </Button>
                            )}
                            {actions.includes('disburse') && canApprove && (
                              <Button
                                size="small" variant="contained" color="warning" startIcon={<DownloadOutlined />}
                                disabled={busy !== ''} onClick={() => runAction(run, 'disburse')}
                              >
                                Bayar (Simulasi)
                              </Button>
                            )}
                            {run.status === 'paid' && (
                              <Button
                                size="small" variant="outlined" startIcon={<DownloadOutlined />}
                                disabled={busy !== ''} onClick={() => downloadExisting(run)}
                              >
                                Unduh CSV
                              </Button>
                            )}
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </MainCard>

          {disbursement && (
            <Alert severity="warning" onClose={() => setDisbursement(null)}>
              <strong>{disbursement.filename}</strong> — {disbursement.warning || 'SIMULASI: file dummy, bukan instruksi bank nyata.'}
              <Button
                size="small" sx={{ ml: 1 }}
                onClick={() => downloadTextFile(disbursement.filename, disbursement.content || '')}
              >
                Unduh ulang
              </Button>
            </Alert>
          )}
        </Stack>
      )}

      {tab === 1 && (
        <MainCard title="Pengaturan BPJS, Biaya Jabatan &amp; PTKP">
          <Box component="form" onSubmit={saveSettings}>
            <Alert severity="info" sx={{ mb: 2 }}>
              Tarif diisi dalam bentuk desimal (contoh 0.01 = 1%). Perubahan berlaku untuk perhitungan payroll berikutnya.
            </Alert>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField fullWidth size="small" type="date" label="Berlaku mulai" InputLabelProps={{ shrink: true }}
                  value={settings.effective_from || ''} onChange={e => setS('effective_from', e.target.value)} disabled={!canManage} />
              </Grid>
              <Grid item xs={12} sm={8}>
                <TextField fullWidth size="small" multiline rows={5} label="PTKP per status (JSON)" value={ptkpText}
                  onChange={e => setPtkpText(e.target.value)} disabled={!canManage}
                  helperText='Contoh: {"TK/0":54000000,"K/1":63000000}' />
              </Grid>
              {[
                ['bpjs_kesehatan_employee_rate', 'BPJS Kesehatan karyawan (desimal)'],
                ['bpjs_kesehatan_employer_rate', 'BPJS Kesehatan perusahaan (desimal)'],
                ['bpjs_kesehatan_salary_cap', 'Batas upah BPJS Kesehatan (Rp)'],
                ['bpjs_jht_employee_rate', 'BPJS JHT karyawan (desimal)'],
                ['bpjs_jht_employer_rate', 'BPJS JHT perusahaan (desimal)'],
                ['bpjs_jp_employee_rate', 'BPJS JP karyawan (desimal)'],
                ['bpjs_jp_employer_rate', 'BPJS JP perusahaan (desimal)'],
                ['bpjs_jp_salary_cap', 'Batas upah BPJS JP (Rp)'],
                ['biaya_jabatan_rate', 'Biaya jabatan (desimal)'],
                ['biaya_jabatan_max_annual', 'Maks biaya jabatan per tahun (Rp)'],
              ].map(([key, label]) => (
                <Grid item xs={12} sm={6} md={4} key={key}>
                  <TextField
                    fullWidth size="small" type="number" label={label} value={settings[key] ?? ''}
                    onChange={e => setS(key, e.target.value)} disabled={!canManage}
                    inputProps={{ step: 'any' }}
                  />
                </Grid>
              ))}
              <Grid item xs={12}>
                {canManage ? (
                  <Button type="submit" variant="contained" startIcon={settingsSaving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlined />} disabled={settingsSaving}>
                    Simpan Pengaturan
                  </Button>
                ) : (
                  <Typography variant="body2" color="text.secondary">Anda hanya dapat melihat pengaturan ini.</Typography>
                )}
              </Grid>
            </Grid>
          </Box>
        </MainCard>
      )}

      {tab === 2 && (
        <Stack spacing={2}>
          <MainCard title="Bracket PPh 21 Berlaku">
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow><TableCell>Urutan</TableCell><TableCell align="right">Batas Bawah</TableCell><TableCell align="right">Batas Atas</TableCell><TableCell align="right">Tarif</TableCell></TableRow>
                </TableHead>
                <TableBody>
                  {brackets.map(b => (
                    <TableRow key={b.bracket_order}>
                      <TableCell>{b.bracket_order}</TableCell>
                      <TableCell align="right">{formatRupiah(b.lower_bound)}</TableCell>
                      <TableCell align="right">{b.upper_bound === null || b.upper_bound === undefined ? 'Tak terbatas' : formatRupiah(b.upper_bound)}</TableCell>
                      <TableCell align="right">{Number(b.rate || 0) * 100}%</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </MainCard>

          {canManage && (
            <MainCard title="Ubah Bracket PPh 21">
              <Box component="form" onSubmit={saveBrackets}>
                <Stack spacing={2}>
                  <TextField size="small" type="date" label="Berlaku mulai" InputLabelProps={{ shrink: true }}
                    value={bracketEffective} onChange={e => setBracketEffective(e.target.value)} sx={{ maxWidth: 240 }} />
                  <TextField
                    fullWidth multiline rows={12} label="Bracket (JSON array)"
                    value={bracketText} onChange={e => setBracketText(e.target.value)}
                    inputProps={{ style: { fontFamily: 'monospace', fontSize: 13 } }}
                    helperText='Field: bracket_order, lower_bound, upper_bound (null untuk tak terbatas), rate (desimal).'
                  />
                  <Box>
                    <Button type="submit" variant="contained" startIcon={bracketSaving ? <CircularProgress size={14} color="inherit" /> : <SaveOutlined />} disabled={bracketSaving}>
                      Simpan Bracket
                    </Button>
                  </Box>
                </Stack>
              </Box>
            </MainCard>
          )}
        </Stack>
      )}

      <Dialog open={Boolean(detail)} onClose={() => setDetail(null)} maxWidth="md" fullWidth>
        <DialogTitle>Detail Payroll {detail?.period}</DialogTitle>
        <Divider />
        <DialogContent>
          {detail && (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Stack direction="row" spacing={2} flexWrap="wrap">
                <Chip label={payrollStatusLabel(detail.status)} color={statusColor[detail.status] || 'default'} />
                <Typography variant="body2">Bruto: <strong>{formatRupiah(detail.total_gross)}</strong></Typography>
                <Typography variant="body2">PPh 21: <strong>{formatRupiah(detail.total_tax)}</strong></Typography>
                <Typography variant="body2">Total Bersih: <strong>{formatRupiah(detail.total_net)}</strong></Typography>
                {detail.disbursement_reference && <Typography variant="body2">Ref: <strong>{detail.disbursement_reference}</strong> (SIMULASI)</Typography>}
              </Stack>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Karyawan</TableCell><TableCell align="right">Bruto</TableCell>
                      <TableCell align="right">BPJS Karyawan</TableCell><TableCell align="right">PPh 21</TableCell>
                      <TableCell align="right">Total Potongan</TableCell><TableCell align="right">Bersih</TableCell>
                      <TableCell>Bank</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(detail.items || []).map(it => (
                      <TableRow key={it.id}>
                        <TableCell>{it.worker_name} <Typography component="span" variant="caption" color="text.secondary">({it.worker_no})</Typography></TableCell>
                        <TableCell align="right">{formatRupiah(it.gross)}</TableCell>
                        <TableCell align="right">{formatRupiah(it.bpjs_employee)}</TableCell>
                        <TableCell align="right">{formatRupiah(it.tax)}</TableCell>
                        <TableCell align="right">{formatRupiah(it.total_deductions)}</TableCell>
                        <TableCell align="right"><strong>{formatRupiah(it.net)}</strong></TableCell>
                        <TableCell>{it.bank_name || '-'} / {it.bank_account || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          )}
        </DialogContent>
        <DialogActions><Button onClick={() => setDetail(null)}>Tutup</Button></DialogActions>
      </Dialog>
    </Stack>
  );
}
