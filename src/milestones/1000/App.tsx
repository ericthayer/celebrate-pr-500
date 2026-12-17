import type { ReactElement } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from '../../theme';
import JourneyPage from './components/JourneyPage/JourneyPage';

function App(): ReactElement {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <JourneyPage />
    </ThemeProvider>
  );
}

export default App;
