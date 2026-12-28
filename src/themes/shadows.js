import { alpha } from '@mui/material/styles';

// Mantis custom elevation shadows
export default function CustomShadows(theme) {
  const isDark = theme.palette.mode === 'dark';
  const base = isDark ? '#000000' : theme.palette.grey[900];

  return {
    button: isDark ? '0 2px 0 rgba(0, 0, 0, 0.3)' : '0 2px 0 rgba(0, 0, 0, 0.045)',
    text: '0 -1px 0 rgba(0, 0, 0, 0.12)',
    z1: isDark
      ? '0px 1px 1px rgba(0, 0, 0, 0.35), 0px 2px 4px rgba(0, 0, 0, 0.28)'
      : `0px 1px 4px ${alpha(base, 0.08)}`,
    z2: isDark
      ? '0px 4px 16px rgba(0, 0, 0, 0.48)'
      : `0px 6px 16px ${alpha(base, 0.08)}`,
    primary: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.2)}`,
    error: `0 0 0 2px ${alpha(theme.palette.error.main, 0.2)}`,
    warning: `0 0 0 2px ${alpha(theme.palette.warning.main, 0.2)}`,
    info: `0 0 0 2px ${alpha(theme.palette.info.main, 0.2)}`,
    success: `0 0 0 2px ${alpha(theme.palette.success.main, 0.2)}`,
    primaryButton: `0 14px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
  };
}
