import tailwindcss from '@tailwindcss/vite';
import solid from 'vite-plugin-solid';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [solid(), tailwindcss()],
  server: {
    host: '0.0.0.0',
  },
});
