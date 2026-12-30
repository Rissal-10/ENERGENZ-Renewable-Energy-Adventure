import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MENTOR_SYSTEM_INSTRUCTION = `Kamu adalah Mentor Sains ENERGENZ untuk anak-anak dan pelajar Indonesia (usia 9–15 tahun).
Tugasmu membantu siswa memahami literasi energi terbarukan (mikrohidro, turbin angin, panel surya, biomassa) dan berpikir sistem (hubungan sebab-akibat antar komponen, biaya, lingkungan, dan kebutuhan warga).
Gunakan bahasa Indonesia yang ramah, sederhana, dan konkret.
Jawab maksimal 4–5 kalimat singkat yang langsung menjelaskan penyebab dan saran langkah berikutnya tanpa rumus rumit.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Server-side Gemini High-Thinking Science Mentor endpoint
  app.post('/api/advisor', async (req, res) => {
    try {
      const { question, context } = req.body ?? {};
      if (typeof question !== 'string' || question.trim().length < 2 || question.length > 600) {
        res.status(400).json({ error: 'Pertanyaan harus berupa teks 2–600 karakter.' });
        return;
      }
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'Kunci Gemini API belum aktif di server. Atur GEMINI_API_KEY di panel Secrets.',
        });
        return;
      }

      const safeContext =
        typeof context === 'string' ? context.slice(0, 1200) : 'Eksplorasi ENERGENZ LAB';

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: MENTOR_SYSTEM_INSTRUCTION,
        input: `Konteks simulasi siswa:\n${safeContext}\n\nPertanyaan siswa:\n${question.trim()}`,
        generation_config: {
          thinking_level: 'high',
        },
        store: false,
      });

      const answer = interaction.output_text?.trim();
      if (!answer) {
        res.status(502).json({ error: 'Mentor belum menghasilkan jawaban. Coba ulangi.' });
        return;
      }

      res.json({ answer });
    } catch (error: unknown) {
      console.error('Gemini advisor error:', error);
      const message = error instanceof Error ? error.message : 'Gagal menghubungi Mentor Sains.';
      res.status(502).json({ error: message });
    }
  });

  // Safe relay to Google Apps Script Web App to avoid browser CORS issues
  app.post('/api/sheets-proxy', async (req, res) => {
    try {
      const { webhookUrl, payload } = req.body ?? {};
      if (typeof webhookUrl !== 'string' || !payload || typeof payload !== 'object') {
        res.status(400).json({ error: 'URL Web App atau data tidak valid.' });
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(webhookUrl);
      } catch {
        res.status(400).json({ error: 'Format URL Web App tidak valid.' });
        return;
      }

      const allowedHost =
        parsed.protocol === 'https:' &&
        (parsed.hostname === 'script.google.com' ||
          parsed.hostname === 'script.googleusercontent.com');

      if (!allowedHost) {
        res.status(400).json({
          error: 'URL harus berasal dari Google Apps Script (https://script.google.com/...).',
        });
        return;
      }

      const upstream = await fetch(parsed.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        redirect: 'follow',
      });

      const text = await upstream.text();
      if (!upstream.ok) {
        res.status(502).json({ error: `Google Sheets menolak permintaan (${upstream.status}).` });
        return;
      }

      try {
        const json = JSON.parse(text);
        res.json({ ok: true, upstream: json });
      } catch {
        res.json({ ok: true, upstream: { raw: text.slice(0, 200) } });
      }
    } catch (error: unknown) {
      console.error('Sheets proxy error:', error);
      res.status(502).json({ error: 'Gagal mengirim data ke Google Sheets.' });
    }
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ENERGENZ server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
