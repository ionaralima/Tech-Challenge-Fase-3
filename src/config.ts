// Endereço da API visto pelo navegador (não o nome interno do serviço no Docker).
// O build falha sem VITE_API_URL: a checagem fica em vite.config.ts.
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

// Com VITE_API_MOCK=true, o Mock Service Worker responde às rotas do contrato no navegador.
export const API_MOCK = import.meta.env.VITE_API_MOCK === 'true'

export const NOME_PRODUTO = 'Mural da Turma'
