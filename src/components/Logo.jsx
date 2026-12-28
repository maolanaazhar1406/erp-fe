import { Box, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

// Mantis-inspired geometric brand mark
export default function Logo({ collapsed = false }) {
  const theme = useTheme();
  const primary = theme.palette.primary.main;
  const light = theme.palette.primary.light;

  return (
    <Stack direction="row" alignItems="center" spacing={1.25} sx={{ userSelect: 'none' }}>
      <Box sx={{ width: 32, height: 32, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
        <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="32" height="32" rx="8" fill={primary} fillOpacity="0.12" />
          <path d="M16 5L26 11V21L16 27L6 21V11L16 5Z" stroke={primary} strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 5V16M16 16L26 11M16 16L6 11M16 16V27" stroke={light} strokeWidth="1.6" strokeLinejoin="round" opacity="0.85" />
          <circle cx="16" cy="16" r="2.6" fill={primary} />
        </svg>
      </Box>
      {!collapsed && (
        <Stack spacing={0} sx={{ lineHeight: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: 'text.primary', letterSpacing: '-0.02em' }}>
            Small ERP
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', lineHeight: 1.2 }}>
            Mantis Edition
          </Typography>
        </Stack>
      )}
    </Stack>
  );
}
