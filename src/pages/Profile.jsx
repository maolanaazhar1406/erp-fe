import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import MainCard from '../components/MainCard';
import { formatDate } from '../utils/date';

const ACTIONS = { read: 'Lihat', create: 'Tambah', update: 'Ubah', delete: 'Hapus' };
const ACTION_COLOR = {
  read: '#1677ff',
  create: '#52c41a',
  update: '#faad14',
  delete: '#ff4d4f',
};
const MODULES = {
  users: 'Pengguna', roles: 'Role', products: 'Produk', customers: 'Pelanggan', suppliers: 'Supplier',
  purchases: 'Pengadaan', inventory: 'Inventori', sales: 'Penjualan', finance: 'Keuangan', reports: 'Laporan',
};

function groupPermissions(perms) {
  const map = {};
  perms.forEach(p => {
    const [mod, act] = p.split(':');
    map[mod] = map[mod] || [];
    map[mod].push(act);
  });
  const order = Object.keys(ACTIONS);
  return Object.entries(map).map(([mod, acts]) => ({
    mod,
    label: MODULES[mod] || mod,
    acts: acts.sort((a, b) => order.indexOf(a) - order.indexOf(b)),
  }));
}

export default function Profile() {
  const theme = useTheme();
  const { user, idleTimeoutMinutes } = useAuth();
  const perms = user?.permissions || [];
  const groups = groupPermissions(perms);
  const expires = user?.exp ? new Date(user.exp * 1000) : null;
  const hoursLeft = expires ? Math.max(0, Math.round((expires - Date.now()) / 3600000)) : null;
  const canAdd = groups.filter(g => g.acts.includes('create')).length;

  return (
    <Stack spacing={2.5}>
      <MainCard
        contentSX={{ p: 3 }}
        sx={{
          borderTop: `3px solid ${theme.palette.primary.main}`,
          background:
            `linear-gradient(135deg, ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.08)} 0%, ${theme.palette.background.paper} 65%)`,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2.5} alignItems="center">
            <Avatar name={user?.username} size={76} />
            <Box>
              <Typography variant="overline" color="primary.main">Akun</Typography>
              <Typography variant="h2">{user?.username}</Typography>
              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" sx={{ mt: 0.75 }}>
                <Chip
                  size="small"
                  label={user?.role}
                  sx={{
                    fontWeight: 600,
                    bgcolor: alpha(theme.palette.primary.main, 0.12),
                    color: theme.palette.primary.main,
                  }}
                />
                {expires && (
                  <Typography variant="caption" color="text.secondary">
                    Sesi berakhir {formatDate(expires.toISOString())}
                    {hoursLeft !== null && ` • ±${hoursLeft} jam lagi`}
                  </Typography>
                )}
                {idleTimeoutMinutes > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    • Auto-logout jika tidak aktif {idleTimeoutMinutes} menit
                  </Typography>
                )}
              </Stack>
            </Box>
          </Stack>

          <Stack direction="row" spacing={2}>
            {[
              { value: perms.length, label: 'Izin' },
              { value: groups.length, label: 'Modul' },
              { value: canAdd, label: 'Bisa menambah' },
            ].map(s => (
              <Paper key={s.label} variant="outlined" sx={{ px: 2.5, py: 1.5, textAlign: 'center', minWidth: 96, borderRadius: 2 }}>
                <Typography variant="h3" color="primary.main">{s.value}</Typography>
                <Typography variant="caption" color="text.secondary">{s.label}</Typography>
              </Paper>
            ))}
          </Stack>
        </Stack>
      </MainCard>

      <MainCard title="Hak akses">
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Izin yang diberikan kepada akun Anda berdasarkan role.
        </Typography>

        {groups.length === 0 ? (
          <Typography variant="body1" color="text.secondary">
            Belum ada izin yang terdaftar.
          </Typography>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 1.75,
            }}
          >
            {groups.map(g => (
              <Paper key={g.mod} variant="outlined" sx={{ p: 2, borderRadius: 1.75 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.25 }}>
                  <SafetyCertificateOutlined style={{ color: theme.palette.primary.main }} />
                  <Typography variant="subtitle1">{g.label}</Typography>
                </Stack>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {g.acts.map(a => {
                    const c = ACTION_COLOR[a] || theme.palette.text.secondary;
                    return (
                      <Chip
                        key={a}
                        size="small"
                        label={ACTIONS[a] || a}
                        sx={{ fontWeight: 600, color: c, bgcolor: alpha(c, 0.12) }}
                      />
                    );
                  })}
                </Stack>
              </Paper>
            ))}
          </Box>
        )}
      </MainCard>
    </Stack>
  );
}
