import React, { useEffect, useState, useCallback } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    TextField,
    Button,
    Stack,
    Alert,
    CircularProgress,
    Paper,
    Divider,
    Tooltip,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useAuth } from './App.jsx';
import { useNavigate } from 'react-router-dom';

export function Profile() {
    const { token, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', personality: {} });
    const [pFields, setPFields] = useState({ humor: '', objetivos: '', interesses: '', tomPreferido: '' });
    const navigate = useNavigate();

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const r = await fetch('http://localhost:3001/api/user/me', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await r.json();
            if (!r.ok) throw new Error(data.error || 'Falha ao carregar');
            setForm({ name: data.name || '', email: data.email || '', personality: data.personality || {} });
            setPFields({
                humor: data.personality?.humor || '',
                objetivos: data.personality?.objetivos || '',
                interesses: Array.isArray(data.personality?.interesses)
                    ? data.personality.interesses.join(', ')
                    : data.personality?.interesses || '',
                tomPreferido: data.personality?.tomPreferido || '',
            });
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        load();
    }, [load]);

    function updatePersonalityField(k, v) {
        setPFields((prev) => ({ ...prev, [k]: v }));
    }

    async function save(e) {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(false);
        try {
            const personality = {
                humor: pFields.humor,
                objetivos: pFields.objetivos,
                interesses: pFields.interesses
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                tomPreferido: pFields.tomPreferido,
            };
            const body = { name: form.name, personality };
            const r = await fetch('http://localhost:3001/api/user/me', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(body),
            });
            const data = await r.json();
            if (!r.ok) throw new Error(data.error || 'Falha ao salvar');
            setSuccess(true);
            setTimeout(() => setSuccess(false), 4000);
        } catch (e) {
            setError(e.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: 'background.default' }}>
            <AppBar
                position="static"
                elevation={2}
                color="transparent"
                sx={{ backdropFilter: 'blur(8px)', bgcolor: (t) => t.palette.background.paper + 'cc' }}
            >
                <Toolbar sx={{ gap: 2 }}>
                    <IconButton onClick={() => navigate('/chat')} size="small" color="primary">
                        <ArrowBackIcon />
                    </IconButton>
                    <PersonOutlineIcon color="primary" />
                    <Typography variant="h6" fontWeight={600} sx={{ flexGrow: 1 }}>
                        Perfil do Usuário
                    </Typography>
                    <Tooltip title="Recarregar">
                        <span>
                            <IconButton size="small" onClick={load} disabled={loading || saving} color="primary">
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Button onClick={logout} size="small" color="inherit">
                        Sair
                    </Button>
                </Toolbar>
            </AppBar>
            <Box sx={{ p: 2, maxWidth: 720, width: '100%', mx: 'auto' }}>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}
                {success && (
                    <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
                        Perfil atualizado com sucesso
                    </Alert>
                )}
                <Paper variant="outlined" sx={{ p: 3 }}>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <form onSubmit={save}>
                            <Stack spacing={2}>
                                <Typography variant="subtitle1" fontWeight={700}>
                                    Dados Básicos
                                </Typography>
                                <TextField
                                    label="Nome"
                                    value={form.name}
                                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                                    required
                                />
                                <TextField
                                    label="Email"
                                    value={form.email}
                                    disabled
                                    helperText="Email não pode ser alterado"
                                />
                                <Divider sx={{ my: 1 }} />
                                <Typography variant="subtitle1" fontWeight={700}>
                                    Personalidade
                                </Typography>
                                <TextField
                                    label="Humor"
                                    value={pFields.humor}
                                    onChange={(e) => updatePersonalityField('humor', e.target.value)}
                                />
                                <TextField
                                    label="Objetivos"
                                    value={pFields.objetivos}
                                    onChange={(e) => updatePersonalityField('objetivos', e.target.value)}
                                />
                                <TextField
                                    label="Interesses (vírgula)"
                                    value={pFields.interesses}
                                    onChange={(e) => updatePersonalityField('interesses', e.target.value)}
                                    helperText="Separe por vírgulas"
                                />
                                <TextField
                                    label="Tom Preferido"
                                    value={pFields.tomPreferido}
                                    onChange={(e) => updatePersonalityField('tomPreferido', e.target.value)}
                                />
                                <Stack direction="row" spacing={2}>
                                    <Button
                                        type="submit"
                                        startIcon={!saving && <SaveIcon />}
                                        variant="contained"
                                        disabled={saving}
                                    >
                                        {saving ? 'Salvando...' : 'Salvar Alterações'}
                                    </Button>
                                    <Button type="button" onClick={load} disabled={loading || saving}>
                                        Descartar Mudanças
                                    </Button>
                                </Stack>
                            </Stack>
                        </form>
                    )}
                </Paper>
            </Box>
        </Box>
    );
}
