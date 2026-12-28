import { useMemo } from 'react';
import { CssBaseline, StyledEngineProvider, ThemeProvider, createTheme } from '@mui/material';
import Palette from './palette';
import Typography from './typography';
import CustomShadows from './shadows';
import ComponentsOverrides from './overrides';
import { usePrefs } from '../context/PrefsContext';

export default function ThemeCustomization({ children }) {
  const { prefs, dark } = usePrefs();
  const mode = dark ? 'dark' : 'light';

  const theme = useMemo(() => {
    const palette = Palette(mode, prefs.accent);
    const typography = Typography(`'Public Sans', system-ui, -apple-system, sans-serif`);

    const themeOptions = {
      direction: 'ltr',
      palette,
      typography,
      shape: {
        borderRadius: 6,
      },
      breakpoints: {
        values: {
          xs: 0,
          sm: 768,
          md: 1024,
          lg: 1266,
          xl: 1440,
        },
      },
      mixins: {
        toolbar: {
          minHeight: 60,
          paddingTop: 8,
          paddingBottom: 8,
        },
      },
      transitions: prefs.motion
        ? undefined
        : {
            create: () => 'none',
          },
    };

    const built = createTheme(themeOptions);
    built.customShadows = CustomShadows(built);
    built.components = ComponentsOverrides(built, { compact: prefs.compact });
    return built;
  }, [mode, prefs.accent, prefs.compact, prefs.motion]);

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
