import type { ReactElement } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../../theme';
import JourneyPage from './components/JourneyPage/JourneyPage';
import { TEXT_FONT } from './fonts';

const TYPE_VARIANTS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'subtitle1', 'subtitle2', 'body1', 'body2',
  'button', 'caption', 'overline',
] as const;

// Shared theme with this page's type swapped in. Variants are already
// resolved in the base theme, so each one needs the family. The shared
// theme itself is untouched.
const pageTheme = createTheme(theme, {
  typography: {
    fontFamily: TEXT_FONT,
    ...Object.fromEntries(TYPE_VARIANTS.map((variant) => [variant, { fontFamily: TEXT_FONT }])),
  },
});

function App(): ReactElement {
  return (
    <ThemeProvider theme={pageTheme}>
      <CssBaseline />
      <JourneyPage />
    </ThemeProvider>
  );
}

export default App;
