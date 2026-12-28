import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  Alert, AlertTitle, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle,
  Snackbar, Stack, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';

const ToastCtx = createContext(null);
const ConfirmCtx = createContext(null);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const resolveRef = useRef(null);

  const dismiss = useCallback(id => {
    setToasts(list => list.filter(x => x.id !== id));
  }, []);

  const push = useCallback((type, message, opts = {}) => {
    const id = Date.now() + Math.random();
    const ttl = opts.duration ?? (type === 'error' ? 5200 : 3400);
    setToasts(list => [...list.slice(-3), { id, type, message, title: opts.title, ttl }]);
  }, []);

  const toast = useMemo(() => ({
    success: (m, o) => push('success', m, o),
    error: (m, o) => push('error', m, o),
    info: (m, o) => push('info', m, o),
    warning: (m, o) => push('warning', m, o),
  }), [push]);

  const confirm = useCallback(opts => new Promise(resolve => {
    resolveRef.current = resolve;
    setDialog(opts);
  }), []);

  const answer = useCallback(ok => {
    resolveRef.current?.(ok);
    resolveRef.current = null;
    setDialog(null);
  }, []);

  return (
    <ToastCtx.Provider value={toast}>
      <ConfirmCtx.Provider value={confirm}>
        {children}

        <Box
          aria-live="polite"
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 2000,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            maxWidth: 380,
          }}
        >
          {toasts.map(t => (
            <Snackbar
              key={t.id}
              open
              autoHideDuration={t.ttl}
              onClose={(_, reason) => { if (reason !== 'clickaway') dismiss(t.id); }}
              sx={{ position: 'static', transform: 'none' }}
            >
              <Alert
                severity={t.type}
                variant="filled"
                onClose={() => dismiss(t.id)}
                sx={{ width: '100%', boxShadow: 3, alignItems: 'flex-start' }}
              >
                {t.title && <AlertTitle sx={{ mb: 0.25, fontWeight: 600 }}>{t.title}</AlertTitle>}
                {t.message}
              </Alert>
            </Snackbar>
          ))}
        </Box>

        {dialog && <ConfirmDialog d={dialog} onAnswer={answer} />}
      </ConfirmCtx.Provider>
    </ToastCtx.Provider>
  );
}

function ConfirmDialog({ d, onAnswer }) {
  const theme = useTheme();
  const c = d.danger ? theme.palette.error : theme.palette.primary;

  return (
    <Dialog
      open
      onClose={() => onAnswer(false)}
      maxWidth="xs"
      fullWidth
      aria-labelledby="confirm-dialog-title"
    >
      <DialogTitle id="confirm-dialog-title" sx={{ pb: 1 }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              fontSize: 18,
              color: c.main,
              bgcolor: alpha(c.main, 0.12),
              flexShrink: 0,
            }}
          >
            {d.danger ? <DeleteOutlined /> : <InfoCircleOutlined />}
          </Box>
          <Typography variant="h4">{d.title || 'Yakin?'}</Typography>
        </Stack>
      </DialogTitle>
      {d.message && (
        <DialogContent sx={{ pt: 1 }}>
          <Typography variant="body1" color="text.secondary">
            {d.message}
          </Typography>
        </DialogContent>
      )}
      <DialogActions>
        <Button variant="outlined" color="secondary" onClick={() => onAnswer(false)}>
          {d.cancelText || 'Batal'}
        </Button>
        <Button
          autoFocus
          variant="contained"
          color={d.danger ? 'error' : 'primary'}
          onClick={() => onAnswer(true)}
        >
          {d.confirmText || 'Ya'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export const useToast = () => useContext(ToastCtx);
export const useConfirm = () => useContext(ConfirmCtx);
