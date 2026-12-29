import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactApexChart from 'react-apexcharts';
import {
  Box, Button, Chip, List, ListItemButton, ListItemText, Stack, TextField, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  AppstoreOutlined, CalendarOutlined, FileTextOutlined, ReloadOutlined,
  RightOutlined, ShoppingCartOutlined, TeamOutlined, WarningOutlined,
} from '@ant-design/icons';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { resources } from '../config/resources';
import { formatDate } from '../utils/date';
import { buildSalesChartSeries, getDefaultDashboardPeriod } from '../utils/report';
import { label } from '../components/DataView';
import { SkeletonLines } from '../components/Loading';
import MainCard from '../components/MainCard';
import AnalyticEcommerce from '../components/AnalyticEcommerce';

const rp = n => `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
const isMoney = k => /amount|total|price|sales|revenue|profit|balance|cost|value|debit|credit/i.test(k) && !/orders|count|items|qty|quantity/i.test(k);
const safe = p => p.then(r => r.data).catch(() => null);
const SUMMARY_ORDER = ['total_sales', 'sales_returns', 'net_sales', 'total_orders'];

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

export default function Dashboard() {
  const theme = useTheme();
  const { user, can } = useAuth();
  const canReadReports = can('reports:read');
  const [period, setPeriod] = useState(() => getDefaultDashboardPeriod());
  const [kpi, setKpi] = useState(null);
  const [recent, setRecent] = useState({ so: [], po: [] });
  const [lowStock, setLowStock] = useState([]);
  const [chartSeries, setChartSeries] = useState(() => buildSalesChartSeries([], period.startDate, period.endDate));
  const [summary, setSummary] = useState([]);
  const [salesLoading, setSalesLoading] = useState(false);

  useEffect(() => {
    const count = k => safe(api.get(resources[k].path, { params: { page: 1, per_page: 1 } }))
      .then(b => b?.meta?.total ?? 0);
    const list = (path, params) => safe(api.get(path, { params })).then(b => b?.data || []);

    Promise.all([
      can('products:read') ? count('products') : 0,
      can('customers:read') ? count('customers') : 0,
      can('purchases:read') ? count('purchase-orders') : 0,
      can('sales:read') ? count('sales-orders') : 0,
      can('sales:read') ? list('/api/v1/sales-orders', { per_page: 5 }) : [],
      can('purchases:read') ? list('/api/v1/purchase-orders', { per_page: 5 }) : [],
      can('inventory:read') ? list('/api/v1/inventory', { per_page: 100 }) : [],
    ]).then(([prod, cust, po, so, sos, pos, inv]) => {
      setKpi({ prod, cust, po, so });
      setRecent({ so: sos, po: pos });
      setLowStock(inv.filter(x => Number(x.quantity) <= 5));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!canReadReports) return;
    if (!period.startDate || !period.endDate || period.startDate > period.endDate) return;

    let active = true;
    setSalesLoading(true);
    safe(api.get('/api/v1/reports/sales', {
      params: { start_date: period.startDate, end_date: period.endDate },
    })).then((rep) => {
      if (!active) return;
      const rd = rep?.data || {};
      const entries = Object.entries(rd.summary || {})
        .filter(([k, v]) => !['period_start', 'period_end'].includes(k) && (v === null || typeof v !== 'object'))
        .sort(([a], [b]) => {
          const ia = SUMMARY_ORDER.indexOf(a);
          const ib = SUMMARY_ORDER.indexOf(b);
          if (ia === -1 && ib === -1) return 0;
          if (ia === -1) return 1;
          if (ib === -1) return -1;
          return ia - ib;
        });
      setSummary(entries);
      setChartSeries(buildSalesChartSeries(rd.details, period.startDate, period.endDate));
    }).finally(() => {
      if (active) setSalesLoading(false);
    });

    return () => { active = false; };
  }, [canReadReports, period.startDate, period.endDate]);

  const cards = [
    { key: 'prod', label: 'Total Produk', to: '/r/products', icon: <AppstoreOutlined />, color: 'primary', perm: 'products:read' },
    { key: 'cust', label: 'Total Pelanggan', to: '/r/customers', icon: <TeamOutlined />, color: 'info', perm: 'customers:read' },
    { key: 'po', label: 'Purchase Order', to: '/r/purchase-orders', icon: <FileTextOutlined />, color: 'warning', perm: 'purchases:read' },
    { key: 'so', label: 'Sales Order', to: '/r/sales-orders', icon: <ShoppingCartOutlined />, color: 'success', perm: 'sales:read' },
  ].filter(c => can(c.perm));

  const chartPoints = chartSeries.points;
  const hasChart = chartPoints.some(m => m.value > 0);
  const invalidPeriod = Boolean(period.startDate && period.endDate && period.startDate > period.endDate);

  const chartOptions = useMemo(() => ({
    chart: {
      type: 'bar',
      toolbar: { show: false },
      fontFamily: theme.typography.fontFamily,
      background: 'transparent',
    },
    plotOptions: {
      bar: {
        columnWidth: chartSeries.mode === 'daily' && chartPoints.length > 18 ? '62%' : '48%',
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
      categories: chartPoints.map(m => m.label),
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        rotate: chartSeries.mode === 'daily' && chartPoints.length > 15 ? -35 : 0,
        style: { colors: theme.palette.text.secondary, fontSize: '12px' },
      },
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
  }), [chartPoints, chartSeries.mode, theme]);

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

      {canReadReports && (
        <MainCard contentSX={{ p: 2 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', md: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <CalendarOutlined style={{ color: theme.palette.primary.main }} />
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  Periode Laporan Penjualan
                </Typography>
                <Typography variant="caption" color={invalidPeriod ? 'error.main' : 'text.secondary'}>
                  {invalidPeriod
                    ? 'Tanggal mulai tidak boleh lebih besar dari tanggal akhir.'
                    : `${formatDate(period.startDate)} – ${formatDate(period.endDate)}`}
                </Typography>
              </Box>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <TextField
                label="Tanggal mulai"
                type="date"
                size="small"
                value={period.startDate}
                onChange={(e) => setPeriod(prev => ({ ...prev, startDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="Tanggal akhir"
                type="date"
                size="small"
                value={period.endDate}
                onChange={(e) => setPeriod(prev => ({ ...prev, endDate: e.target.value }))}
                InputLabelProps={{ shrink: true }}
              />
              <Button
                variant="outlined"
                size="small"
                startIcon={<ReloadOutlined />}
                onClick={() => setPeriod(getDefaultDashboardPeriod())}
                sx={{ whiteSpace: 'nowrap' }}
              >
                Bulan ini
              </Button>
            </Stack>
          </Stack>
        </MainCard>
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
              loading={salesLoading}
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
          title={`Penjualan (${formatDate(period.startDate)} – ${formatDate(period.endDate)})`}
          secondary={
            canReadReports ? (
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
          {salesLoading ? (
            <SkeletonLines rows={5} />
          ) : !hasChart ? (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                Belum ada data penjualan pada periode ini.
              </Typography>
            </Box>
          ) : (
            <ReactApexChart
              options={chartOptions}
              series={[{ name: 'Penjualan', data: chartPoints.map(m => m.value) }]}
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
                      primary={x.product_name || x.name || 'Produk'}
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
