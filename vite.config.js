import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // GitHub Pages serves the site at https://sayedmahmoud266.github.io/calendar-svg-creator/
  // (`npm run dev` stays at the root: http://localhost:5173/)
  base: command === 'build' || isPreview ? '/calendar-svg-creator/' : '/',
}))
