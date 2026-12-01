import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { handleProcessMeeting, handleTranslateMinutes, handleTTS } from './api/_lib/handlers.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const PORT = process.env.PORT || 3000;

app.post('/api/process-meeting', async (req, res) => {
  try {
    const result = await handleProcessMeeting(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Error processing meeting:', error);
    res.status(500).json({ error: error.message || 'Internal server error during meeting processing.' });
  }
});

app.post('/api/translate-minutes', async (req, res) => {
  try {
    const result = await handleTranslateMinutes(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('Error translating minutes:', error);
    res.status(500).json({ error: error.message || 'Error translating meeting minutes.' });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    const result = await handleTTS(req.body);
    res.json(result);
  } catch (error: any) {
    console.error('TTS error:', error);
    res.status(500).json({ error: error.message || 'Error generating text-to-speech audio.' });
  }
});

if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.resolve(distPath, 'index.html'));
  });
}

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
