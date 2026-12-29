import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, Skeleton, Stack, TextField, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  AccountBookOutlined, ArrowLeftOutlined, AuditOutlined, BarChartOutlined, CalendarOutlined,
  DollarOutlined, RightOutlined, RiseOutlined, RollbackOutlined, ShopOutlined, ShoppingOutlined,
  SwapOutlined, WalletOutlined,
} from '@ant-design/icons';
import { api, errMsg } from '../api/client';
import { reports } from '../config/resources';
import DataView, { fmt, label } from '../components/DataView';
import { SkeletonTable, useDelayed } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import Forbidden from '../components/Forbidden';
import ExportMenu from '../components/ExportMenu';
import MainCard from '../components/MainCard';
import { exportCSV, exportXLSX } from '../utils/export';
import { getReportParams } from '../utils/report';

const META = {
  sales: { icon: RiseOutlined, color: '#1677ff', desc: 'Ringkasan order penjualan dan pendapatan' },
  purchases: { icon: ShoppingOutlined, color: '#722ed1', desc: 'Ringkasan pembelian dari supplier' },
  inventory: { icon: ShopOutlined, color: '#13c2c2', desc: 'Posisi saldo stok seluruh produk' },
  'stock-movements': { icon: SwapOutlined, color: '#059669', desc: 'Keluar-masuk stok per periode' },
  'accounts-payable': { icon: AccountBookOutlined, color: '#ff4d4f', desc: 'Daftar hutang ke supplier' },
  'accounts-receivable': { icon: WalletOutlined, color: '#d97706', desc: 'Daftar piutang dari pelanggan' },
  'cash-flow': { icon: DollarOutlined, color: '#52c41a', desc: 'Arus kas masuk dan keluar' },
  'profit-loss': { icon: BarChartOutlined, color: '#eb2f96', desc: 'Pendapatan dikurangi beban' },
  'balance-sheet': { icon: AuditOutlined, color: '#2f54eb', desc: 'Aset, liabilitas, dan ekuitas' },
  returns: { icon: RollbackOutlined, color: '#fa8c16', desc: 'Ringkasan retur pembelian, retur penjualan, dan status refund' },
};

const today = () => new Date().toISOString().slice(0, 10);
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

export default function ReportPage() {
  const { slug } = useParams();
  const { can } = useAuth();
  if (!can('reports:read')) return <Forbidden />;
  const report = reports.find(x => x.slug === slug);
  return report ? <Detail key={slug} report={report} /> : <Index />;
}

function Index() {
  const theme = useTheme();

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h2">Laporan</Typography>
        <Typography variant="body1" color="text.secondary">
          Pilih laporan untuk melihat data dan mengekspor ke CSV atau Excel.
        </Typography>
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          gap: 2,
        }}
      >
        {reports.map(r => {
          const m = META[r.slug] || {};
          const Icon = m.icon || BarChartOutlined;
          const color = m.color || theme.palette.primary.main;
          return (
            <Box
              key={r.slug}
              component={Link}
              to={`/reports/${r.slug}`}
              sx={{ textDecoration: 'none', color: 'inherit' }}
            >
              <MainCard
                contentSX={{ p: 2.25 }}
                sx={{
                  height: '100%',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease',
                  '&:hover': {
                    borderColor: color,
                    boxShadow: theme.customShadows.z1,
                    transform: 'translateY(-1px)',
                  },
                }}
              >
                <Stack direction="row" spacing={1.75} alignItems="center">
                  <Box
                    sx={{
                      width: 46,
                      height: 46,
                      flexShrink: 0,
                      borderRadius: 1.75,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 20,
                      color,
                      bgcolor: alpha(color, theme.palette.mode === 'dark' ? 0.18 : 0.1),
                    }}
                  >
                    <Icon />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="h5" noWrap>{r.title}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                      {m.desc}
                    </Typography>
                  </Box>
                  <RightOutlined style={{ fontSize: 12, opacity: 0.5 }} />
                </Stack>
              </MainCard>
            </Box>
          );
        })}
      </Box>
    </Stack>
  );
}

function Detail({ report }) {
  const theme = useTheme();
  const [start, setStart] = useState(`${new Date().getFullYear()}-01-01`);
  const [end, setEnd] = useState(today());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const busy = useDelayed(loading, 200);
  const m = META[report.slug] || {};
  const Icon = m.icon || BarChartOutlined;
  const color = m.color || theme.palette.primary.main;
  const isBalanceSheet = report.slug === 'balance-sheet';

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr('');
    api.get(`/api/v1/reports/${report.slug}`, { params: getReportParams(report.slug, start, end) })
      .then(({ data }) => { if (!cancelled) setData(data.data); })
      .catch(e => {
        if (cancelled) return;
        setErr(errMsg(e));
        setData(null);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [report.slug, start, end]);

  const summary = isObj(data?.summary)
    ? Object.entries(data.summary).filter(([, v]) => v === null || typeof v !== 'object')
    : [];
  const rest = isObj(data)
    ? Object.fromEntries(Object.entries(data).filter(([k]) => k !== 'summary'))
    : data;

  const exportReport = async format => {
    const sheets = [];
    if (isObj(data?.summary)) {
      sheets.push({
        name: 'Ringkasan',
        rows: [data.summary],
        columns: Object.keys(data.summary).map(k => ({ key: k, label: label(k) })),
      });
    }
    Object.entries(data || {}).forEach(([k, v]) => {
      if (k !== 'summary' && Array.isArray(v) && v.length && isObj(v[0])) {
        const columns = Object.keys(v[0])
          .filter(c => !isObj(v[0][c]))
          .map(c => ({ key: c, label: label(c) }));
        sheets.push({ name: label(k), rows: v, columns });
      }
    });
    if (!sheets.length) throw new Error('Tidak ada data untuk diekspor');

    if (format === 'xlsx') return exportXLSX(sheets, report.slug);
    const main = sheets.find(s => s.name !== 'Ringkasan') || sheets[0];
    return exportCSV(main.rows, main.columns, report.slug);
  };

  return (
    <Stack spacing={2.25}>
      <MainCard
        contentSX={{ p: 2.5 }}
        sx={{
          borderTop: `3px solid ${color}`,
          background:
            `linear-gradient(135deg, ${alpha(color, theme.palette.mode === 'dark' ? 0.16 : 0.08)} 0%, ${theme.palette.background.paper} 65%)`,
        }}
      >
        <Stack spacing={1.5}>
          <Box>
            <Button
              component={Link}
              to="/reports"
              variant="text"
              size="small"
              color="secondary"
              startIcon={<ArrowLeftOutlined />}
              sx={{ px: 0.5 }}
            >
              Semua laporan
            </Button>
          </Box>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                fontSize: 24,
                color,
                bgcolor: alpha(color, 0.14),
                flexShrink: 0,
              }}
            >
              <Icon />
            </Box>
            <Box>
              <Typography variant="h2">{report.title}</Typography>
              <Typography variant="body1" color="text.secondary">{m.desc}</Typography>
            </Box>
          </Stack>
        </Stack>
      </MainCard>

      <MainCard contentSX={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }} flexWrap="wrap">
          <CalendarOutlined style={{ color: theme.palette.text.secondary }} />
          {!isBalanceSheet && (
            <>
              <TextField
                size="small"
                type="date"
                label="Tanggal mulai"
                InputLabelProps={{ shrink: true }}
                inputProps={{ 'aria-label': 'Tanggal mulai' }}
                value={start}
                onChange={e => setStart(e.target.value)}
              />
              <Typography variant="body2" color="text.secondary">s/d</Typography>
            </>
          )}
          <TextField
            size="small"
            type="date"
            label={isBalanceSheet ? 'Per tanggal' : 'Tanggal akhir'}
            InputLabelProps={{ shrink: true }}
            value={end}
            onChange={e => setEnd(e.target.value)}
          />
          <ExportMenu onExport={exportReport} disabled={!data} />
          {busy && <CircularProgress size={16} />}
        </Stack>
      </MainCard>

      {err && <Alert severity="error">{err}</Alert>}

      {!data && busy && (
        <>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 2 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <MainCard key={i} contentSX={{ p: 2 }}>
                <Skeleton width="60%" />
                <Skeleton width="45%" height={30} />
              </MainCard>
            ))}
          </Box>
          <MainCard contentSX={{ p: 0 }}><SkeletonTable rows={5} cols={4} /></MainCard>
        </>
      )}

      {summary.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
            gap: 2,
            opacity: busy ? 0.6 : 1,
          }}
        >
          {summary.map(([k, v]) => (
            <MainCard key={k} contentSX={{ p: 2 }}>
              <Typography variant="caption" color="text.secondary">{label(k)}</Typography>
              <Typography variant="h4" sx={{ mt: 0.5 }}>{fmt(v)}</Typography>
            </MainCard>
          ))}
        </Box>
      )}

      {rest && (
        <MainCard sx={{ opacity: busy ? 0.6 : 1 }}>
          <DataView data={rest} />
        </MainCard>
      )}
    </Stack>
  );
}
