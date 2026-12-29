import { Box, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { formatDate } from '../utils/date';
import { filterVisibleKeys, isHiddenField } from '../utils/display';

const isObj = v => v !== null && typeof v === 'object';

export const label = k => k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

export const fmt = v => {
  if (v === null || v === undefined || v === '') return '-';
  if (typeof v === 'boolean') return v ? 'Ya' : 'Tidak';
  if (typeof v === 'number') return v.toLocaleString('id-ID');
  if (typeof v === 'string') {
    const d = formatDate(v);
    if (d) return d;
  }
  if (isObj(v)) return JSON.stringify(v);
  return String(v);
};

export function DataTable({ rows }) {
  if (!rows.length) {
    return (
      <Typography variant="body1" color="text.secondary">
        Tidak ada data.
      </Typography>
    );
  }
  const keys = filterVisibleKeys(
    [...new Set(rows.flatMap(r => Object.keys(r)))].filter(k => !rows.some(r => isObj(r[k])))
  );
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
                <TableCell key={k}>{fmt(r[k])}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default function DataView({ data }) {
  if (Array.isArray(data)) {
    return data.every(isObj) ? (
      <DataTable rows={data} />
    ) : (
      <Typography variant="body1">{data.map(fmt).join(', ')}</Typography>
    );
  }
  if (isObj(data)) {
    return (
      <Stack spacing={2}>
        {Object.entries(data).filter(([k]) => !isHiddenField(k)).map(([k, v]) =>
          isObj(v) ? (
            <Box key={k}>
              <Typography variant="h5" sx={{ mb: 1.25 }}>
                {label(k)}
              </Typography>
              <DataView data={v} />
            </Box>
          ) : (
            <Stack
              key={k}
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ py: 0.75, borderBottom: '1px dashed', borderColor: 'divider' }}
            >
              <Typography variant="body1" color="text.secondary">{label(k)}</Typography>
              <Typography variant="subtitle1">{fmt(v)}</Typography>
            </Stack>
          )
        )}
      </Stack>
    );
  }
  return <Typography variant="body1">{fmt(data)}</Typography>;
}
