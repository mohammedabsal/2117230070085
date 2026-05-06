import { CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material';

import theme from '@/theme';

const globalStyles = {
  html: {
    height: '100%',
  },
  body: {
    minHeight: '100%',
    margin: 0,
  },
  '*': {
    boxSizing: 'border-box',
  },
  a: {
    color: 'inherit',
    textDecoration: 'none',
  },
};

export default function App({ Component, pageProps }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles styles={globalStyles} />
      <Component {...pageProps} />
    </ThemeProvider>
  );
}
