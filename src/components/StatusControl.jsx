import { useState } from 'react';
import { CircularProgress, MenuItem, Select, Stack } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { api, notifyError } from '../api/client';
import { useConfirm, useToast } from '../context/FeedbackContext';

const STATUS_STYLE = {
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

const TERMINAL_STATUSES = new Set(['approved', 'rejected', 'received', 'delivered', 'cancelled']);

export default function StatusControl({ basePath, id, current, options, title, compact = false, onChanged }) {
  const [saving, setSaving] = useState(false);
  const confirm = useConfirm();
  const toast = useToast();
  const list = options.includes(current) ? options : [current, ...options];
  const color = STATUS_STYLE[current] || '#8c8c8c';

  const change = async next => {
    if (next === current) return;
    const ok = await confirm({
      title: 'Ubah status?',
      message: `${title || 'Dokumen'}: "${current}" → "${next}".`,
      confirmText: 'Ubah status',
    });
    if (!ok) return;

    setSaving(true);
    try {
      await api.patch(`${basePath}/${id}/status`, { status: next });
      toast.success(`Status diubah menjadi ${next}`);
      onChanged?.(next);
    } catch (e) {
      notifyError(toast, e, 'Gagal mengubah status');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack direction="row" alignItems="center" spacing={0.75} sx={{ display: 'inline-flex' }}>
      <Select
        size="small"
        value={current ?? ''}
        disabled={saving || TERMINAL_STATUSES.has(current)}
        onChange={e => change(e.target.value)}
        sx={{
          minWidth: compact ? 112 : 132,
          fontSize: compact ? '0.75rem' : '0.8125rem',
          fontWeight: 600,
          textTransform: 'capitalize',
          color,
          bgcolor: alpha(color, 0.1),
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(color, 0.35),
          },
          '& .MuiSelect-select': {
            py: compact ? '4px' : '6px',
            px: '10px',
          },
        }}
      >
        {list.map(s => (
          <MenuItem key={s} value={s} disabled={!options.includes(s)} sx={{ textTransform: 'capitalize' }}>
            {s}
          </MenuItem>
        ))}
      </Select>
      {saving && <CircularProgress size={14} />}
    </Stack>
  );
}
