import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: path.resolve(__dirname, 'index.html'),
        background: path.resolve(__dirname, 'src/background/index.ts'),
        content_scholar: path.resolve(__dirname, 'src/content/scholar.ts'),
        content_docs: path.resolve(__dirname, 'src/content/docs.ts'),
      },
      output: {
        entryFileNames: `src/[name]/index.js`,
        chunkFileNames: `src/[name]/index.js`,
        assetFileNames: `assets/[name].[ext]`,
      }
    }
  }
})
