import { alpha } from '@mui/material/styles';

// Consolidated Mantis MUI component overrides
export default function ComponentsOverrides(theme, { compact = false } = {}) {
  const isDark = theme.palette.mode === 'dark';
  const borderColor = isDark ? theme.palette.divider : theme.palette.grey.A100;

  return {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          fontWeight: 500,
          borderRadius: 6,
          textTransform: 'none',
          '&.Mui-disabled': {
            backgroundColor: theme.palette.grey[200],
            color: theme.palette.text.disabled,
          },
        },
        sizeSmall: {
          padding: '4px 10px',
          fontSize: '0.8125rem',
        },
        sizeMedium: {
          padding: '6px 16px',
        },
        contained: {
          '&.MuiButton-containedPrimary:hover': {
            backgroundColor: theme.palette.primary.dark,
          },
        },
        outlined: {
          borderColor: theme.palette.grey[300],
          '&.MuiButton-outlinedSecondary': {
            color: theme.palette.text.primary,
            borderColor: theme.palette.grey[300],
            '&:hover': {
              borderColor: theme.palette.primary.main,
              color: theme.palette.primary.main,
              backgroundColor: 'transparent',
            },
          },
        },
        dashed: {
          border: '1px dashed',
          borderColor: theme.palette.grey[300],
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
        sizeLarge: {
          width: 44,
          height: 44,
        },
        sizeMedium: {
          width: 36,
          height: 36,
        },
        sizeSmall: {
          width: 28,
          height: 28,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 8,
          border: `1px solid ${borderColor}`,
          boxShadow: 'none',
        },
      },
    },
    MuiCardHeader: {
      defaultProps: {
        titleTypographyProps: { variant: 'subtitle1' },
        subheaderTypographyProps: { variant: 'caption', color: 'text.secondary' },
      },
      styleOverrides: {
        root: {
          padding: compact ? '12px 16px' : '16px 20px',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: compact ? 14 : 20,
          '&:last-child': {
            paddingBottom: compact ? 14 : 20,
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        outlined: {
          borderColor,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          borderColor,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
        },
        sizeSmall: {
          height: 22,
          fontSize: '0.72rem',
        },
        light: {
          color: theme.palette.primary.main,
          backgroundColor: theme.palette.primary.lighter,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.light,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderWidth: 1,
            borderColor: theme.palette.primary.main,
            boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.16)}`,
          },
          '&.Mui-error.Mui-focused .MuiOutlinedInput-notchedOutline': {
            boxShadow: `0 0 0 2px ${alpha(theme.palette.error.main, 0.16)}`,
          },
          '&.Mui-disabled': {
            backgroundColor: theme.palette.grey[100],
          },
        },
        notchedOutline: {
          borderColor: theme.palette.grey[300],
        },
        inputSizeSmall: {
          padding: '8px 12px',
          fontSize: '0.875rem',
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: theme.palette.text.secondary,
          fontSize: '0.875rem',
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          width: '100%',
          overflowX: 'auto',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: isDark ? theme.palette.grey[100] : theme.palette.grey[50],
          borderTop: `1px solid ${theme.palette.divider}`,
          borderBottom: `2px solid ${theme.palette.divider}`,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          padding: compact ? '7px 10px' : '11px 14px',
          borderColor: theme.palette.divider,
          whiteSpace: 'nowrap',
        },
        head: {
          fontSize: '0.75rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.03em',
          color: theme.palette.text.secondary,
          padding: compact ? '8px 10px' : '12px 14px',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child td': {
            borderBottom: 0,
          },
          '&.MuiTableRow-hover:hover': {
            backgroundColor: theme.palette.action.hover,
          },
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          '&.Mui-selected': {
            color: theme.palette.primary.main,
            backgroundColor: theme.palette.primary.lighter,
            '& .MuiListItemIcon-root': {
              color: theme.palette.primary.main,
            },
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, isDark ? 0.22 : 0.14),
            },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 28,
          color: theme.palette.text.primary,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 10,
          border: `1px solid ${borderColor}`,
          boxShadow: theme.customShadows.z2,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '1.125rem',
          fontWeight: 600,
          padding: '16px 24px',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '16px 24px',
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '12px 24px 16px',
          gap: 8,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: isDark ? theme.palette.grey[200] : theme.palette.grey[700],
          color: isDark ? theme.palette.text.primary : '#ffffff',
          fontSize: '0.75rem',
          borderRadius: 6,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          height: 3,
          borderRadius: 99,
          backgroundColor: theme.palette.primary.lighter,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontSize: '0.875rem',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          border: `1px solid ${borderColor}`,
          boxShadow: theme.customShadows.z2,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: theme.palette.divider,
        },
      },
    },
  };
}
