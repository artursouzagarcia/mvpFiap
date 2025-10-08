import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
    Typography,
    TextField,
    Button,
    Avatar,
    Alert,
    Stack,
    Box,
    IconButton,
    Paper,
    AppBar,
    Toolbar,
    Tooltip,
    useTheme,
    alpha,
    CircularProgress,
} from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import LogoutIcon from '@mui/icons-material/Logout';
import SendIcon from '@mui/icons-material/Send';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import MemoryIcon from '@mui/icons-material/Memory';
import { useNavigate } from 'react-router-dom';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';

function MessageBubble({ m, onDelete }) {
    const isUser = m.role === 'user';
    const dt = new Date(m.created_at || Date.now());
    const timestamp =
        dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · ' + dt.toLocaleDateString();

    return (
        <Box
            sx={{
                marginY: 1.5,
                width: '100%',
                display: 'flex',
                justifyContent: isUser ? 'flex-end' : 'flex-start',
                px: { xs: 1, sm: 2 },
            }}
        >
            <Stack
                direction={isUser ? 'row-reverse' : 'row'}
                spacing={1}
                alignItems="flex-end"
                sx={{
                    maxWidth: '100%',
                    position: 'relative',
                    '&:hover .deleteBtn': { opacity: 1, transform: 'scale(1)' },
                }}
            >
                <Avatar
                    variant="circular"
                    sx={{
                        bgcolor: isUser ? 'primary.main' : 'grey.800',
                        color: 'common.white',
                        width: 38,
                        height: 38,
                        boxShadow: 2,
                        flexShrink: 0,
                    }}
                >
                    {isUser ? <PersonOutlineIcon fontSize="small" /> : <SmartToyIcon fontSize="small" />}
                </Avatar>
                {!isUser && (
                    <Tooltip title="Apagar">
                        <IconButton
                            size="small"
                            className="deleteBtn"
                            onClick={() => onDelete && onDelete(m)}
                            sx={{
                                opacity: 0,
                                transform: 'scale(0.7)',
                                transition: 'all .18s',
                                alignSelf: 'flex-start',
                                mt: 0.5,
                            }}
                        >
                            <DeleteOutlineIcon fontSize="inherit" />
                        </IconButton>
                    </Tooltip>
                )}
                <Paper
                    elevation={0}
                    sx={{
                        p: 1.25,
                        bgcolor: isUser ? 'primary.main' : (t) => alpha(t.palette.background.paper, 0.9),
                        color: isUser ? 'primary.contrastText' : 'text.primary',
                        maxWidth: { xs: '78%', sm: '70%', md: '62%' },
                        border: (t) => `1px solid ${alpha(t.palette.primary.main, isUser ? 0.5 : 0.08)}`,
                        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        boxShadow: isUser ? (t) => `0 2px 4px ${alpha(t.palette.primary.dark, 0.25)}` : 0,
                        position: 'relative',
                    }}
                >
                    <Typography
                        variant="body2"
                        fontWeight={isUser ? 600 : 400}
                        whiteSpace="pre-wrap"
                        lineHeight={1.55}
                        sx={{ wordBreak: 'break-word' }}
                    >
                        {m.content}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            mt: 0.75,
                            display: 'block',
                            opacity: 0.6,
                            textAlign: isUser ? 'right' : 'left',
                            fontSize: '0.65rem',
                            letterSpacing: 0.4,
                        }}
                    >
                        {timestamp}
                    </Typography>
                </Paper>
                {isUser && (
                    <Tooltip title="Apagar">
                        <IconButton
                            size="small"
                            className="deleteBtn"
                            onClick={() => onDelete && onDelete(m)}
                            sx={{
                                opacity: 0,
                                transform: 'scale(0.7)',
                                transition: 'all .18s',
                                alignSelf: 'flex-start',
                                mt: 0.5,
                            }}
                        >
                            <DeleteOutlineIcon fontSize="inherit" />
                        </IconButton>
                    </Tooltip>
                )}
            </Stack>
        </Box>
    );
}

export const Chat = ({ token, onLogout }) => {
    const [history, setHistory] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const bottomRef = useRef(null);
    const inputRef = useRef(null);
    const theme = useTheme();
    const navigate = useNavigate();

    const loadHistory = useCallback(async () => {
        try {
            const r = await fetch('http://localhost:3001/api/chat/history', {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await r.json();
            setHistory(data);
        } catch (e) {
            setError(e.message);
        }
    }, [token]);

    async function deleteAll() {
        if (!window.confirm('Apagar TODO o histórico? Essa ação não pode ser desfeita.')) return;
        try {
            const r = await fetch('http://localhost:3001/api/chat/history', {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!r.ok) throw new Error('Falha ao apagar histórico');
            setHistory([]);
        } catch (e) {
            setError(e.message);
        }
    }

    async function deleteMessage(msg) {
        const id = msg.id;
        if (!window.confirm('Remover esta mensagem?')) return;
        // Se for temporária (ainda não persistida) só remove local
        if (msg.temp) {
            setHistory((h) => h.filter((m) => m.id !== id));
            return;
        }
        try {
            const r = await fetch(`http://localhost:3001/api/chat/message/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!r.ok) throw new Error('Falha ao remover mensagem');
            setHistory((h) => h.filter((m) => m.id !== id));
        } catch (e) {
            setError(e.message);
        }
    }

    useEffect(() => {
        loadHistory();
    }, [loadHistory]);
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [history]);

    async function send() {
        if (!input.trim()) return;
        const local = {
            id: Math.random().toString(),
            role: 'user',
            content: input,
            created_at: new Date().toISOString(),
            temp: true,
        };
        setHistory((h) => [...h, local]);
        const msg = input;
        setInput('');
        setLoading(true);
        setError(null);
        try {
            const assistantId = Math.random().toString();
            // Adiciona placeholder vazio para IA
            setHistory((h) => [
                ...h,
                {
                    id: assistantId,
                    role: 'assistant',
                    content: '',
                    created_at: new Date().toISOString(),
                    temp: true,
                },
            ]);
            const r = await fetch('http://localhost:3001/api/chat/message/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ message: msg }),
            });
            if (!r.ok || !r.body) {
                const text = await r.text();
                throw new Error(text || 'Falha no streaming');
            }
            const reader = r.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let done = false;
            while (!done) {
                const { value, done: doneReading } = await reader.read();
                done = doneReading;
                if (value) {
                    const chunk = decoder.decode(value, { stream: true });
                    if (chunk) {
                        setHistory((h) =>
                            h.map((m) => (m.id === assistantId ? { ...m, content: m.content + chunk } : m))
                        );
                    }
                }
            }
        } catch (e) {
            setHistory((h) => [
                ...h,
                {
                    id: Math.random().toString(),
                    role: 'assistant',
                    content: 'Erro: ' + e.message,
                    created_at: new Date().toISOString(),
                },
            ]);
            setError(e.message);
        } finally {
            setLoading(false);
            // Após finalizar streaming, recarrega para ter IDs reais das mensagens persistidas
            setTimeout(() => loadHistory(), 250);
        }
    }

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100vh', // altura fixa da viewport
                width: '100%', // evita scrollbar horizontal causado por 100vw
                bgcolor: 'background.default',
                position: 'relative',
                overflow: 'hidden', // impede scroll na página, delega ao container interno
            }}
        >
            <AppBar
                position="static"
                elevation={2}
                color="transparent"
                sx={{ backdropFilter: 'blur(8px)', bgcolor: alpha(theme.palette.background.paper, 0.85) }}
            >
                <Toolbar sx={{ gap: 2 }}>
                    <ChatBubbleOutlineIcon color="primary" />
                    <Typography variant="h6" fontWeight={600} sx={{ flexGrow: 1 }}>
                        synapseAI
                    </Typography>
                    <Tooltip title="Recarregar histórico">
                        <span>
                            <IconButton disabled={loading} onClick={loadHistory} size="small" color="primary">
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Apagar todo o histórico">
                        <span>
                            <IconButton
                                disabled={loading || history.length === 0}
                                onClick={deleteAll}
                                size="small"
                                color="error"
                            >
                                <DeleteSweepIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Memória">
                        <IconButton color="primary" size="small" onClick={() => navigate('/memory')}>
                            <MemoryIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Perfil">
                        <IconButton color="primary" size="small" onClick={() => navigate('/profile')}>
                            <ManageAccountsIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Sair">
                        <IconButton color="inherit" onClick={onLogout} size="small">
                            <LogoutIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Toolbar>
            </AppBar>

            {error && (
                <Box sx={{ px: { xs: 2, sm: 3 }, pt: 1 }}>
                    <Alert severity="error" onClose={() => setError(null)}>
                        {error}
                    </Alert>
                </Box>
            )}

            <Box
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    py: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    // garante que o scroll interno não fique escondido por padding horizontal externo
                }}
            >
                <Box sx={{ width: '100%', mx: 'auto' }}>
                    {history.length === 0 && !loading && (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 8 }}>
                            Comece a conversa digitando sua primeira mensagem 👇
                        </Typography>
                    )}
                    {history.map((m) => (
                        <MessageBubble key={m.id} m={m} onDelete={deleteMessage} />
                    ))}
                    <div ref={bottomRef} />
                </Box>
            </Box>

            <Box
                component="form"
                onSubmit={(e) => {
                    e.preventDefault();
                    send();
                }}
                sx={{
                    borderTop: (t) => `1px solid ${t.palette.divider}`,
                    p: { xs: 1.5, sm: 2 },
                    bgcolor: alpha(theme.palette.background.paper, 0.95),
                    backdropFilter: 'blur(10px)',
                }}
            >
                <Stack direction="row" spacing={1.5} sx={{ maxWidth: 1100, mx: 'auto' }}>
                    {/* Input ocupa toda a largura central sem limitar página */}
                    <TextField
                        placeholder="Digite sua mensagem..."
                        fullWidth
                        required
                        disabled={loading}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        size="medium"
                        inputRef={inputRef}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                send();
                            }
                        }}
                    />
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={loading || !input.trim()}
                        endIcon={!loading && <SendIcon />}
                        sx={{ minWidth: 140 }}
                    >
                        {loading ? <CircularProgress size={20} /> : 'Enviar'}
                    </Button>
                </Stack>
            </Box>
        </Box>
    );
};
