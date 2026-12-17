import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { existsSync } from 'node:fs';
import vercel from './vercel.json' with { type: 'json' };

export default defineConfig({
  build: {
    manifest: true,
    rollupOptions: { input: ['index.html', 'src/blog/client.tsx'] },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'blog-development',
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          const url = new URL(req.url || '/', 'http://localhost');
          const path = url.pathname.replace(/\/$/, '');
          const redirect = vercel.redirects.find((r) => r.source === path);
          if (redirect) {
            res
              .writeHead(308, { Location: redirect.destination + url.search })
              .end();
            return;
          }
          if (
            /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/.test(path) &&
            existsSync('dist' + path + '/index.html')
          ) {
            req.url = path + '/index.html' + url.search;
          } else if (path && !path.includes('.')) {
            res.writeHead(404).end('Page not found');
            return;
          }
          next();
        });
      },
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const url = new URL(req.url || '/', 'http://localhost');
          const path = url.pathname.replace(/\/$/, '');
          if (
            path !== '/blog.html' &&
            !/^\/(blog|research|topics|references|publications|life-sciences)(\/|$)/.test(
              path,
            )
          )
            return next();
          const redirect = vercel.redirects.find((r) => r.source === path);
          if (redirect) {
            res
              .writeHead(308, { Location: redirect.destination + url.search })
              .end();
            return;
          }
          try {
            const { pages } = await server.ssrLoadModule(
              '/src/blog/catalog.ts',
            );
            const post = pages.find((p: { path: string }) => p.path === path);
            if (!post) {
              res.writeHead(404).end('Publication not found');
              return;
            }
            const { renderBlog } = await server.ssrLoadModule(
              '/src/blog/render.tsx',
            );
            const html = await renderBlog(post, '/src/blog/client.tsx', [
              '/src/blog/blog.css',
            ]);
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(await server.transformIndexHtml(path, html));
          } catch (error) {
            next(error);
          }
        });
      },
    },
    {
      name: 'static-route-fallbacks',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url?.split('?')[0] === '/cyb.htm') req.url = '/index.html';
          next();
        });
      },
    },
  ],
});
