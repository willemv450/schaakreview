import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vaste poort: de browser bewaart reviews en puzzelvoortgang per adres.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 4173, strictPort: true },
  preview: { port: 4173, strictPort: true },
})
