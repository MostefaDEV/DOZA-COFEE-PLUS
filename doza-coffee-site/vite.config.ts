import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The prerendered footer shows the build year; the client switches to the live year after hydration.
  define: { 'import.meta.env.VITE_BUILD_YEAR': JSON.stringify(String(new Date().getFullYear())) },
  build: {
    target: 'es2020',
    // Hashed JS/CSS go to /_app so they never mix with the editable images in /assets.
    assetsDir: '_app',
    cssCodeSplit: true,
    // three.js + R3F (~900 kB, ~245 kB gzip) is its own lazy chunk, fetched only after a real
    // gesture on the hero. No manualChunks: with rolldown they also capture shared dependencies
    // (React ended up inside the three chunk). Dynamic imports already split three and gsap/lenis.
    chunkSizeWarningLimit: 1000,
  },
  ssr: {
    noExternal: ['gsap', 'lenis'],
  },
});
