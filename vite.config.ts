/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // O build falha sem o endereço da API, em vez de gerar uma interface que não carrega nada.
  if (command === 'build' && mode !== 'test' && !env.VITE_API_URL) {
    throw new Error('Defina VITE_API_URL (endereço da API visto pelo navegador). Veja .env.example.')
  }

  return {
    plugins: [react()],
    server: { port: 5180 },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      env: { VITE_API_URL: 'http://api.teste', VITE_API_MOCK: 'false' },
      css: false,
    },
  }
})
