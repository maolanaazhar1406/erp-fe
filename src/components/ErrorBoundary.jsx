import { Component } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import MainCard from './MainCard';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <MainCard contentSX={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h4" color="error.main">
            Halaman ini gagal ditampilkan
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Terjadi error saat merender halaman. Detailnya ada di bawah.
          </Typography>
          <Box
            component="pre"
            sx={{
              m: 0,
              p: 2,
              borderRadius: 1.5,
              bgcolor: 'action.hover',
              overflowX: 'auto',
              fontSize: '0.75rem',
            }}
          >
            {String(this.state.error?.stack || this.state.error)}
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" color="secondary" onClick={() => this.setState({ error: null })}>
              Coba lagi
            </Button>
            <Button variant="contained" onClick={() => window.location.reload()}>
              Muat ulang
            </Button>
          </Stack>
        </Stack>
      </MainCard>
    );
  }
}
