import { all, run } from '../db.js';
import { embed } from './openai.js';

function cosine(a, b) {
    let dot = 0,
        na = 0,
        nb = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        na += a[i] * a[i];
        nb += b[i] * b[i];
    }
    return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
}

export async function retrieveContext(userId, lastUserMessage, limit = 5) {
    const msgs = all(
        'SELECT content, embedding_json FROM conversation_messages WHERE user_id=? ORDER BY id DESC LIMIT 50',
        [userId]
    );
    const mems = all('SELECT content, embedding_json FROM memory_items WHERE user_id=? ORDER BY id DESC LIMIT 50', [
        userId,
    ]);
    const target = await embed(lastUserMessage);
    function scoreRows(rows, weight) {
        return rows.map((r) => {
            let emb = [];
            try {
                emb = JSON.parse(r.embedding_json || '[]');
            } catch {}
            return { content: r.content, score: cosine(target, emb) * weight };
        });
    }
    const scored = [...scoreRows(msgs, 1), ...scoreRows(mems, 1.2)].sort((a, b) => b.score - a.score).slice(0, limit);
    return scored.map((s) => s.content);
}

export async function maybeStoreMemory(userId, userMessage) {
    const keywords = ['gosto', 'prefiro', 'meu nome', 'aniversário', 'objetivo'];
    const lower = userMessage.toLowerCase();
    if (!keywords.some((k) => lower.includes(k))) return;
    const emb = await embed(userMessage);
    run('INSERT INTO memory_items (user_id, content, embedding_json, tags, importance) VALUES (?,?,?,?,?)', [
        userId,
        userMessage,
        JSON.stringify(emb),
        'auto',
        0.6,
    ]);
}
