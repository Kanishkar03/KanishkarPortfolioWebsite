import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    cssCodeSplit: false,
    modulePreload: false,
    // A classic bundle with inline portrait textures also runs from file://.
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        format: 'iife',
        name: 'KanishkarPortfolio',
        entryFileNames: 'script.js',
        assetFileNames: (asset) =>
          asset.names.some((n) => n.endsWith('.css')) ? 'style.css' : 'assets/[name]-[hash][extname]',
      },
    },
  },
})
