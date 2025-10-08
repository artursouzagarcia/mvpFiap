import express from 'express';
import { auth } from '../middleware/auth.js';
import { get, all, run } from '../db.js';
import { chatCompletion, embed, streamChatCompletion } from '../services/openai.js';
import { retrieveContext, maybeStoreMemory } from '../services/memory.js';

const router = express.Router();

router.get('/history', auth, (req, res) => {
    const rows = all(
        'SELECT id, role, content, created_at FROM conversation_messages WHERE user_id=? ORDER BY id ASC',
        [req.user.id]
    );
    res.json(rows);
});

router.post('/message', auth, async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Mensagem vazia' });
    const user = get('SELECT * FROM users WHERE id=?', [req.user.id]);
    const contextPieces = await retrieveContext(user.id, message, 6);
    const system = `Você é um assistente com memória pessoal do usuário. Personalidade: ${
        user.personality_json || '{}'
    }.
Memórias relevantes: \n${contextPieces.map((c, i) => `(${i + 1}) ${c}`).join('\n')}`;
    const messages = [
        { role: 'system', content: system },
        { role: 'user', content: message },
    ];
    const emb = await embed(message);
    run('INSERT INTO conversation_messages (user_id, role, content, embedding_json) VALUES (?,?,?,?)', [
        user.id,
        'user',
        message,
        JSON.stringify(emb),
    ]);
    await maybeStoreMemory(user.id, message);
    const completion = await chatCompletion(messages);
    run('INSERT INTO conversation_messages (user_id, role, content, embedding_json) VALUES (?,?,?,?)', [
        user.id,
        'assistant',
        completion.content,
        JSON.stringify([]),
    ]);
    res.json({ reply: completion.content });
});

// Remove todo o histórico de conversa do usuário
router.delete('/history', auth, (req, res) => {
    run('DELETE FROM conversation_messages WHERE user_id=?', [req.user.id]);
    res.json({ ok: true });
});

// Remove uma mensagem específica do usuário
router.delete('/message/:id', auth, (req, res) => {
    const { id } = req.params;
    const msg = get('SELECT id FROM conversation_messages WHERE id=? AND user_id=?', [id, req.user.id]);
    if (!msg) return res.status(404).json({ error: 'Mensagem não encontrada' });
    run('DELETE FROM conversation_messages WHERE id=?', [id]);
    res.json({ ok: true });
});

// Endpoint de streaming
router.post('/message/stream', auth, async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Mensagem vazia' });
    const user = get('SELECT * FROM users WHERE id=?', [req.user.id]);
    const contextPieces = await retrieveContext(user.id, message, 6);
    const system = `Você é um assistente com memória pessoal do usuário. Personalidade: ${
        user.personality_json || '{}'
    }.
Memórias relevantes: \n${contextPieces.map((c, i) => `(${i + 1}) ${c}`).join('\n')}`;
    const messages = [
        { role: 'system', content: system },
        { role: 'user', content: message },
    ];
    const emb = await embed(message);
    run('INSERT INTO conversation_messages (user_id, role, content, embedding_json) VALUES (?,?,?,?)', [
        user.id,
        'user',
        message,
        JSON.stringify(emb),
    ]);
    await maybeStoreMemory(user.id, message);

    // Cabeçalhos para streaming (usando text/event-stream simplificado ou plain chunked)
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
    res.setHeader('Cache-Control', 'no-cache');

    let full = '';
    try {
        await streamChatCompletion(messages, (delta) => {
            full += delta;
            res.write(delta);
        });
        run('INSERT INTO conversation_messages (user_id, role, content, embedding_json) VALUES (?,?,?,?)', [
            user.id,
            'assistant',
            full,
            JSON.stringify([]),
        ]);
    } catch (e) {
        res.write('\n[ERRO] ' + e.message);
    } finally {
        res.end();
    }
});

export default router;
