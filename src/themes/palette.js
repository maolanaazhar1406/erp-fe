// Mantis (Ant Design inspired) color palette supporting light & dark modes
// and dynamic accent presets from PrefsContext.

function buildScale(base) {
  return {
    blue: {
      lighter: '#e6f4ff',
      100: '#bae0ff',
      200: '#91caff',
      light: '#69b1ff',
      400: '#4096ff',
      main: '#1677ff',
      dark: '#0958d9',
      700: '#003eb3',
      darker: '#002c8c',
      900: '#001d66',
      contrastText: '#fff',
    },
    violet: {
      lighter: '#f5f0ff',
      100: '#e2d4ff',
      200: '#c7abff',
      light: '#a47dff',
      400: '#8f5aff',
      main: '#722ed1',
      dark: '#531dab',
      700: '#391085',
      darker: '#22075e',
      900: '#120338',
      contrastText: '#fff',
    },
    emerald: {
      lighter: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      light: '#34d399',
      400: '#10b981',
      main: '#059669',
      dark: '#047857',
      700: '#065f46',
      darker: '#064e3b',
      900: '#022c22',
      contrastText: '#fff',
    },
    rose: {
      lighter: '#fff1f2',
      100: '#ffe4e6',
      200: '#fecdd3',
      light: '#fb7185',
      400: '#f43f5e',
      main: '#e11d48',
      dark: '#be123c',
      700: '#9f1239',
      darker: '#881337',
      900: '#4c0519',
      contrastText: '#fff',
    },
    amber: {
      lighter: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      light: '#fbbf24',
      400: '#f59e0b',
      main: '#d97706',
      dark: '#b45309',
      700: '#92400e',
      darker: '#78350f',
      900: '#451a03',
      contrastText: '#fff',
    },
  }[base] || null;
}

export function getAccentHex(accent = 'blue') {
  return (buildScale(accent) || buildScale('blue')).main;
}

export default function Palette(mode = 'light', accent = 'blue') {
  const isDark = mode === 'dark';
  const primary = buildScale(accent) || buildScale('blue');

  const greyLight = {
    0: '#ffffff',
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#f0f0f0',
    300: '#d9d9d9',
    400: '#bfbfbf',
    500: '#8c8c8c',
    600: '#595959',
    700: '#262626',
    800: '#1f1f1f',
    900: '#141414',
    A50: '#fafafb',
    A100: '#e6ebf1',
    A200: '#bfbfbf',
    A300: '#f0f0f0',
    A400: '#434343',
    A700: '#1f1f1f',
  };

  const greyDark = {
    0: '#121212',
    50: '#1a1a1a',
    100: '#1e1e1e',
    200: '#262626',
    300: '#383838',
    400: '#595959',
    500: '#8c8c8c',
    600: '#a6a6a6',
    700: '#d9d9d9',
    800: '#e8e8e8',
    900: '#f5f5f5',
    A50: '#141414',
    A100: '#2a2a2a',
    A200: '#595959',
    A300: '#262626',
    A400: '#bfbfbf',
    A700: '#f0f0f0',
  };

  const grey = isDark ? greyDark : greyLight;

  return {
    mode,
    common: {
      black: '#000000',
      white: '#ffffff',
    },
    primary: isDark
      ? {
          ...primary,
          lighter: `${primary.main}26`,
          100: `${primary.main}33`,
          200: `${primary.main}55`,
          light: primary[400],
          contrastText: '#ffffff',
        }
      : primary,
    secondary: {
      lighter: isDark ? '#262626' : '#f5f5f5',
      100: isDark ? '#2e2e2e' : '#f0f0f0',
      200: isDark ? '#3a3a3a' : '#d9d9d9',
      light: grey[400],
      400: grey[500],
      main: isDark ? '#8c8c8c' : '#8c8c8c',
      600: grey[600],
      dark: isDark ? '#bfbfbf' : '#595959',
      800: grey[700],
      darker: grey[800],
      A100: isDark ? '#1e1e1e' : '#f5f5f5',
      A200: isDark ? '#2a2a2a' : '#d9d9d9',
      A300: isDark ? '#3a3a3a' : '#bfbfbf',
      contrastText: isDark ? '#f5f5f5' : '#262626',
    },
    error: {
      lighter: isDark ? '#ff4d4f24' : '#fff1f0',
      light: '#ff7875',
      main: '#ff4d4f',
      dark: '#d9363e',
      darker: '#a8071a',
      contrastText: '#ffffff',
    },
    warning: {
      lighter: isDark ? '#faad1424' : '#fffbe6',
      light: '#ffd666',
      main: '#faad14',
      dark: '#d48806',
      darker: '#ad6800',
      contrastText: isDark ? '#141414' : '#ffffff',
    },
    info: {
      lighter: isDark ? '#13c2c224' : '#e6fffb',
      light: '#5cdbd3',
      main: '#13c2c2',
      dark: '#08979c',
      darker: '#006d75',
      contrastText: '#ffffff',
    },
    success: {
      lighter: isDark ? '#52c41a24' : '#f6ffed',
      light: '#95de64',
      main: '#52c41a',
      dark: '#389e0d',
      darker: '#237804',
      contrastText: '#ffffff',
    },
    grey,
    text: {
      primary: isDark ? '#f0f0f0' : '#262626',
      secondary: isDark ? '#a6a6a6' : '#8c8c8c',
      disabled: isDark ? '#595959' : '#bfbfbf',
    },
    action: {
      disabled: isDark ? '#595959' : '#bfbfbf',
      hover: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.03)',
      selected: isDark ? `${primary.main}26` : primary.lighter,
    },
    divider: isDark ? '#2a2a2a' : '#f0f0f0',
    background: {
      paper: isDark ? '#1c1c1c' : '#ffffff',
      default: isDark ? '#121212' : '#fafafb',
    },
  };
}
