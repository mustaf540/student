import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import apiRouter from './src/backend/routes/api';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // 1. Core Request Parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 2. Health Endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', serverTime: new Date().toISOString() });
  });

  // 3. Mount Backend Academic Business APIs
  app.use('/api', apiRouter);

  // 4. Vite Dev Server / Static Hosting Fallbacks
  if (process.env.NODE_ENV !== 'production') {
    console.log('Booting in DEVELOPMENT mode. Initializing Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    console.log('Booting in PRODUCTION mode. Serving pre-compiled bundles in dist/...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // 5. Port Ingress Binding
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`===========================================================`);
    console.log(` Student Management System (SMS) Server listening on port ${PORT}`);
    console.log(` Local URL: http://localhost:${PORT}`);
    console.log(`===========================================================`);
  });
}

startServer().catch((err) => {
  console.error('Fatal failure launching Student Management server instance:', err);
});
