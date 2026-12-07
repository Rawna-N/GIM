import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Serves the same /api/assistant handler that Vercel deploys, so the AI assistant
// works under `npm run dev` and `npm run preview` too (key read from .env / .env.local).
function assistantApi() {
  const mount = (server) => {
    server.middlewares.use('/api/assistant', async (req, res) => {
      const { default: handler } = await import('./api/assistant.js');
      return handler(req, res);
    });
  };
  return { name: 'gim-assistant-api', configureServer: mount, configurePreviewServer: mount };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY;
  if (env.ANTHROPIC_MODEL && !process.env.ANTHROPIC_MODEL) process.env.ANTHROPIC_MODEL = env.ANTHROPIC_MODEL;
  return {
    plugins: [react(), assistantApi()],
    server: { port: 5173, open: false },
    build: { outDir: 'dist', sourcemap: false },
  };
});
