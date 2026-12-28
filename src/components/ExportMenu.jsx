import { useState } from 'react';
import { Button, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { DownloadOutlined, FileExcelOutlined, FileTextOutlined } from '@ant-design/icons';
import { useToast } from '../context/FeedbackContext';
import { errMsg } from '../api/client';

export default function ExportMenu({ onExport, disabled }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const open = Boolean(anchorEl);

  const run = async format => {
    setAnchorEl(null);
    setBusy(true);
    try {
      await onExport(format);
      toast.success(`File ${format.toUpperCase()} berhasil diunduh`);
    } catch (e) {
      toast.error(e.message || errMsg(e), { title: 'Ekspor gagal' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        variant="outlined"
        color="secondary"
        size="small"
        startIcon={<DownloadOutlined />}
        disabled={disabled || busy}
        onClick={e => setAnchorEl(e.currentTarget)}
      >
        {busy ? 'Mengekspor...' : 'Ekspor'}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => run('csv')}>
          <ListItemIcon><FileTextOutlined /></ListItemIcon>
          <ListItemText>CSV</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => run('xlsx')}>
          <ListItemIcon><FileExcelOutlined /></ListItemIcon>
          <ListItemText>Excel (.xlsx)</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
