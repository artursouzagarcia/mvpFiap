import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './pages/App.jsx';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: { main: '#7c3aed' },
        background: { default: '#121212', paper: '#1d1d23' },
    },
    shape: { borderRadius: 12 },
});

createRoot(document.getElementById('root')).render(
    <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
    </ThemeProvider>
);
