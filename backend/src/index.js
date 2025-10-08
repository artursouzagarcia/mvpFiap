import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import userRoutes from './routes/user.js';
import memoryRoutes from './routes/memory.js';
import { dbReady } from './db.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/user', userRoutes);
app.use('/api/memory', memoryRoutes);

const PORT = process.env.PORT || 3001;
await dbReady();
app.listen(PORT, () => console.log('Backend ouvindo na porta ' + PORT));
