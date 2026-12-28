import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactApexChart from 'react-apexcharts';
import {
  Box, Chip, List, ListItemButton, ListItemText, Stack, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  AppstoreOutlined, FileTextOutlined, RightOutlined, ShoppingCartOutlined,
  TeamOutlined, WarningOutlined,
} from '@ant-design/icons';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { resources } from '../config/resources';
import { formatDate } from '../utils/date';
import { label } from '../components/DataView';
import { SkeletonLines } from '../components/Loading';
import MainCard from '../components/MainCard';
import AnalyticEcommerce from '../components/AnalyticEcommerce';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const rp = n => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
const isMoney = k => /amount|total|price|sales|revenue|profit|balance|cost|value|debit|credit/i.test(k);
const safe = p => p.then(r => r.data).catch(() => null);

const greet = () => {
  const h = new Date().getHours();
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam';
};

const STATUS_COLOR = {
  draft: 'default',
  confirmed: 'primary',
  received: 'success',
  delivered: 'success',
  paid: 'success',
  cancelled: 'error',
};

function buildMonthly(details) {
  const sums = Array(12).fill(0);
  (Array.isArray(details) ? details : []).forEach(row => {
    const dk = Object.keys(row).find(k => /date/i.test(k));
    const tk = Object.keys(row).find(k => /total|amount/i.test(k));
    if (!dk || !tk || !row[dk]) return;
    const d = new Date(String(row[dk]).slice(0, 10) + 'T00:00:00');
    if (!isNaN(d)) sums[d.getMonth()] += Number(row[tk]) || 0;
  });
  return MONTHS.map((lbl, i) => ({ label: lbl, value: sums[i] }));
}

export default function Dashboard() {
  const theme = useTheme();
  const { user, can } = useAuth();
  const [kpi, setKpi] = useState(null);
  const [recent, setRecent] = useState({ so: [], po: [] });
  const [lowStock, setLowStock] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [summary, setSummary] = useState([]);

  useEffect(() => {
    const range = {
      start_date: `${new Date().getFullYear()}-01-01`,
      end_date: new Date().toISOString().slice(0, 10),
    };
    const count = k => safe(api.get(resources[k].path, { params: { page: 1, per_page: 1 } }))
      .then(b => b?.meta?.total ?? 0);
    const list = (path, params) => safe(api.get(path, { params })).then(b => b?.data || []);

    Promise.all([
      can('products:read') ? count('products') : 0,
      can('customers:read') ? count('customers') : 0,
      can('purchases:read') ? count('purchase-orders') : 0,
      can('sales:read') ? count('sales-orders') : 0,
      can('reports:read') ? safe(api.get('/api/v1/reports/sales', { params: range })) : null,
      can('sales:read') ? list('/api/v1/sales-orders', { per_page: 5 }) : [],
      can('purchases:read') ? list('/api/v1/purchase-orders', { per_page: 5 }) : [],
      can('inventory:read') ? list('/api/v1/inventory', { per_page: 100 }) : [],
    ]).then(([prod, cust, po, so, rep, sos, pos, inv]) => {
      setKpi({ prod, cust, po, so });
      setRecent({ so: sos, po: pos });
      setLowStock(inv.filter(x => Number(x.quantity) <= 5));
      const rd = rep?.data || {};
      setSummary(Object.entries(rd.summary || {}).filter(([, v]) => v === null || typeof v !== 'object'));
      setMonthly(buildMonthly(rd.details));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cards = [
    { key: 'prod', label: 'Total Produk', to: '/r/products', icon: <AppstoreOutlined />, color: 'primary', perm: 'products:read' },
    { key: 'cust', label: 'Total Pelanggan', to: '/r/customers', icon: <TeamOutlined />, color: 'info', perm: 'customers:read' },
    { key: 'po', label: 'Purchase Order', to: '/r/purchase-orders', icon: <FileTextOutlined />, color: 'warning', perm: 'purchases:read' },
    { key: 'so', label: 'Sales Order', to: '/r/sales-orders', icon: <ShoppingCartOutlined />, color: 'success', perm: 'sales:read' },
  ].filter(c => can(c.perm));

  const hasChart = monthly.some(m => m.value > 0);
  const year = new Date().getFullYear();

  const chartOptions = useMemo(() => ({
    chart: {
      type: 'bar',
      toolbar: { show: false },
      fontFamily: theme.typography.fontFamily,
      background: 'transparent',
    },
    plotOptions: {
      bar: {
        columnWidth: '48%',
        borderRadius: 5,
        borderRadiusApplication: 'end',
      },
    },
    dataLabels: { enabled: false },
    colors: [theme.palette.primary.main],
    fill: {
      type: 'gradient',
      gradient: {
        shade: theme.palette.mode === 'dark' ? 'dark' : 'light',
        type: 'vertical',
        opacityFrom: 0.95,
        opacityTo: 0.65,
        stops: [0, 100],
      },
    },
    xaxis: {
      categories: monthly.map(m => m.label),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: theme.palette.text.secondary, fontSize: '12px' } },
    },
    yaxis: {
      labels: {
        style: { colors: theme.palette.text.secondary, fontSize: '11px' },
        formatter: val => (val >= 1_000_000 ? `${(val / 1_000_000).toFixed(1)}jt` : val >= 1_000 ? `${(val / 1_000).toFixed(0)}rb` : val),
      },
    },
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 4,
    },
    tooltip: {
      theme: theme.palette.mode,
      y: { formatter: val => rp(val) },
    },
  }), [monthly, theme]);

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            {formatDate(new Date().toISOString())}
          </Typography>
          <Typography variant="h2" sx={{ mt: 0.25 }}>
            {greet()}, {user?.username}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Ringkasan aktivitas bisnis Anda hari ini.
          </Typography>
        </Box>
        <Chip
          label={user?.role}
          color="primary"
          size="small"
          sx={{
            fontWeight: 600,
            px: 1,
            bgcolor: alpha(theme.palette.primary.main, 0.12),
            color: theme.palette.primary.main,
          }}
        />
      </Stack>

      {cards.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: `repeat(${Math.min(4, cards.length)}, 1fr)` },
            gap: 2,
          }}
        >
          {cards.map(c => (
            <Box key={c.key} component={Link} to={c.to} sx={{ textDecoration: 'none', color: 'inherit' }}>
              <AnalyticEcommerce
                title={c.label}
                count={kpi ? kpi[c.key].toLocaleString('id-ID') : '0'}
                loading={!kpi}
                icon={c.icon}
                color={c.color}
                extra="Klik untuk membuka modul"
                sx={{
                  '&:hover': {
                    borderColor: 'primary.light',
                    boxShadow: theme.customShadows.z1,
                    transform: 'translateY(-1px)',
                  },
                }}
              />
            </Box>
          ))}
        </Box>
      )}

      {summary.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(auto-fit, minmax(220px, 1fr))' },
            gap: 2,
          }}
        >
          {summary.map(([k, v]) => (
            <AnalyticEcommerce
              key={k}
              title={label(k)}
              count={isMoney(k) && typeof v === 'number' ? rp(v) : String(v ?? '-')}
            />
          ))}
        </Box>
      )}

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: can('inventory:read') ? '2fr 1fr' : '1fr' },
          gap: 2,
        }}
      >
        <MainCard
          title={`Penjualan ${year}`}
          secondary={
            can('reports:read') ? (
              <Typography
                component={Link}
                to="/reports/sales"
                variant="caption"
                color="primary.main"
                sx={{ textDecoration: 'none', fontWeight: 600 }}
              >
                Detail laporan <RightOutlined style={{ fontSize: 10 }} />
              </Typography>
            ) : null
          }
        >
          {!hasChart ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                Belum ada data penjualan tahun ini.
              </Typography>
            </Box>
          ) : (
            <ReactApexChart
              options={chartOptions}
              series={[{ name: 'Penjualan', data: monthly.map(m => m.value) }]}
              type="bar"
              height={290}
            />
          )}
        </MainCard>

        {can('inventory:read') && (
          <MainCard
            title={
              <Stack direction="row" spacing={1} alignItems="center">
                <WarningOutlined style={{ color: theme.palette.warning.main }} />
                <Typography variant="h5">Stok menipis</Typography>
              </Stack>
            }
            secondary={
              <Typography
                component={Link}
                to="/r/inventory"
                variant="caption"
                color="primary.main"
                sx={{ textDecoration: 'none', fontWeight: 600 }}
              >
                Lihat
              </Typography>
            }
            contentSX={{ p: lowStock.length ? 0 : 2.5 }}
          >
            {!kpi ? (
              <Box sx={{ p: 2.5 }}><SkeletonLines /></Box>
            ) : lowStock.length === 0 ? (
              <Typography variant="body1" color="text.secondary">
                Semua stok di atas 5 unit.
              </Typography>
            ) : (
              <List disablePadding>
                {lowStock.slice(0, 6).map((x, i) => (
                  <ListItemButton
                    key={i}
                    component={Link}
                    to="/r/inventory"
                    divider={i < Math.min(lowStock.length, 6) - 1}
                    sx={{ px: 2.25, py: 1.25 }}
                  >
                    <ListItemText
                      primary={x.product_name || x.name || `Produk #${x.product_id}`}
                      primaryTypographyProps={{ variant: 'subtitle1', noWrap: true }}
                    />
                    <Chip
                      size="small"
                      label={x.quantity}
                      color="error"
                      sx={{
                        fontWeight: 700,
                        bgcolor: alpha(theme.palette.error.main, 0.12),
                        color: theme.palette.error.main,
                      }}
                    />
                  </ListItemButton>
                ))}
              </List>
            )}
          </MainCard>
        )}
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          gap: 2,
        }}
      >
        {can('sales:read') && (
          <RecentCard
            title="Sales Order terbaru"
            to="/r/sales-orders"
            rows={recent.so}
            numKey="so_number"
            nameKey="customer_name"
            loaded={!!kpi}
          />
        )}
        {can('purchases:read') && (
          <RecentCard
            title="Purchase Order terbaru"
            to="/r/purchase-orders"
            rows={recent.po}
            numKey="po_number"
            nameKey="supplier_name"
            loaded={!!kpi}
          />
        )}
      </Box>
    </Stack>
  );
}

function RecentCard({ title, to, rows, numKey, nameKey, loaded }) {
  const theme = useTheme();

  return (
    <MainCard
      title={title}
      secondary={
        <Typography
          component={Link}
          to={to}
          variant="caption"
          color="primary.main"
          sx={{ textDecoration: 'none', fontWeight: 600 }}
        >
          Lihat semua
        </Typography>
      }
      contentSX={{ p: loaded && rows.length ? 0 : 2.5 }}
    >
      {!loaded ? (
        <SkeletonLines />
      ) : rows.length === 0 ? (
        <Typography variant="body1" color="text.secondary">
          Belum ada data.
        </Typography>
      ) : (
        <List disablePadding>
          {rows.map((r, i) => {
            const cKey = STATUS_COLOR[r.status] || 'default';
            const cMain = cKey === 'default' ? theme.palette.text.secondary : theme.palette[cKey].main;
            return (
              <ListItemButton
                key={r.id}
                component={Link}
                to={`${to}/${r.id}`}
                divider={i < rows.length - 1}
                sx={{ px: 2.25, py: 1.25 }}
              >
                <ListItemText
                  primary={r[numKey]}
                  secondary={r[nameKey] || '-'}
                  primaryTypographyProps={{ variant: 'subtitle1' }}
                  secondaryTypographyProps={{ variant: 'caption' }}
                />
                <Chip
                  size="small"
                  label={r.status}
                  sx={{
                    fontWeight: 600,
                    textTransform: 'capitalize',
                    bgcolor: alpha(cMain, 0.12),
                    color: cMain,
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      )}
    </MainCard>
  );
}
