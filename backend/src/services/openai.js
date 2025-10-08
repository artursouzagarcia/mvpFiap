import OpenAI from 'openai';
let client;
function getClient() {
    if (!process.env.OPENAI_API_KEY) return null;
    if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return client;
}
export async function embed(text) {
    const c = getClient();
    if (!c) return Array(1536).fill(0);
    const res = await c.embeddings.create({ model: 'text-embedding-3-small', input: text });
    return res.data[0].embedding;
}
export async function chatCompletion(messages) {
    const c = getClient();
    if (!c) return { role: 'assistant', content: 'OPENAI_API_KEY não configurada.' };
    const r = await c.chat.completions.create({ model: 'gpt-4o-mini', messages });
    return r.choices[0].message;
}

// Streaming usando a API de chat.completions com stream=true
export async function streamChatCompletion(messages, onDelta) {
    const c = getClient();
    if (!c) {
        onDelta('OPENAI_API_KEY não configurada.');
        return;
    }
    const stream = await c.chat.completions.create({ model: 'gpt-4o-mini', messages, stream: true });
    for await (const part of stream) {
        const delta = part.choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
    }
}
