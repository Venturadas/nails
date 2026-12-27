import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// O Astro gera HTML estático: a página chega pronta e só o que é interativo
// (as cenas 3D e os controles) carrega JavaScript.
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
    // O Three.js passa do limite padrão de aviso, mas é carregado sob demanda.
    build: { chunkSizeWarningLimit: 800 },
  },
});
