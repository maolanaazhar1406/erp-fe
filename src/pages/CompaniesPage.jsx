import { useCallback, useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormControl, FormControlLabel, Grid, InputLabel, MenuItem, Paper,
  Select, Stack, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography,
} from '@mui/material';
import {
  BankOutlined, EditOutlined, PlusOutlined, ReloadOutlined, TeamOutlined,
} from '@ant-design/icons';
import { api, notifyError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/FeedbackContext';
import MainCard from '../components/MainCard';

const emptyForm = {
  code: '', name: '', legal_name: '', npwp: '', address: '', phone: '', email: '',
  timezone: 'Asia/Jakarta', currency: 'IDR',
};

export default function CompaniesPage() {
  const { can, user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const [memberTarget, setMemberTarget] = useState(null);
  const [memberForm, setMemberForm] = useState({ user_id: '', role_id: '', is_default: false });
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const canManage = can('companies:manage');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const path = canManage ? '/api/v1/companies/all' : '/api/v1/companies';
      const { data } = await api.get(path);
      setRows(data.data || []);
    } catch (e) {
      notifyError(toast, e, 'Gagal memuat daftar perusahaan');
    } finally {
      setLoading(false);
    }
  }, [canManage, toast]);

  useEffect(() => { load(); }, [load]);

  const createCompany = async e => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim()) {
      toast.warning('Kode dan nama perusahaan wajib diisi.');
      return;
    }
    setBusy('create');
    try {
      await api.post('/api/v1/companies', form);
      toast.success('Perusahaan berhasil dibuat. Data HR default (departemen, shift, cuti, payroll) otomatis disiapkan.');
      setCreateOpen(false);
      setForm(emptyForm);
      await load();
    } catch (ex) {
      notifyError(toast, ex, 'Gagal membuat perusahaan');
    } finally {
      setBusy('');
    }
  };

  const openEdit = row => {
    setEditTarget(row);
    setEditForm({
      name: row.name || '', legal_name: row.legal_name || '', npwp: row.npwp || '',
      address: row.address || '', phone: row.phone || '', email: row.email || '',
      timezone: row.timezone || 'Asia/Jakarta', currency: row.currency || 'IDR',
      is_active: row.is_active !== false,
    });
  };

  const saveEdit = async e => {
    e.preventDefault();
    setBusy('edit');
    try {
      await api.put(`/api/v1/companies/${editTarget.id}`, editForm);
      toast.success('Perusahaan berhasil diperbarui');
      setEditTarget(null);
      await load();
    } catch (ex) {
      notifyError(toast, ex, 'Gagal memperbarui perusahaan');
    } finally {
      setBusy('');
    }
  };

  const openMember = async row => {
    setMemberTarget(row);
    setMemberForm({ user_id: '', role_id: '', is_default: false });
    try {
      const [uRes, rRes] = await Promise.allSettled([
        api.get('/api/v1/users', { params: { per_page: 100 } }),
        api.get('/api/v1/roles', { params: { per_page: 100 } }),
      ]);
      if (uRes.status === 'fulfilled') setUsers(uRes.value.data.data || []);
      if (rRes.status === 'fulfilled') setRoles(rRes.value.data.data || []);
    } catch {
      // daftar user/role tetap kosong; admin dapat mengisi ID secara manual
    }
  };

  const addMember = async e => {
    e.preventDefault();
    if (!memberForm.user_id || !memberForm.role_id) {
      toast.warning('User dan role wajib dipilih.');
      return;
    }
    setBusy('member');
    try {
      await api.post(`/api/v1/companies/${memberTarget.id}/members`, {
        user_id: Number(memberForm.user_id),
        role_id: Number(memberForm.role_id),
        is_default: memberForm.is_default,
      });
      toast.success('Anggota perusahaan berhasil disimpan. User perlu login ulang / refresh untuk memuat akses baru.');
      setMemberTarget(null);
    } catch (ex) {
      notifyError(toast, ex, 'Gagal menambah anggota perusahaan');
    } finally {
      setBusy('');
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={1.5}>
        <Box>
          <Typography variant="h2">Perusahaan</Typography>
          <Typography variant="body1" color="text.secondary">
            Kelola multi-company: data bisnis dan HR dipisahkan per perusahaan, dengan akses role per perusahaan.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<ReloadOutlined />} onClick={load} disabled={loading}>
            Muat ulang
          </Button>
          {canManage && (
            <Button variant="contained" startIcon={<PlusOutlined />} onClick={() => { setForm(emptyForm); setCreateOpen(true); }}>
              Tambah Perusahaan
            </Button>
          )}
        </Stack>
      </Stack>

      {!canManage && (
        <Alert severity="info">
          Anda hanya dapat melihat daftar perusahaan yang menjadi akses Anda. Gunakan pemilih perusahaan di topbar untuk berpindah perusahaan aktif.
        </Alert>
      )}

      <Alert severity="warning">
        Perpindahan perusahaan aktif akan mengganti role dan izin Anda sesuai akses di perusahaan tersebut. Perusahaan aktif saat ini: <strong>{user?.company_name || user?.company_code || '-'}</strong>.
      </Alert>

      <MainCard contentSX={{ p: 0 }}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Kode</TableCell><TableCell>Nama</TableCell><TableCell>NPWP</TableCell>
                <TableCell>Zona Waktu</TableCell><TableCell>Mata Uang</TableCell><TableCell>Status</TableCell>
                {canManage && <TableCell align="right">Aksi</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && rows.length === 0 ? (
                <TableRow><TableCell colSpan={7} align="center" sx={{ py: 3 }}><CircularProgress size={22} /></TableCell></TableRow>
              ) : rows.length === 0 ? (
                <TableRow><TableCell colSpan={7}><Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>Belum ada perusahaan.</Typography></TableCell></TableRow>
              ) : rows.map(row => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <BankOutlined />
                      <strong>{row.code}</strong>
                      {Number(row.id) === Number(user?.company_id) && <Chip size="small" label="Aktif" color="success" />}
                    </Stack>
                  </TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.npwp || '-'}</TableCell>
                  <TableCell>{row.timezone || '-'}</TableCell>
                  <TableCell>{row.currency || '-'}</TableCell>
                  <TableCell>
                    <Chip size="small" label={row.is_active === false ? 'Nonaktif' : 'Aktif'} color={row.is_active === false ? 'default' : 'success'} />
                  </TableCell>
                  {canManage && (
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.75} justifyContent="flex-end">
                        <Button size="small" variant="outlined" startIcon={<EditOutlined />} onClick={() => openEdit(row)}>Ubah</Button>
                        <Button size="small" variant="outlined" startIcon={<TeamOutlined />} onClick={() => openMember(row)}>Anggota</Button>
                      </Stack>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </MainCard>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Tambah Perusahaan</DialogTitle>
        <Divider />
        <Box component="form" onSubmit={createCompany}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Alert severity="info">
                Saat dibuat, sistem otomatis menyiapkan data HR default: departemen, lokasi, shift, jenis cuti, komponen gaji, pengaturan payroll, dan bracket PPh 21.
              </Alert>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={5}>
                  <TextField fullWidth required label="Kode" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
                </Grid>
                <Grid item xs={12} sm={7}>
                  <TextField fullWidth required label="Nama perusahaan" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                </Grid>
                <Grid item xs={12}><TextField fullWidth label="Nama legal" value={form.legal_name} onChange={e => setForm(f => ({ ...f, legal_name: e.target.value }))} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="NPWP" value={form.npwp} onChange={e => setForm(f => ({ ...f, npwp: e.target.value }))} /></Grid>
                <Grid item xs={12} sm={6}><TextField fullWidth label="Telepon" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></Grid>
                <Grid item xs={12}><TextField fullWidth label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></Grid>
                <Grid item xs={12}><TextField fullWidth multiline rows={2} label="Alamat" value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="Zona waktu" value={form.timezone} onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))} /></Grid>
                <Grid item xs={6}><TextField fullWidth label="Mata uang" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))} /></Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button type="submit" variant="contained" disabled={busy === 'create'}>
              {busy === 'create' ? 'Membuat...' : 'Buat Perusahaan'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(editTarget)} onClose={() => setEditTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Ubah Perusahaan {editTarget?.code}</DialogTitle>
        <Divider />
        <Box component="form" onSubmit={saveEdit}>
          <DialogContent>
            <Grid container spacing={2} sx={{ pt: 1 }}>
              <Grid item xs={12}><TextField fullWidth label="Nama perusahaan" value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Nama legal" value={editForm.legal_name} onChange={e => setEditForm(f => ({ ...f, legal_name: e.target.value }))} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="NPWP" value={editForm.npwp} onChange={e => setEditForm(f => ({ ...f, npwp: e.target.value }))} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="Telepon" value={editForm.phone} onChange={e => setEditForm(f => ({ ...f, phone: e.target.value }))} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Email" value={editForm.email} onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))} /></Grid>
              <Grid item xs={12}><TextField fullWidth multiline rows={2} label="Alamat" value={editForm.address} onChange={e => setEditForm(f => ({ ...f, address: e.target.value }))} /></Grid>
              <Grid item xs={6}><TextField fullWidth label="Zona waktu" value={editForm.timezone} onChange={e => setEditForm(f => ({ ...f, timezone: e.target.value }))} /></Grid>
              <Grid item xs={6}><TextField fullWidth label="Mata uang" value={editForm.currency} onChange={e => setEditForm(f => ({ ...f, currency: e.target.value }))} /></Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={<Switch checked={editForm.is_active !== false} onChange={e => setEditForm(f => ({ ...f, is_active: e.target.checked }))} />}
                  label="Perusahaan aktif"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditTarget(null)}>Batal</Button>
            <Button type="submit" variant="contained" disabled={busy === 'edit'}>Simpan</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={Boolean(memberTarget)} onClose={() => setMemberTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Tambah Anggota — {memberTarget?.name}</DialogTitle>
        <Divider />
        <Box component="form" onSubmit={addMember}>
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Alert severity="info">
                Anggota mendapat akses ke perusahaan ini dengan role yang dipilih. Role menentukan izin modul ERP dan HRIS di perusahaan tersebut.
              </Alert>
              <FormControl fullWidth size="small">
                <InputLabel shrink>User</InputLabel>
                <Select displayEmpty label="User" value={memberForm.user_id} onChange={e => setMemberForm(f => ({ ...f, user_id: e.target.value }))}>
                  <MenuItem value=""><Typography variant="body2" color="text.secondary">-- pilih user --</Typography></MenuItem>
                  {users.map(u => <MenuItem key={u.id} value={u.id}>{u.username} ({u.full_name || u.email || `ID ${u.id}`})</MenuItem>)}
                </Select>
              </FormControl>
              <TextField
                size="small" type="number" label="Atau isi ID user manual"
                value={users.length ? '' : memberForm.user_id}
                onChange={e => setMemberForm(f => ({ ...f, user_id: e.target.value }))}
              />
              <FormControl fullWidth size="small">
                <InputLabel shrink>Role</InputLabel>
                <Select displayEmpty label="Role" value={memberForm.role_id} onChange={e => setMemberForm(f => ({ ...f, role_id: e.target.value }))}>
                  <MenuItem value=""><Typography variant="body2" color="text.secondary">-- pilih role --</Typography></MenuItem>
                  {roles.map(r => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
                </Select>
              </FormControl>
              <TextField
                size="small" type="number" label="Atau isi ID role manual"
                value={roles.length ? '' : memberForm.role_id}
                onChange={e => setMemberForm(f => ({ ...f, role_id: e.target.value }))}
              />
              <FormControlLabel
                control={<Switch checked={memberForm.is_default} onChange={e => setMemberForm(f => ({ ...f, is_default: e.target.checked }))} />}
                label="Jadikan perusahaan default user"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setMemberTarget(null)}>Batal</Button>
            <Button type="submit" variant="contained" disabled={busy === 'member'}>Simpan Anggota</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
}
