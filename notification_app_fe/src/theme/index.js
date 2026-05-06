import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0f766e',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#b45309',
    },
    background: {
      default: '#f4efe7',
      paper: '#fffdf8',
    },
    text: {
      primary: '#172033',
      secondary: '#5a6477',
    },
  },
  shape: {
    borderRadius: 18,
  },
  typography: {
    fontFamily: '"Trebuchet MS", "Verdana", sans-serif',
    h1: {
      fontFamily: '"Georgia", "Times New Roman", serif',
      fontWeight: 700,
    },
    h2: {
      fontFamily: '"Georgia", "Times New Roman", serif',
      fontWeight: 700,
    },
    h3: {
      fontFamily: '"Georgia", "Times New Roman", serif',
      fontWeight: 700,
    },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(18px)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 18px 45px rgba(15, 23, 42, 0.09)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          paddingInline: '1rem',
        },
      },
    },
  },
});

export default theme;
