import { Box, Chip, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TableRow, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CalendarOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { label } from './DataView';
import { isHiddenField } from '../utils/display';
import MainCard from './MainCard';

const HERO_TITLE_KEYS = ['refund_number', 'pr_number', 'sr_number', 'gr_number', 'po_number', 'so_number', 'entry_number', 'payment_number', 'code', 'name', 'username', 'title'];
const MONEY = /(price|amount|total|cost|debit|credit|balance|value)/i;
const SKIP = new Set(['id', 'status', 'created_at', 'updated_at']);
const HIDE_COL = /^created_|^updated_/;
const ISO_DT = /^\d{4}-\d{2}-\d{2}T/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const STATUS_COLORS = {
  draft: '#8c8c8c',
  pending: '#faad14',
  confirmed: '#1677ff',
  approved: '#52c41a',
  received: '#52c41a',
  delivered: '#52c41a',
  paid: '#52c41a',
  rejected: '#ff4d4f',
  cancelled: '#ff4d4f',
};

const PALETTE = ['#1677ff', '#722ed1', '#13c2c2', '#52c41a', '#ff4d4f', '#faad14', '#eb2f96', '#2f54eb'];
export const colorFor = key => PALETTE[[...key].reduce((s, c) => s + c.charCodeAt(0), 0) % PALETTE.length];

const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const isRowArr = v => Array.isArray(v) && v.length > 0 && v.every(isObj);
const money = v => `Rp ${Number(v).toLocaleString('id-ID')}`;

function fmtValue(k, v) {
  if (v === null || v === undefined || v === '') return '-';
  if (typeof v === 'boolean') return v ? 'Ya' : 'Tidak';
  if (typeof v === 'number') return MONEY.test(k) ? money(v) : v.toLocaleString('id-ID');
  if (typeof v === 'string' && ISO_DT.test(v)) {
    return new Date(v).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
  }
  if (typeof v === 'string' && DATE.test(v)) {
    return new Date(v + 'T00:00:00').toLocaleDateString('id-ID', { dateStyle: 'long' });
  }
  return String(v);
}

function BoolChip({ on }) {
  return (
    <Chip
      size="small"
      label={on ? 'Ya' : 'Tidak'}
      color={on ? 'success' : 'default'}
      variant="filled"
      sx={{
        fontWeight: 600,
        bgcolor: on ? alpha('#52c41a', 0.14) : undefined,
        color: on ? '#389e0d' : undefined,
      }}
    />
  );
}

function Tiles({ items }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 1.5,
      }}
    >
      {items.map(([k, v]) => (
        <Paper
          key={k}
          variant="outlined"
          sx={{
            p: 1.5,
            borderRadius: 1.5,
            bgcolor: 'background.default',
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {label(k)}
          </Typography>
          {typeof v === 'boolean' ? (
            <Box><BoolChip on={v} /></Box>
          ) : (
            <Typography variant="subtitle1" sx={{ wordBreak: 'break-word' }}>
              {fmtValue(k, v)}
            </Typography>
          )}
        </Paper>
      ))}
    </Box>
  );
}

function ItemTable({ rows }) {
  const keys = Object.keys(rows[0]).filter(k => {
    const v = rows[0][k];
    return !isObj(v) && !Array.isArray(v) && !isHiddenField(k) && !HIDE_COL.test(k);
  });
  const totalKey = keys.find(k => /^total/i.test(k));
  const total = totalKey ? rows.reduce((s, r) => s + Number(r[totalKey] || 0), 0) : null;

  return (
    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1.5 }}>
      <Table>
        <TableHead>
          <TableRow>
            {keys.map(k => (
              <TableCell key={k}>{label(k)}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={i} hover>
              {keys.map(k => (
                <TableCell key={k}>{fmtValue(k, r[k])}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
        {total !== null && (
          <TableFooter>
            <TableRow>
              {keys.map((k, i) => (
                <TableCell key={k} sx={{ fontWeight: 700, color: 'text.primary', fontSize: '0.875rem' }}>
                  {i === 0 ? 'Total' : k === totalKey ? money(total) : ''}
                </TableCell>
              ))}
            </TableRow>
          </TableFooter>
        )}
      </Table>
    </TableContainer>
  );
}

export default function DetailView({ data, color = '#1677ff' }) {
  const titleKey = HERO_TITLE_KEYS.find(k => data[k]);
  const title = titleKey ? data[titleKey] : 'Detail';
  const entries = Object.entries(data);

  const scalars = entries.filter(([k, v]) => !isObj(v) && !Array.isArray(v) && !SKIP.has(k) && !isHiddenField(k) && k !== titleKey);
  const metrics = scalars.filter(([k, v]) => typeof v === 'number' && MONEY.test(k)).slice(0, 3);
  const metricKeys = new Set(metrics.map(([k]) => k));
  const info = scalars.filter(([k]) => !metricKeys.has(k));
  const nested = entries.filter(([, v]) => isObj(v));
  const lists = entries.filter(([, v]) => isRowArr(v));
  const statusColor = STATUS_COLORS[data.status] || '#8c8c8c';

  return (
    <Stack spacing={2.25}>
      <MainCard
        contentSX={{ p: 2.75 }}
        sx={{
          borderTop: `3px solid ${color}`,
          background: theme =>
            `linear-gradient(135deg, ${alpha(color, theme.palette.mode === 'dark' ? 0.16 : 0.08)} 0%, ${theme.palette.background.paper} 65%)`,
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
        >
          <Box>
            <Typography variant="h2" sx={{ mb: data.status ? 1 : 0 }}>
              {title}
            </Typography>
            {data.status && (
              <Chip
                size="small"
                label={data.status}
                sx={{
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  color: statusColor,
                  bgcolor: alpha(statusColor, 0.14),
                  border: `1px solid ${alpha(statusColor, 0.35)}`,
                }}
              />
            )}
          </Box>
          {metrics.length > 0 && (
            <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
              {metrics.map(([k, v]) => (
                <Box key={k} sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {label(k)}
                  </Typography>
                  <Typography variant="h3" sx={{ color }}>
                    {fmtValue(k, v)}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Stack>
      </MainCard>

      {info.length > 0 && (
        <MainCard title="Informasi">
          <Tiles items={info} />
        </MainCard>
      )}

      {nested.map(([k, v]) => {
        const items = Object.entries(v).filter(([fk, x]) => !isObj(x) && !Array.isArray(x) && !isHiddenField(fk));
        if (!items.length) return null;
        return (
          <MainCard key={k} title={label(k)}>
            <Tiles items={items} />
          </MainCard>
        );
      })}

      {lists.map(([k, v]) => (
        <MainCard
          key={k}
          title={
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h5">{label(k)}</Typography>
              <Chip size="small" label={v.length} />
            </Stack>
          }
        >
          <ItemTable rows={v} />
        </MainCard>
      ))}

      {(data.created_at || data.updated_at) && (
        <Stack direction="row" spacing={2.5} flexWrap="wrap" sx={{ px: 0.5 }}>
          {data.created_at && (
            <Stack direction="row" spacing={0.75} alignItems="center">
              <ClockCircleOutlined style={{ fontSize: 13, opacity: 0.65 }} />
              <Typography variant="caption" color="text.secondary">
                Dibuat {fmtValue('created_at', data.created_at)}
              </Typography>
            </Stack>
          )}
          {data.updated_at && (
            <Stack direction="row" spacing={0.75} alignItems="center">
              <CalendarOutlined style={{ fontSize: 13, opacity: 0.65 }} />
              <Typography variant="caption" color="text.secondary">
                Diubah {fmtValue('updated_at', data.updated_at)}
              </Typography>
            </Stack>
          )}
        </Stack>
      )}
    </Stack>
  );
}
