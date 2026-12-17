import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const entry = (path: string): string => fileURLToPath(new URL(path, import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      // One HTML entry per milestone. Each celebration keeps its own URL:
      //   /       -> 500th PR (original, untouched)
      //   /1000/  -> 1000th PR
      input: {
        main: entry('./index.html'),
        'pr-1000': entry('./1000/index.html'),
      },
    },
  },
})
