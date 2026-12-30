import { useState } from 'react';
import { Alert, Box, Button, Paper, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  CheckOutlined, DesktopOutlined, MenuOutlined, MoonOutlined, ReloadOutlined,
  SaveOutlined, SunOutlined, TableOutlined,
} from '@ant-design/icons';
import { usePrefs, ACCENTS } from '../context/PrefsContext';
import MainCard from '../components/MainCard';
import { ROLE_SIDEBAR, ROLE_SIDEBAR_STORAGE_KEY } from '../config/resources';
import { useToast } from '../context/FeedbackContext';

const THEMES = [
  { value: 'light', label: 'Terang', icon: SunOutlined, bg: '#fafafb', card: '#ffffff', bar: '#e6ebf1' },
  { value: 'dark', label: 'Gelap', icon: MoonOutlined, bg: '#121212', card: '#1f1f1f', bar: '#383838' },
  { value: 'system', label: 'Sistem', icon: DesktopOutlined, bg: 'linear-gradient(135deg, #fafafb 50%, #141414 50%)', card: '#8c8c8c33', bar: '#8c8c8c66' },
];

export default function Settings() {
  const theme = useTheme();
  const { prefs, update, reset } = usePrefs();
  const toast = useToast();

  const loadSidebarConfig = () => {
    try {
      const raw = localStorage.getItem(ROLE_SIDEBAR_STORAGE_KEY);
      if (raw) return JSON.stringify(JSON.parse(raw), null, 2);
    } catch {}
    return JSON.stringify(ROLE_SIDEBAR, null, 2);
  };

  const [sidebarConfig, setSidebarConfig] = useState(loadSidebarConfig);
  const [sidebarError, setSidebarError] = useState('');

  const saveSidebarConfig = () => {
    try {
      const parsed = JSON.parse(sidebarConfig);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setSidebarError('Konfigurasi harus berupa object JSON.');
        return;
      }
      localStorage.setItem(ROLE_SIDEBAR_STORAGE_KEY, JSON.stringify(parsed));
      setSidebarError('');
      toast.success('Pengaturan sidebar disimpan. Muat ulang halaman untuk melihat perubahan.');
    } catch (e) {
      setSidebarError(`Format JSON tidak valid: ${e.message}`);
    }
  };

  const resetSidebarConfig = () => {
    localStorage.removeItem(ROLE_SIDEBAR_STORAGE_KEY);
    setSidebarConfig(JSON.stringify(ROLE_SIDEBAR, null, 2));
    setSidebarError('');
    toast.success('Pengaturan sidebar dikembalikan ke default.');
  };

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 820 }}>
      <Box>
        <Typography variant="h2">Pengaturan</Typography>
        <Typography variant="body1" color="text.secondary">
          Sesuaikan tampilan Mantis ERP. Perubahan langsung tersimpan di perangkat ini.
        </Typography>
      </Box>

      <MainCard title="Tema">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          {THEMES.map(t => {
            const Icon = t.icon;
            const on = prefs.theme === t.value;
            return (
              <Paper
                key={t.value}
                component="button"
                type="button"
                variant="outlined"
                onClick={() => update({ theme: t.value })}
                sx={{
                  p: 1.5,
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  borderColor: on ? 'primary.main' : 'divider',
                  boxShadow: on ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}` : 'none',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  '&:hover': { borderColor: 'primary.light' },
                }}
              >
                <Box
                  sx={{
                    height: 68,
                    borderRadius: 1.25,
                    p: 1,
                    mb: 1.25,
                    background: t.bg,
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.75,
                  }}
                >
                  <Box sx={{ height: 10, width: '55%', borderRadius: 1, bgcolor: t.bar }} />
                  <Box sx={{ flex: 1, borderRadius: 1, bgcolor: t.card, border: '1px solid', borderColor: 'divider' }} />
                </Box>
                <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Icon />
                    <Typography variant="subtitle1" color="text.primary">{t.label}</Typography>
                  </Stack>
                  {on && <CheckOutlined style={{ color: theme.palette.primary.main }} />}
                </Stack>
              </Paper>
            );
          })}
        </Box>
      </MainCard>

      <MainCard title="Warna aksen">
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
          {Object.entries(ACCENTS).map(([key, a]) => {
            const on = prefs.accent === key;
            return (
              <Tooltip key={key} title={a.label}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => update({ accent: key })}
                  aria-label={a.label}
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    border: on ? '3px solid' : '2px solid transparent',
                    borderColor: on ? 'background.paper' : 'transparent',
                    outline: on ? `2px solid ${a.color}` : 'none',
                    bgcolor: a.color,
                    color: '#fff',
                    cursor: 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 15,
                    transition: 'transform 0.15s ease',
                    '&:hover': { transform: 'scale(1.08)' },
                  }}
                >
                  {on && <CheckOutlined />}
                </Box>
              </Tooltip>
            );
          })}
        </Stack>
        <Typography variant="caption" color="text.secondary">
          Dipakai untuk tombol, menu aktif, grafik, dan highlight. Default Mantis: Biru (#1677ff).
        </Typography>
      </MainCard>

      <MainCard title="Kepadatan tabel">
        <ToggleButtonGroup
          exclusive
          color="primary"
          size="small"
          value={prefs.compact ? 'compact' : 'comfy'}
          onChange={(_, val) => { if (val) update({ compact: val === 'compact' }); }}
        >
          <ToggleButton value="comfy" sx={{ textTransform: 'none', px: 2, gap: 1 }}>
            <MenuOutlined /> Nyaman
          </ToggleButton>
          <ToggleButton value="compact" sx={{ textTransform: 'none', px: 2, gap: 1 }}>
            <TableOutlined /> Ringkas
          </ToggleButton>
        </ToggleButtonGroup>
      </MainCard>

      <MainCard contentSX={{ p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Box>
            <Typography variant="h5">Animasi</Typography>
            <Typography variant="body2" color="text.secondary">
              Matikan untuk tampilan yang lebih tenang atau perangkat yang terasa berat.
            </Typography>
          </Box>
          <Switch
            checked={prefs.motion}
            onChange={e => update({ motion: e.target.checked })}
            color="primary"
          />
        </Stack>
      </MainCard>

      <MainCard title="Pengaturan Sidebar per Role">
        <Stack spacing={1.5}>
          <Typography variant="body2" color="text.secondary">
            Atur menu sidebar yang tampil untuk setiap role. Format JSON: key = nama role, value berisi <code>groups</code> (nama grup: "*" atau daftar item), <code>reports</code>, dan <code>audit</code>.
            Role yang tidak ada di konfigurasi akan memakai filter permission bawaan (aman untuk role baru).
          </Typography>
          <Alert severity="info" variant="outlined">
            Contoh menambah role baru: tambahkan key role (mis. <code>"purchasing"</code>) dengan grup/menu yang boleh ditampilkan.
          </Alert>
          <TextField
            label="Konfigurasi sidebar (JSON)"
            value={sidebarConfig}
            onChange={e => setSidebarConfig(e.target.value)}
            multiline
            minRows={10}
            maxRows={24}
            fullWidth
            InputProps={{ sx: { fontFamily: 'monospace', fontSize: 12 } }}
            error={!!sidebarError}
            helperText={sidebarError || ' '}
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button variant="outlined" color="secondary" startIcon={<ReloadOutlined />} onClick={resetSidebarConfig}>
              Reset sidebar default
            </Button>
            <Button variant="contained" startIcon={<SaveOutlined />} onClick={saveSidebarConfig}>
              Simpan pengaturan sidebar
            </Button>
          </Stack>
        </Stack>
      </MainCard>

      <Stack direction="row" justifyContent="flex-end">
        <Button variant="outlined" color="secondary" startIcon={<ReloadOutlined />} onClick={reset}>
          Kembalikan default
        </Button>
      </Stack>
    </Stack>
  );
}
