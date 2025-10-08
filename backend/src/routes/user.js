import express from 'express';
import { auth } from '../middleware/auth.js';
import { get, run } from '../db.js';

const router = express.Router();

router.get('/me', auth, (req, res) => {
    const user = get('SELECT id, name, email, personality_json FROM users WHERE id=?', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'Não encontrado' });
    res.json({ ...user, personality: JSON.parse(user.personality_json || '{}') });
});

router.put('/personality', auth, (req, res) => {
    const { personality } = req.body;
    run('UPDATE users SET personality_json=? WHERE id=?', [JSON.stringify(personality || {}), req.user.id]);
    res.json({ ok: true });
});

// Atualização completa de perfil (nome + personalidade). Email não é alterado aqui.
router.put('/me', auth, (req, res) => {
    const { name, personality } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Nome inválido' });
    }
    const personalityJson = JSON.stringify(personality || {});
    run('UPDATE users SET name=?, personality_json=? WHERE id=?', [name.trim(), personalityJson, req.user.id]);
    const user = get('SELECT id, name, email, personality_json FROM users WHERE id=?', [req.user.id]);
    res.json({ ...user, personality: JSON.parse(user.personality_json || '{}') });
});

export default router;
