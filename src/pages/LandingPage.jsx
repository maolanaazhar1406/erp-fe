import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  AppstoreOutlined, ArrowDownOutlined, ArrowRightOutlined, AuditOutlined, BankOutlined,
  BarChartOutlined, CheckCircleFilled, CloseOutlined, DatabaseOutlined, FileTextOutlined,
  HomeOutlined, MenuOutlined, RollbackOutlined, SafetyCertificateOutlined,
  ShopOutlined, ShoppingCartOutlined, ShoppingOutlined, TeamOutlined, WalletOutlined,
} from '@ant-design/icons';
import {
  Box, Button, Chip, Container, Divider, Grid, IconButton, Paper, Stack, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import Logo from '../components/Logo';

const MODULES = [
  {
    title: 'Pengguna & akses',
    description: 'Kelola akun pengguna dan role dengan permission per modul.',
    icon: TeamOutlined,
    items: ['Pengguna', 'Role & permission'],
  },
  {
    title: 'Master data',
    description: 'Simpan referensi produk dan mitra usaha pada satu tempat.',
    icon: DatabaseOutlined,
    items: ['Produk & kategori', 'Satuan (UOM)', 'Pelanggan', 'Supplier'],
  },
  {
    title: 'Pengadaan',
    description: 'Catat proses pembelian dari order hingga penerimaan barang.',
    icon: ShoppingOutlined,
    items: ['Purchase Order', 'Goods Receipt', 'Retur Pembelian'],
  },
  {
    title: 'Inventori & gudang',
    description: 'Pantau stok per gudang beserta riwayat pergerakannya.',
    icon: ShopOutlined,
    items: ['Gudang', 'Saldo stok', 'Pergerakan stok', 'Penyesuaian stok'],
  },
  {
    title: 'Penjualan',
    description: 'Kelola pesanan pelanggan dan proses retur penjualan.',
    icon: ShoppingCartOutlined,
    items: ['Sales Order', 'Retur Penjualan'],
  },
  {
    title: 'Keuangan',
    description: 'Kelola pencatatan akuntansi dan transaksi keuangan operasional.',
    icon: BankOutlined,
    items: ['Chart of Accounts', 'Tarif pajak', 'Jurnal umum', 'Saldo awal', 'Pembayaran', 'Pengembalian Dana Retur', 'Hutang (AP)', 'Piutang (AR)'],
  },
];

const REPORTS = [
  { title: 'Penjualan', icon: BarChartOutlined },
  { title: 'Pembelian', icon: ShoppingOutlined },
  { title: 'Inventori', icon: ShopOutlined },
  { title: 'Pergerakan stok', icon: ShopOutlined },
  { title: 'Hutang', icon: WalletOutlined },
  { title: 'Piutang', icon: WalletOutlined },
  { title: 'Arus kas', icon: BankOutlined },
  { title: 'Laba rugi', icon: BankOutlined },
  { title: 'Neraca', icon: AuditOutlined },
  { title: 'Retur', icon: RollbackOutlined },
];

const BENEFITS = [
  {
    number: '01',
    title: 'Alur kerja saling terhubung',
    description: 'Hubungkan pengadaan, penerimaan barang, stok, penjualan, dan pencatatan keuangan dalam satu aplikasi.',
    icon: AppstoreOutlined,
  },
  {
    number: '02',
    title: 'Stok lebih mudah dipantau',
    description: 'Lihat saldo dan ketersediaan barang, kelompokkan berdasarkan gudang, serta telusuri pergerakan stok.',
    icon: HomeOutlined,
  },
  {
    number: '03',
    title: 'Laporan siap ditinjau',
    description: 'Tinjau laporan operasional dan keuangan berdasarkan periode, lalu ekspor data untuk kebutuhan kerja.',
    icon: BarChartOutlined,
  },
];

const NAV_ITEMS = [
  { label: 'Modul', href: '#modul' },
  { label: 'Fitur', href: '#fitur' },
  { label: 'Laporan', href: '#laporan' },
];

function SectionIntro({ eyebrow, title, description, centered = false }) {
  return (
    <Stack
      spacing={1.5}
      sx={{
        maxWidth: centered ? 700 : 620,
        mx: centered ? 'auto' : 0,
        mb: { xs: 4, md: 5 },
        textAlign: centered ? 'center' : 'left',
        alignItems: centered ? 'center' : 'flex-start',
      }}
    >
      <Typography
        variant="overline"
        sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.14em' }}
      >
        {eyebrow}
      </Typography>
      <Typography
        component="h2"
        sx={{
          color: 'text.primary',
          fontSize: { xs: '2rem', md: '2.7rem' },
          fontWeight: 700,
          letterSpacing: '-0.045em',
          lineHeight: 1.14,
        }}
      >
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ fontSize: { xs: '1rem', md: '1.08rem' }, lineHeight: 1.8 }}>
        {description}
      </Typography>
    </Stack>
  );
}

function DashboardPreview() {
  const theme = useTheme();
  const bars = [34, 48, 41, 63, 53, 74, 58, 84, 66, 94, 72, 100];
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun'];

  return (
    <Box sx={{ position: 'relative', maxWidth: 650, mx: 'auto', animation: 'landing-float 7s ease-in-out infinite' }}>
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: '12% -4% -8% 8%',
          borderRadius: 8,
          background: `linear-gradient(140deg, ${alpha(theme.palette.primary.main, 0.6)}, ${alpha('#13c2c2', 0.3)})`,
          filter: 'blur(42px)',
          opacity: 0.6,
        }}
      />
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'rgba(255,255,255,0.12)',
          bgcolor: '#101a32',
          color: '#edf3ff',
          boxShadow: '0 36px 100px rgba(2, 8, 24, 0.45)',
          transform: { md: 'perspective(1400px) rotateY(-5deg) rotateX(2deg)' },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: '#52c41a' }} />
            <Typography variant="caption" sx={{ color: '#c3cfe3', fontWeight: 600 }}>Small ERP · Dashboard</Typography>
          </Stack>
          <Stack direction="row" spacing={0.6}>
            {['#ff7875', '#ffd666', '#95de64'].map(color => (
              <Box key={color} sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: color }} />
            ))}
          </Stack>
        </Stack>

        <Box sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
            <Box>
              <Typography variant="caption" sx={{ color: '#91a0b9' }}>Ringkasan usaha</Typography>
              <Typography sx={{ mt: 0.4, fontWeight: 700, fontSize: { xs: '1.05rem', sm: '1.3rem' } }}>Selamat datang</Typography>
            </Box>
            <Chip
              size="small"
              label="Pratinjau"
              sx={{ color: '#a9c8ff', bgcolor: 'rgba(22,119,255,0.16)', border: '1px solid rgba(22,119,255,0.28)' }}
            />
          </Stack>

          <Grid container spacing={1.2} sx={{ mb: 1.5 }}>
            {[
              { label: 'Produk', value: '—', color: '#69b1ff' },
              { label: 'Pelanggan', value: '—', color: '#5cdbd3' },
              { label: 'Purchase Order', value: '—', color: '#ffd666' },
              { label: 'Sales Order', value: '—', color: '#b37feb' },
            ].map(item => (
              <Grid item xs={6} sm={3} key={item.label}>
                <Box sx={{ p: 1.3, height: '100%', borderRadius: 1.5, bgcolor: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <Typography sx={{ color: '#91a0b9', fontSize: '0.68rem' }}>{item.label}</Typography>
                  <Typography sx={{ mt: 0.5, color: item.color, fontWeight: 700, fontSize: '1.2rem' }}>{item.value}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ p: { xs: 1.3, sm: 1.8 }, borderRadius: 1.7, bgcolor: 'rgba(255,255,255,0.045)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
              <Box>
                <Typography sx={{ fontSize: '0.78rem', fontWeight: 600 }}>Aktivitas penjualan</Typography>
                <Typography sx={{ color: '#91a0b9', fontSize: '0.66rem', mt: 0.35 }}>Visual ilustrasi • bukan data transaksi</Typography>
              </Box>
              <BarChartOutlined style={{ color: '#69b1ff', fontSize: 17 }} />
            </Stack>
            <Box sx={{ display: 'flex', alignItems: 'end', gap: { xs: 0.8, sm: 1.25 }, height: { xs: 100, sm: 135 }, mt: 1.5, px: 0.6, borderBottom: '1px solid rgba(255,255,255,0.12)', backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 32px, rgba(255,255,255,0.055) 33px)' }}>
              {bars.map((height, i) => (
                <Box
                  key={`${height}-${i}`}
                  sx={{
                    flex: 1,
                    height: `${height}%`,
                    minWidth: 3,
                    borderRadius: '5px 5px 1px 1px',
                    background: `linear-gradient(180deg, ${i > 8 ? '#69b1ff' : '#1677ff'}, ${alpha('#1677ff', 0.25)})`,
                    animation: 'landing-bar-in 900ms ease both',
                    animationDelay: `${i * 45}ms`,
                    transformOrigin: 'bottom',
                  }}
                />
              ))}
            </Box>
            <Stack direction="row" justifyContent="space-between" sx={{ mt: 0.8, px: 0.2 }}>
              {labels.map(label => <Typography key={label} sx={{ color: '#8190aa', fontSize: '0.6rem' }}>{label}</Typography>)}
            </Stack>
          </Box>
          <Stack direction="row" alignItems="center" spacing={0.8} sx={{ mt: 1.4 }}>
            <CheckCircleFilled style={{ color: '#52c41a', fontSize: 13 }} />
            <Typography sx={{ color: '#91a0b9', fontSize: '0.67rem' }}>
              Tampilan contoh disusun dari modul yang tersedia
            </Typography>
          </Stack>
        </Box>
      </Paper>
      <Box
        sx={{
          position: 'absolute',
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center',
          gap: 1,
          bottom: -18,
          left: -24,
          px: 1.6,
          py: 1.1,
          borderRadius: 2,
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: '0 16px 40px rgba(0,0,0,0.22)',
          animation: 'landing-float 6s ease-in-out infinite reverse',
        }}
      >
        <Box sx={{ width: 32, height: 32, display: 'grid', placeItems: 'center', borderRadius: 1.3, color: 'success.main', bgcolor: 'success.lighter' }}>
          <WalletOutlined />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Stok & transaksi</Typography>
          <Typography color="text.secondary" sx={{ fontSize: '0.65rem' }}>Dalam satu alur kerja</Typography>
        </Box>
      </Box>
    </Box>
  );
}

function ModuleCard({ module }) {
  const Icon = module.icon;
  const theme = useTheme();
  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.2, md: 2.7 },
        height: '100%',
        borderRadius: 2.5,
        borderColor: 'divider',
        transition: 'transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease',
        '&:hover': {
          transform: 'translateY(-5px)',
          borderColor: alpha(theme.palette.primary.main, 0.38),
          boxShadow: `0 18px 48px ${alpha(theme.palette.primary.main, 0.09)}`,
        },
      }}
    >
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.6 }}>
        <Box sx={{ width: 44, height: 44, display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: 1.6, color: 'primary.main', bgcolor: 'primary.lighter', fontSize: 20 }}>
          <Icon />
        </Box>
        <Typography component="h3" sx={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
          {module.title}
        </Typography>
      </Stack>
      <Typography color="text.secondary" sx={{ fontSize: '0.9rem', lineHeight: 1.7, minHeight: { sm: 62 }, mb: 1.8 }}>
        {module.description}
      </Typography>
      <Stack spacing={0.9}>
        {module.items.map(item => (
          <Stack key={item} direction="row" spacing={1} alignItems="center">
            <CheckCircleFilled style={{ color: theme.palette.success.main, fontSize: 13 }} />
            <Typography sx={{ fontSize: '0.83rem', color: 'text.primary' }}>{item}</Typography>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

export default function LandingPage() {
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        color: 'text.primary',
        overflow: 'hidden',
        '& section[id]': { scrollMarginTop: 88 },
        '@keyframes landing-float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-9px)' },
        },
        '@keyframes landing-bar-in': {
          from: { transform: 'scaleY(0)', opacity: 0.3 },
          to: { transform: 'scaleY(1)', opacity: 1 },
        },
        '@media (prefers-reduced-motion: reduce)': {
          '& *, & *::before, & *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important', scrollBehavior: 'auto !important' },
        },
      }}
    >
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: theme.zIndex.appBar,
          bgcolor: alpha(theme.palette.background.paper, 0.9),
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Container maxWidth="lg">
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ minHeight: 72 }}>
            <Box component={RouterLink} to="/" onClick={closeMenu} sx={{ textDecoration: 'none', color: 'inherit' }}>
              <Logo />
            </Box>

            <Stack direction="row" spacing={3.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
              {NAV_ITEMS.map(item => (
                <Box
                  key={item.href}
                  component="a"
                  href={item.href}
                  sx={{
                    color: 'text.secondary',
                    textDecoration: 'none',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    transition: 'color 160ms ease',
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {item.label}
                </Box>
              ))}
            </Stack>

            <Stack direction="row" spacing={1.2} alignItems="center">
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                endIcon={<ArrowRightOutlined />}
                sx={{ display: { xs: 'none', sm: 'inline-flex' }, px: 2.2, py: 1, borderRadius: 1.5, fontWeight: 700, boxShadow: 'none' }}
              >
                Masuk aplikasi
              </Button>
              <IconButton
                aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
                onClick={() => setMenuOpen(open => !open)}
                sx={{ display: { xs: 'inline-flex', md: 'none' }, color: 'text.primary' }}
              >
                {menuOpen ? <CloseOutlined /> : <MenuOutlined />}
              </IconButton>
            </Stack>
          </Stack>
          {menuOpen && (
            <Stack spacing={0.5} sx={{ display: { xs: 'flex', md: 'none' }, pb: 1.5 }}>
              {NAV_ITEMS.map(item => (
                <Box key={item.href} component="a" href={item.href} onClick={closeMenu} sx={{ px: 1, py: 1, color: 'text.secondary', textDecoration: 'none', fontWeight: 600 }}>
                  {item.label}
                </Box>
              ))}
              <Button component={RouterLink} to="/login" variant="contained" fullWidth sx={{ mt: 0.5 }} onClick={closeMenu}>
                Masuk aplikasi
              </Button>
            </Stack>
          )}
        </Container>
      </Box>

      <Box
        component="main"
        sx={{
          background: 'radial-gradient(ellipse at 68% 28%, rgba(22,119,255,0.2), transparent 34%), linear-gradient(130deg, #0b1428 0%, #111e3b 52%, #102c51 100%)',
          color: '#fff',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            inset: 0,
            opacity: 0.17,
            pointerEvents: 'none',
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'linear-gradient(to bottom, black, transparent 90%)',
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container alignItems="center" spacing={{ xs: 6, md: 5 }} sx={{ py: { xs: 7, sm: 9, md: 12 } }}>
            <Grid item xs={12} md={6}>
              <Stack spacing={3} sx={{ maxWidth: 610 }}>
                <Chip
                  icon={<SafetyCertificateOutlined style={{ color: '#91caff' }} />}
                  label="MANAJEMEN BISNIS • MANTIS EDITION"
                  sx={{
                    alignSelf: 'flex-start',
                    pl: 0.6,
                    height: 32,
                    color: '#c5d9fa',
                    bgcolor: 'rgba(22,119,255,0.13)',
                    border: '1px solid rgba(105,177,255,0.25)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.07em',
                  }}
                />
                <Typography
                  component="h1"
                  sx={{
                    fontSize: { xs: '2.65rem', sm: '3.55rem', lg: '4.35rem' },
                    lineHeight: 1.05,
                    fontWeight: 700,
                    letterSpacing: '-0.06em',
                    textWrap: 'balance',
                  }}
                >
                  Operasional bisnis,
                  <Box component="span" sx={{ display: 'block', color: '#69b1ff' }}>lebih terhubung.</Box>
                </Typography>
                <Typography sx={{ color: '#b5c3dc', fontSize: { xs: '1.02rem', sm: '1.14rem' }, lineHeight: 1.8, maxWidth: 560 }}>
                  Small ERP membantu tim mengelola pengadaan, persediaan, penjualan, dan keuangan melalui satu aplikasi yang terstruktur.
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ pt: 0.5 }}>
                  <Button
                    component={RouterLink}
                    to="/login"
                    size="large"
                    variant="contained"
                    endIcon={<ArrowRightOutlined />}
                    sx={{
                      px: 2.8,
                      py: 1.35,
                      borderRadius: 1.6,
                      fontWeight: 700,
                      bgcolor: '#1677ff',
                      boxShadow: '0 12px 30px rgba(22,119,255,0.28)',
                      '&:hover': { bgcolor: '#4096ff', transform: 'translateY(-2px)' },
                      transition: 'all 180ms ease',
                    }}
                  >
                    Masuk ke aplikasi
                  </Button>
                  <Button
                    component="a"
                    href="#modul"
                    size="large"
                    endIcon={<ArrowDownOutlined />}
                    sx={{ px: 2.4, py: 1.35, borderRadius: 1.6, color: '#e7eefb', border: '1px solid rgba(255,255,255,0.18)', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}
                  >
                    Jelajahi modul
                  </Button>
                </Stack>
                <Stack direction="row" spacing={{ xs: 1.8, sm: 3 }} flexWrap="wrap" useFlexGap sx={{ pt: 1.5 }}>
                  {['Pengadaan', 'Inventori', 'Penjualan', 'Keuangan'].map(item => (
                    <Stack key={item} direction="row" alignItems="center" spacing={0.7}>
                      <CheckCircleFilled style={{ color: '#5cdbd3', fontSize: 13 }} />
                      <Typography sx={{ color: '#b5c3dc', fontSize: '0.78rem' }}>{item}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <DashboardPreview />
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box sx={{ py: { xs: 3, md: 4 }, bgcolor: 'background.paper', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" spacing={2.2}>
            <Typography sx={{ color: 'text.secondary', fontSize: '0.86rem', fontWeight: 600 }}>
              Satu sistem untuk alur inti bisnis
            </Typography>
            <Stack direction="row" flexWrap="wrap" justifyContent="center" useFlexGap spacing={{ xs: 1, sm: 2.8 }}>
              {[
                ['Pengadaan', ShoppingOutlined],
                ['Persediaan', ShopOutlined],
                ['Penjualan', ShoppingCartOutlined],
                ['Akuntansi', BankOutlined],
              ].map(([label, Icon]) => (
                <Stack key={label} direction="row" alignItems="center" spacing={0.8} sx={{ px: 1.2, py: 0.6, color: 'text.secondary' }}>
                  <Icon style={{ color: theme.palette.primary.main }} />
                  <Typography sx={{ fontSize: '0.82rem', fontWeight: 600 }}>{label}</Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Box component="section" id="modul" sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <SectionIntro
            eyebrow="MODUL TERINTEGRASI"
            title="Fitur yang mengikuti alur kerja Anda."
            description="Jelajahi kemampuan yang tersedia di Small ERP, mulai dari pengelolaan master data hingga pencatatan transaksi dan laporan."
            centered
          />
          <Grid container spacing={2.2}>
            {MODULES.map(module => (
              <Grid item xs={12} sm={6} md={4} key={module.title}>
                <ModuleCard module={module} />
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      <Box component="section" id="fitur" sx={{ py: { xs: 8, md: 11 }, bgcolor: 'background.paper', borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider' }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 4, md: 8 }} alignItems="center">
            <Grid item xs={12} md={5}>
              <SectionIntro
                eyebrow="DIBUAT UNTUK OPERASIONAL"
                title="Data lebih tertata. Alur lebih jelas."
                description="Small ERP menyatukan proses harian yang tersedia di aplikasi agar tim dapat bekerja dengan referensi dan pencatatan yang konsisten."
              />
              <Stack spacing={2.2}>
                {BENEFITS.map(item => {
                  const Icon = item.icon;
                  return (
                    <Stack key={item.number} direction="row" spacing={1.8} alignItems="flex-start">
                      <Box sx={{ width: 42, height: 42, display: 'grid', placeItems: 'center', flexShrink: 0, color: 'primary.main', bgcolor: 'primary.lighter', borderRadius: 1.5 }}>
                        <Icon />
                      </Box>
                      <Box>
                        <Typography sx={{ fontWeight: 700, fontSize: '0.96rem' }}>{item.title}</Typography>
                        <Typography color="text.secondary" sx={{ mt: 0.45, fontSize: '0.86rem', lineHeight: 1.7 }}>{item.description}</Typography>
                      </Box>
                    </Stack>
                  );
                })}
              </Stack>
            </Grid>
            <Grid item xs={12} md={7}>
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 2, sm: 3 },
                  borderRadius: 3,
                  bgcolor: theme => alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.035 : 0.025),
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
                  <Stack direction="row" spacing={1.3} alignItems="center">
                    <Box sx={{ width: 42, height: 42, display: 'grid', placeItems: 'center', borderRadius: 1.5, bgcolor: 'primary.lighter', color: 'primary.main' }}>
                      <FileTextOutlined />
                    </Box>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>Dari transaksi ke laporan</Typography>
                      <Typography variant="caption" color="text.secondary">Alur contoh di dalam aplikasi</Typography>
                    </Box>
                  </Stack>
                  <Chip size="small" label="Terstruktur" color="primary" variant="outlined" />
                </Stack>
                <Stack spacing={1.2}>
                  {[
                    { icon: ShoppingOutlined, label: 'Pengadaan & penerimaan', detail: 'Purchase Order → Goods Receipt', color: '#722ed1' },
                    { icon: ShopOutlined, label: 'Persediaan', detail: 'Saldo stok → pergerakan → penyesuaian', color: '#08979c' },
                    { icon: ShoppingCartOutlined, label: 'Penjualan', detail: 'Sales Order → retur penjualan', color: '#1677ff' },
                    { icon: BankOutlined, label: 'Keuangan', detail: 'Jurnal → pembayaran → laporan', color: '#d48806' },
                  ].map(step => {
                    const Icon = step.icon;
                    return (
                      <Stack
                        key={step.label}
                        direction="row"
                        alignItems="center"
                        spacing={1.5}
                        sx={{ px: 1.5, py: 1.35, borderRadius: 1.6, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}
                      >
                        <Box sx={{ width: 36, height: 36, display: 'grid', placeItems: 'center', borderRadius: 1.2, color: step.color, bgcolor: alpha(step.color, 0.1) }}>
                          <Icon />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{step.label}</Typography>
                          <Typography color="text.secondary" sx={{ fontSize: '0.75rem', overflowWrap: 'anywhere' }}>{step.detail}</Typography>
                        </Box>
                        <CheckCircleFilled style={{ color: theme.palette.success.main, marginLeft: 'auto', flexShrink: 0 }} />
                      </Stack>
                    );
                  })}
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" spacing={1} alignItems="center">
                  <RollbackOutlined style={{ color: theme.palette.primary.main }} />
                  <Typography color="text.secondary" sx={{ fontSize: '0.79rem' }}>
                    Retur pembelian dan penjualan memiliki status persetujuan pada alur yang tersedia.
                  </Typography>
                </Stack>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Box component="section" id="laporan" sx={{ py: { xs: 8, md: 11 } }}>
        <Container maxWidth="lg">
          <SectionIntro
            eyebrow="VISIBILITAS BISNIS"
            title="Laporan operasional dan keuangan."
            description="Tinjau informasi sesuai jenis laporan yang tersedia, dengan filter periode untuk laporan berbasis rentang tanggal."
            centered
          />
          <Grid container spacing={1.5} justifyContent="center">
            {REPORTS.map(({ title, icon: Icon }) => (
              <Grid item key={title}>
                <Chip
                  icon={<Icon />}
                  label={title}
                  variant="outlined"
                  sx={{
                    height: 42,
                    px: 0.7,
                    borderRadius: 1.5,
                    fontWeight: 600,
                    color: 'text.primary',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    '& .MuiChip-icon': { color: 'primary.main', ml: 1 },
                  }}
                />
              </Grid>
            ))}
          </Grid>
          <Stack direction="row" justifyContent="center" sx={{ mt: 3 }}>
            <Typography color="text.secondary" sx={{ maxWidth: 640, textAlign: 'center', fontSize: '0.84rem', lineHeight: 1.7 }}>
              Ekspor CSV dan Excel tersedia pada halaman laporan yang memiliki data untuk diekspor.
            </Typography>
          </Stack>
        </Container>
      </Box>

      <Box sx={{ px: 2, pb: { xs: 7, md: 10 } }}>
        <Container maxWidth="lg">
          <Paper
            elevation={0}
            sx={{
              position: 'relative',
              overflow: 'hidden',
              p: { xs: 3, sm: 5, md: 6 },
              borderRadius: 3,
              color: '#fff',
              background: 'linear-gradient(115deg, #0b1428 0%, #153766 100%)',
              '&::after': {
                content: '""',
                position: 'absolute',
                width: 320,
                height: 320,
                borderRadius: '50%',
                right: -80,
                top: -190,
                border: '1px solid rgba(255,255,255,0.16)',
                boxShadow: '0 0 0 42px rgba(255,255,255,0.025), 0 0 0 84px rgba(255,255,255,0.02)',
              },
            }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'flex-start', md: 'center' }}
              justifyContent="space-between"
              spacing={3}
              sx={{ position: 'relative', zIndex: 1 }}
            >
              <Box sx={{ maxWidth: 650 }}>
                <Typography variant="overline" sx={{ color: '#91caff', fontWeight: 700, letterSpacing: '0.13em' }}>
                  SMALL ERP • MANTIS EDITION
                </Typography>
                <Typography component="h2" sx={{ mt: 1, fontSize: { xs: '1.8rem', md: '2.5rem' }, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.2 }}>
                  Siap mengelola proses bisnis dalam satu tempat?
                </Typography>
                <Typography sx={{ mt: 1.2, color: '#b5c3dc', lineHeight: 1.7 }}>
                  Masuk untuk melanjutkan ke dashboard dan modul Small ERP.
                </Typography>
              </Box>
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                size="large"
                endIcon={<ArrowRightOutlined />}
                sx={{ px: 2.6, py: 1.3, flexShrink: 0, bgcolor: '#1677ff', fontWeight: 700, '&:hover': { bgcolor: '#4096ff' } }}
              >
                Masuk aplikasi
              </Button>
            </Stack>
          </Paper>
        </Container>
      </Box>

      <Box component="footer" sx={{ py: 3, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" spacing={2}>
            <Logo />
            <Typography color="text.secondary" sx={{ fontSize: '0.78rem', textAlign: 'center' }}>
              Small ERP • Mantis Edition
            </Typography>
            <Button component={RouterLink} to="/login" variant="text" size="small" endIcon={<ArrowRightOutlined />}>
              Masuk
            </Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}