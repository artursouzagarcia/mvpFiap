import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { get, run } from '../../src/db.js';

const router = express.Router();

const registerSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    personality: z.object({}).passthrough().optional(),
});

router.post('/register', (req, res) => {
    const parse = registerSchema.safeParse(req.body);
    if (!parse.success) return res.status(400).json({ error: parse.error.issues[0].message });
    const { name, email, password, personality } = parse.data;
    const existing = get('SELECT id FROM users WHERE email=?', [email]);
    if (existing) return res.status(400).json({ error: 'Email já cadastrado' });
    const hash = bcrypt.hashSync(password, 10);
    run('INSERT INTO users (name, email, password_hash, personality_json) VALUES (?,?,?,?)', [
        name,
        email,
        hash,
        JSON.stringify(personality || {}),
    ]);
    const user = get('SELECT id, name FROM users WHERE email=?', [email]);
    const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET || 'devsecret', {
        expiresIn: '7d',
    });
    res.json({ token });
});

router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Credenciais inválidas' });
    const user = get('SELECT * FROM users WHERE email=?', [email]);
    if (!user) return res.status(400).json({ error: 'Credenciais inválidas' });
    const ok = bcrypt.compareSync(password, user.password_hash);
    if (!ok) return res.status(400).json({ error: 'Credenciais inválidas' });
    const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET || 'devsecret', {
        expiresIn: '7d',
    });
    res.json({ token });
});

export default router;
