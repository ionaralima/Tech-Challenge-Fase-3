import { API_URL } from '../config'
import type { CorpoErro, DetalheErro } from './types'

// Erro de API no formato do contrato: código, mensagem e detalhes por campo.
// status 0 = falha de rede (API fora do ar, sem internet, CORS).
export class ApiError extends Error {
  readonly status: number
  readonly codigo: string
  readonly detalhes: DetalheErro[]

  constructor(status: number, codigo: string, mensagem: string, detalhes: DetalheErro[] = []) {
    super(mensagem)
    this.name = 'ApiError'
    this.status = status
    this.codigo = codigo
    this.detalhes = detalhes
  }

  // Detalhes em mapa campo → mensagem, para exibir junto de cada campo.
  porCampo(): Record<string, string> {
    return Object.fromEntries(this.detalhes.map((d) => [d.campo, d.mensagem]))
  }
}

interface Opcoes {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  token?: string | null
  query?: Record<string, string | number | undefined>
  signal?: AbortSignal
}

export async function requisicao<T>(rota: string, { method = 'GET', body, token, query, signal }: Opcoes = {}): Promise<T> {
  const url = new URL(API_URL + rota, window.location.origin)
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== '') url.searchParams.set(k, String(v))
  }

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let resposta: Response
  try {
    resposta = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal })
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === 'AbortError') throw erro
    throw new ApiError(0, 'FALHA_DE_REDE', 'Não foi possível se comunicar com o servidor.')
  }

  // Respostas 204 não têm corpo, e a interface não tenta lê-lo.
  if (resposta.status === 204) return undefined as T

  const texto = await resposta.text()
  let dados: unknown = null
  try {
    dados = texto ? JSON.parse(texto) : null
  } catch {
    dados = null
  }

  if (!resposta.ok) {
    const e = (dados ?? {}) as Partial<CorpoErro>
    throw new ApiError(resposta.status, e.codigo ?? 'ERRO_INESPERADO', e.mensagem ?? 'Erro inesperado.', e.detalhes ?? [])
  }
  return dados as T
}
