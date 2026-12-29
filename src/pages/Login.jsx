import { useState } from 'react';
import { Link as RouterLink, Navigate } from 'react-router-dom';
import {
  Alert, Box, Button, CircularProgress, IconButton, InputAdornment,
  Stack, TextField, Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ArrowLeftOutlined, EyeInvisibleOutlined, EyeOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/client';
import Logo from '../components/Logo';
import MainCard from '../components/MainCard';

export default function Login() {
  const theme = useTheme();
  const { token, login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (token) return <Navigate to="/" replace />;

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await login(username, password);
    } catch (ex) {
      setErr(errMsg(ex));
      setBusy(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        bgcolor: 'background.default',
        px: 2,
        py: 3,
      }}
    >
      {/* Mantis-style subtle decorative background glow */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            `radial-gradient(600px circle at 12% 85%, ${alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.12)}, transparent 60%),` +
            `radial-gradient(500px circle at 88% 18%, ${alpha(theme.palette.info.main, theme.palette.mode === 'dark' ? 0.12 : 0.08)}, transparent 58%)`,
        }}
      />

      <Box sx={{ position: 'relative', zIndex: 1, px: { xs: 0.5, sm: 2 } }}>
        <Logo />
      </Box>

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          py: 4,
        }}
      >
        <MainCard
          contentSX={{ p: { xs: 3, sm: 4 } }}
          sx={{
            width: '100%',
            maxWidth: 440,
            boxShadow: theme.customShadows.z2,
          }}
        >
          <Button
            component={RouterLink}
            to="/"
            variant="text"
            startIcon={<ArrowLeftOutlined />}
            sx={{ mb: 1.5, px: 0, minWidth: 0 }}
          >
            Kembali ke landing page
          </Button>
          <form onSubmit={submit}>
            <Stack spacing={2.5}>
              <Box>
                <Typography variant="h2" sx={{ fontWeight: 600 }}>
                  Masuk
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                  Masuk dengan akun Small ERP Anda untuk melanjutkan.
                </Typography>
              </Box>

              <TextField
                fullWidth
                label="Username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoComplete="username"
                autoFocus
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
                      <UserOutlined />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
                      <LockOutlined />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setShowPw(s => !s)}
                        aria-label={showPw ? 'Sembunyikan password' : 'Tampilkan password'}
                        edge="end"
                      >
                        {showPw ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {err && <Alert severity="error">{err}</Alert>}

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={busy}
                startIcon={busy ? <CircularProgress size={16} color="inherit" /> : null}
                sx={{ py: 1.2, fontSize: '0.95rem' }}
              >
                {busy ? 'Masuk...' : 'Masuk'}
              </Button>
            </Stack>
          </form>
        </MainCard>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ position: 'relative', zIndex: 1, textAlign: 'center' }}
      >
        Small ERP • Mantis Free React Admin Style
      </Typography>
    </Box>
  );
}
