import { defineConfig } from 'vite';

// React JSX is compiled by Vite's built-in esbuild (no React plugin needed).
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  server: { port: 5173 },
});
