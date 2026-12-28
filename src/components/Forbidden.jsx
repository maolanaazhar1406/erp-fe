import { Link } from 'react-router-dom';
import { Button, Stack, Typography } from '@mui/material';
import { StopOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import MainCard from './MainCard';

export default function Forbidden() {
  return (
    <MainCard contentSX={{ py: 7, px: 3 }}>
      <Stack alignItems="center" spacing={1.5} textAlign="center">
        <StopOutlined style={{ fontSize: 44, color: '#ff4d4f' }} />
        <Typography variant="h3">Akses ditolak</Typography>
        <Typography variant="body1" color="text.secondary">
          Akun Anda tidak punya izin untuk membuka halaman ini.
        </Typography>
        <Button component={Link} to="/" variant="outlined" startIcon={<ArrowLeftOutlined />} sx={{ mt: 1 }}>
          Kembali ke dashboard
        </Button>
      </Stack>
    </MainCard>
  );
}
