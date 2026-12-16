import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import posts from './src/blog/posts.json' with { type: 'json' };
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
            path === '/blog' ||
            posts.some((p) => path === '/blog/' + p.slug)
          ) {
            req.url = path + '/index.html' + url.search;
          } else if (
            path.startsWith('/blog/') &&
            !path.endsWith('/index.html')
          ) {
            res.writeHead(404).end('Article not found');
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
            path !== '/blog' &&
            !path.startsWith('/blog/')
          )
            return next();
          const redirect = vercel.redirects.find((r) => r.source === path);
          if (redirect) {
            res
              .writeHead(308, { Location: redirect.destination + url.search })
              .end();
            return;
          }
          const post = posts.find((p) => path === '/blog/' + p.slug);
          if (!post && path !== '/blog') {
            res.writeHead(404).end('Article not found');
            return;
          }
          try {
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
