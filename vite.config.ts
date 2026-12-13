import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { profile } from './src/content';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'portfolio-metadata',
      transformIndexHtml: () => [
        { tag: 'title', children: `${profile.name} — Portfolio`, injectTo: 'head' },
        { tag: 'meta', attrs: { name: 'description', content: profile.positioning }, injectTo: 'head' },
      ],
    },
  ],
});
