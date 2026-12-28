import { Box, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import MainCard from './MainCard';

// Mantis AnalyticEcommerce KPI card
export default function AnalyticEcommerce({
  color = 'primary',
  title,
  count,
  icon,
  extra,
  badge,
  loading = false,
  sx = {},
  ...others
}) {
  const theme = useTheme();
  const paletteColor = theme.palette[color] || theme.palette.primary;

  return (
    <MainCard
      contentSX={{ p: 2.25 }}
      sx={{
        height: '100%',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease',
        ...sx,
      }}
      {...others}
    >
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
        <Stack spacing={0.5} sx={{ minWidth: 0 }}>
          <Typography variant="h6" color="text.secondary" noWrap>
            {title}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1}>
            {loading ? (
              <Skeleton variant="rounded" width={72} height={28} />
            ) : (
              <Typography variant="h3" color="text.primary" sx={{ fontWeight: 600 }}>
                {count}
              </Typography>
            )}
            {badge && (
              <Chip
                variant="filled"
                color={color}
                label={badge}
                size="small"
                sx={{
                  bgcolor: alpha(paletteColor.main, 0.12),
                  color: paletteColor.main,
                  fontWeight: 600,
                }}
              />
            )}
          </Stack>
        </Stack>
        {icon && (
          <Box
            sx={{
              width: 42,
              height: 42,
              flexShrink: 0,
              borderRadius: 1.5,
              display: 'grid',
              placeItems: 'center',
              fontSize: 20,
              color: paletteColor.main,
              bgcolor: alpha(paletteColor.main, theme.palette.mode === 'dark' ? 0.18 : 0.1),
            }}
          >
            {icon}
          </Box>
        )}
      </Stack>
      {extra && (
        <Box sx={{ pt: 1.5 }}>
          <Typography variant="caption" color="text.secondary">
            {extra}
          </Typography>
        </Box>
      )}
    </MainCard>
  );
}
