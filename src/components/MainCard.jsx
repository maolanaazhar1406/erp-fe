import { forwardRef } from 'react';
import { Card, CardContent, CardHeader, Divider, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

// Mantis signature card wrapper
const MainCard = forwardRef(function MainCard(
  {
    border = true,
    boxShadow,
    children,
    content = true,
    contentSX = {},
    darkTitle,
    secondary,
    shadow,
    sx = {},
    title,
    divider = true,
    ...others
  },
  ref
) {
  const theme = useTheme();
  const hasShadow = boxShadow ?? theme.palette.mode === 'dark';

  return (
    <Card
      ref={ref}
      {...others}
      sx={{
        position: 'relative',
        border: border ? '1px solid' : 'none',
        borderRadius: 2,
        borderColor: theme.palette.mode === 'dark' ? theme.palette.divider : theme.palette.grey.A100,
        boxShadow: hasShadow && !border ? shadow || theme.customShadows.z1 : 'none',
        ':hover': {
          boxShadow: boxShadow ? shadow || theme.customShadows.z1 : undefined,
        },
        '& pre': {
          m: 0,
          p: '12px !important',
          fontFamily: theme.typography.fontFamily,
          fontSize: '0.75rem',
        },
        ...sx,
      }}
    >
      {!darkTitle && title && (
        <CardHeader
          sx={{ p: 2.25 }}
          title={typeof title === 'string' ? <Typography variant="h5">{title}</Typography> : title}
          action={secondary}
        />
      )}
      {darkTitle && title && (
        <CardHeader
          sx={{ p: 2.25 }}
          title={<Typography variant="h4">{title}</Typography>}
          action={secondary}
        />
      )}
      {title && divider && <Divider />}
      {content ? <CardContent sx={contentSX}>{children}</CardContent> : children}
    </Card>
  );
});

export default MainCard;
