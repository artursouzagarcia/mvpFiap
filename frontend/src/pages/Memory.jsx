import React, { useEffect, useState } from 'react';
import {
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Box,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Tooltip,
    Chip,
    CircularProgress,
    Alert,
    Stack,
    alpha,
    Paper,
    TextField,
    InputAdornment,
    Button,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import MemoryIcon from '@mui/icons-material/Memory';
import { useAuth } from './App.jsx';
import { useNavigate } from 'react-router-dom';

export function Memory() {
    const { token, logout } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('');
    const navigate = useNavigate();

    async function load() {
        setLoading(true);
        setError(null);
        try {
            const r = await fetch('http://localhost:3001/api/memory', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await r.json();
            if (!r.ok) throw new Error(data.error || 'Erro ao carregar memória');
            setItems(data);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }

    async function remove(id) {
        if (!window.confirm('Remover memória?')) return;
        try {
            const r = await fetch(`http://localhost:3001/api/memory/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!r.ok) throw new Error('Falha ao remover');
            setItems((prev) => prev.filter((i) => i.id !== id));
        } catch (e) {
            alert(e.message);
        }
    }

    useEffect(() => {
        load();
    }, []); // eslint-disable-line

    const filtered = items.filter((i) => i.content.toLowerCase().includes(filter.toLowerCase()));

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', bgcolor: 'background.default' }}>
            <AppBar
                position="static"
                elevation={2}
                color="transparent"
                sx={{ backdropFilter: 'blur(8px)', bgcolor: (t) => alpha(t.palette.background.paper, 0.85) }}
            >
                <Toolbar sx={{ gap: 2 }}>
                    <IconButton onClick={() => navigate('/chat')} size="small" color="primary">
                        <ArrowBackIcon />
                    </IconButton>
                    <MemoryIcon color="primary" />
                    <Typography variant="h6" fontWeight={600} sx={{ flexGrow: 1 }}>
                        Memória de Longo Prazo
                    </Typography>
                    <Tooltip title="Recarregar">
                        <span>
                            <IconButton disabled={loading} onClick={load} size="small" color="primary">
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Button onClick={logout} size="small" color="inherit">
                        Sair
                    </Button>
                </Toolbar>
            </AppBar>
            <Box sx={{ p: 2 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} mb={2}>
                    <TextField
                        placeholder="Filtrar conteúdo..."
                        size="small"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" />
                                </InputAdornment>
                            ),
                        }}
                        sx={{ maxWidth: 320 }}
                    />
                    <Typography variant="body2" color="text.secondary">
                        {filtered.length} de {items.length} memórias
                    </Typography>
                </Stack>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                        {error}
                    </Alert>
                )}
                <Paper variant="outlined" sx={{ overflow: 'auto' }}>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                            <CircularProgress size={32} />
                        </Box>
                    ) : filtered.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>
                            Nenhuma memória encontrada.
                        </Typography>
                    ) : (
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell width={80}>ID</TableCell>
                                    <TableCell>Conteúdo</TableCell>
                                    <TableCell width={120}>Tags</TableCell>
                                    <TableCell width={110}>Importância</TableCell>
                                    <TableCell width={150}>Criada em</TableCell>
                                    <TableCell width={60} align="center">
                                        Ações
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filtered.map((m) => (
                                    <TableRow key={m.id} hover>
                                        <TableCell>{m.id}</TableCell>
                                        <TableCell>
                                            <Typography variant="body2" whiteSpace="pre-wrap">
                                                {m.content}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {m.tags ? (
                                                <Chip label={m.tags} size="small" />
                                            ) : (
                                                <Typography variant="caption" color="text.disabled">
                                                    -
                                                </Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                size="small"
                                                label={m.importance?.toFixed(2)}
                                                color={m.importance > 0.7 ? 'success' : 'default'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="caption">
                                                {new Date(m.created_at).toLocaleString()}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Remover">
                                                <IconButton size="small" onClick={() => remove(m.id)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </Paper>
            </Box>
        </Box>
    );
}
