import { requisicao } from './http'
import type { Autenticacao, Comentario, DadosPost, DadosUsuario, Pagina, Perfil, Post, PostResumo, TipoUsuario, UsuarioResumo } from './types'

export { ApiError } from './http'
export type * from './types'

// Rota de autenticação de cada perfil (US005, US008, US009).
const ROTA_AUTENTICACAO: Record<Perfil, string> = {
  ALUNO: '/alunos/autenticacao',
  PROFESSOR: '/professores/autenticacao',
  ADMINISTRADOR: '/administradores/autenticacao',
}

export const api = {
  autenticar: (perfil: Perfil, login: string, senha: string) =>
    requisicao<Autenticacao>(ROTA_AUTENTICACAO[perfil], { method: 'POST', body: { login, senha } }),

  listarPosts: (params: { pagina?: number; limite?: number; busca?: string }, signal?: AbortSignal) =>
    requisicao<Pagina<PostResumo>>('/posts', { query: params, signal }),

  obterPost: (id: string, signal?: AbortSignal) => requisicao<Post>(`/posts/${encodeURIComponent(id)}`, { signal }),

  criarPost: (token: string, dados: DadosPost) => requisicao<Post>('/posts', { method: 'POST', token, body: dados }),

  atualizarPost: (token: string, id: string, dados: DadosPost) =>
    requisicao<Post>(`/posts/${encodeURIComponent(id)}`, { method: 'PUT', token, body: dados }),

  excluirPost: (token: string, id: string) => requisicao<void>(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE', token }),

  listarComentarios: (postId: string, signal?: AbortSignal) =>
    requisicao<Comentario[]>(`/posts/${encodeURIComponent(postId)}/comentarios`, { signal }),

  // Professores (US017 a US020) e alunos (US021 a US024) têm as mesmas rotas.
  listarUsuarios: (token: string, tipo: TipoUsuario, params: { pagina?: number; limite?: number; login?: string }, signal?: AbortSignal) =>
    requisicao<Pagina<UsuarioResumo>>(`/${tipo}`, { token, query: params, signal }),

  criarUsuario: (token: string, tipo: TipoUsuario, dados: DadosUsuario) =>
    requisicao<UsuarioResumo>(`/${tipo}`, { method: 'POST', token, body: dados }),

  atualizarUsuario: (token: string, tipo: TipoUsuario, id: string, dados: DadosUsuario) =>
    requisicao<UsuarioResumo>(`/${tipo}/${encodeURIComponent(id)}`, { method: 'PUT', token, body: dados }),

  excluirUsuario: (token: string, tipo: TipoUsuario, id: string) =>
    requisicao<void>(`/${tipo}/${encodeURIComponent(id)}`, { method: 'DELETE', token }),

  // O nome e o perfil do autor vêm da conta autenticada (RN016).
  comentar: (token: string, postId: string, texto: string) =>
    requisicao<Comentario>(`/posts/${encodeURIComponent(postId)}/comentarios`, { method: 'POST', token, body: { texto } }),
}
