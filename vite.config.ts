import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'static-route-fallbacks',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url?.split('?')[0] === '/cyb.htm') req.url = '/index.html';
          next();
        });
      },
      writeBundle({ dir }) {
        if (!dir) return;
        // Static hosts need an entry for old bookmarks and deep links.
        for (const file of ['cyb.htm', '404.html']) {
          copyFileSync(join(dir, 'index.html'), join(dir, file));
        }
      },
    },
  ],
});
