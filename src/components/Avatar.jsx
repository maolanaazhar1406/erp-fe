import { Avatar as MuiAvatar } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';

export const initials = name =>
  (name || '?').split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join('') || '?';

export default function Avatar({ name = '', size = 36, sx = {}, color = 'primary', ...others }) {
  const theme = useTheme();
  const c = theme.palette[color] || theme.palette.primary;

  return (
    <MuiAvatar
      {...others}
      sx={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.38),
        fontWeight: 600,
        bgcolor: alpha(c.main, theme.palette.mode === 'dark' ? 0.24 : 0.14),
        color: c.main,
        ...sx,
      }}
    >
      {initials(name)}
    </MuiAvatar>
  );
}
