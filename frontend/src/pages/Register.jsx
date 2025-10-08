import React, { useState } from 'react';
import { Card, CardContent, Typography, TextField, Button, Link, Alert, Stack, Divider } from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { useNavigate } from 'react-router-dom';

function Field({ placeholder, type = 'text', value, onChange, required }) {
    return (
        <TextField
            label={placeholder}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            required={required}
            fullWidth
        />
    );
}

export const Register = ({ onRegistered }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [p, setP] = useState({ humor: '', objetivos: '', interesses: '', tomPreferido: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const body = {
                name,
                email,
                password,
                personality: {
                    ...p,
                    interesses: p.interesses
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                },
            };
            const r = await fetch('http://localhost:3001/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            const data = await r.json();
            if (!r.ok) throw new Error(data.error || 'Erro');
            onRegistered(data.token);
            // Redireciona automaticamente para chat depois de registrar
            navigate('/chat', { replace: true });
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    function updateField(k, v) {
        setP({ ...p, [k]: v });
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
                            <PersonOutlineIcon /> Cadastro
                        </Typography>
                        <Field placeholder="Nome" value={name} onChange={setName} required />
                        <Field placeholder="Email" value={email} onChange={setEmail} required />
                        <Field placeholder="Senha" value={password} type="password" onChange={setPassword} required />
                        <Divider />
                        <Typography variant="h6" fontWeight={600}>
                            Personalidade
                        </Typography>
                        <Field placeholder="Humor" value={p.humor} onChange={(v) => updateField('humor', v)} />
                        <Field
                            placeholder="Objetivos"
                            value={p.objetivos}
                            onChange={(v) => updateField('objetivos', v)}
                        />
                        <Field
                            placeholder="Interesses (separados por vírgula)"
                            value={p.interesses}
                            onChange={(v) => updateField('interesses', v)}
                        />
                        <Field
                            placeholder="Tom Preferido"
                            value={p.tomPreferido}
                            onChange={(v) => updateField('tomPreferido', v)}
                        />
                        <Button type="submit" disabled={loading} variant="contained" color="primary" fullWidth>
                            {loading ? 'Enviando...' : 'Registrar'}
                        </Button>
                        {error && <Alert severity="error">{error}</Alert>}
                        <Typography variant="body2" textAlign="center">
                            Já tem conta?{' '}
                            <Link
                                component="button"
                                type="button"
                                onClick={() => navigate('/login')}
                                underline="always"
                                sx={{ cursor: 'pointer' }}
                            >
                                Entrar
                            </Link>
                        </Typography>
                    </Stack>
                </form>
            </CardContent>
        </Card>
    );
};
