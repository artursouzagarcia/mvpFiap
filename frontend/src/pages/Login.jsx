import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Link, Alert, Stack } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { useNavigate } from 'react-router-dom';

// Atualizado para usar a API oficial do Radix Themes (TextField.Root + TextField.Input) preservando acessibilidade.

function EmailField({ value, onChange, error }) {
    return (
        <TextField
            label="Email"
            type="email"
            fullWidth
            size="medium"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            required
            autoComplete="email"
        />
    );
}

function PasswordField({ value, onChange, error }) {
    return (
        <TextField
            label="Senha"
            type="password"
            fullWidth
            size="medium"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={!!error}
            required
            autoComplete="current-password"
        />
    );
}

export const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const r = await fetch('http://localhost:3001/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await r.json();
            if (!r.ok) throw new Error(data.error || 'Erro');
            onLogin(data.token);
            // Redireciona para chat após autenticar
            navigate('/chat', { replace: true });
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Card sx={{ mb: 2 }}>
            <CardContent>
                <form onSubmit={submit}>
                    <Stack spacing={3}>
                        <Typography
                            variant="h5"
                            textAlign="center"
                            fontWeight={700}
                            display="flex"
                            gap={1}
                            alignItems="center"
                            justifyContent="center"
                        >
                            <PersonOutlineIcon /> Login
                        </Typography>
                        <EmailField value={email} onChange={setEmail} error={error} />
                        <PasswordField value={password} onChange={setPassword} error={error} />
                        <Button type="submit" disabled={loading} variant="contained" color="primary" fullWidth>
                            {loading ? 'Entrando...' : 'Entrar'}
                        </Button>
                        {error && <Alert severity="error">{error}</Alert>}
                        <Typography variant="body2" textAlign="center">
                            Não tem conta?{' '}
                            <Link
                                component="button"
                                type="button"
                                onClick={() => navigate('/register')}
                                underline="always"
                                sx={{ cursor: 'pointer' }}
                            >
                                Cadastre-se
                            </Link>
                        </Typography>
                    </Stack>
                </form>
            </CardContent>
        </Card>
    );
};
