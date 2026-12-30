import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { handleAdvisorRequest, handleSheetsProxyRequest } from './src/server/handlers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Server-side Gemini High-Thinking Science Mentor endpoint
  app.post('/api/advisor', async (req, res) => {
    const result = await handleAdvisorRequest(req.body);
    res.status(result.status).json(result.body);
  });

  // Safe relay to Google Apps Script Web App to avoid browser CORS issues
  app.post('/api/sheets-proxy', async (req, res) => {
    const result = await handleSheetsProxyRequest(req.body);
    res.status(result.status).json(result.body);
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
