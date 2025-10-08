import express from 'express';
import { auth } from '../middleware/auth.js';
import { all, run } from '../db.js';

const router = express.Router();

// Lista todas as memórias do usuário (simples, pode ser filtrada futuramente)
router.get('/', auth, (req, res) => {
    const rows = all(
        'SELECT id, content, tags, importance, created_at FROM memory_items WHERE user_id=? ORDER BY id DESC',
        [req.user.id]
    );
    res.json(rows);
});

// (Opcional) remover uma memória específica
router.delete('/:id', auth, (req, res) => {
    const { id } = req.params;
    // Garantir que pertence ao usuário
    run('DELETE FROM memory_items WHERE id=? AND user_id=?', [id, req.user.id]);
    res.json({ ok: true });
});

export default router;
