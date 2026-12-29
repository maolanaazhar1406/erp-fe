import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  LinearProgress, Stack, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ClockCircleOutlined, LogoutOutlined } from '@ant-design/icons';
import { formatCountdown } from '../utils/session';

export default function SessionWarningDialog({ open, remainingMs, warningLeadMs, onStay, onLogout }) {
  const theme = useTheme();
  const progress = warningLeadMs > 0
    ? Math.max(0, Math.min(100, (remainingMs / warningLeadMs) * 100))
    : 0;

  return (
    <Dialog
      open={open}
      maxWidth="xs"
      fullWidth
      aria-labelledby="session-warning-title"
      disableEscapeKeyDown
    >
      <DialogTitle id="session-warning-title" sx={{ pb: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              fontSize: 18,
              color: theme.palette.warning.dark,
              bgcolor: alpha(theme.palette.warning.main, 0.16),
              flexShrink: 0,
            }}
          >
            <ClockCircleOutlined />
          </Box>
          <Typography variant="h4">Sesi akan segera berakhir</Typography>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        <Stack spacing={1.75}>
          <Typography variant="body1" color="text.secondary">
            Tidak ada aktivitas terdeteksi. Anda akan keluar otomatis dalam:
          </Typography>
          <Typography
            variant="h1"
            color="warning.dark"
            sx={{ textAlign: 'center', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.04em' }}
          >
            {formatCountdown(remainingMs)}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={progress}
            color="warning"
            sx={{ height: 6, borderRadius: 99 }}
          />
          <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
            Klik "Tetap masuk" untuk memperpanjang sesi Anda.
          </Typography>
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<LogoutOutlined />}
          onClick={onLogout}
        >
          Keluar sekarang
        </Button>
        <Button
          autoFocus
          variant="contained"
          onClick={onStay}
        >
          Tetap masuk
        </Button>
      </DialogActions>
    </Dialog>
  );
}
