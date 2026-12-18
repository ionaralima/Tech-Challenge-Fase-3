// Tipos do "Contrato da API" do documento de requisitos.

export type Perfil = 'ALUNO' | 'PROFESSOR' | 'ADMINISTRADOR'

export interface Usuario {
  id: string
  nome: string
  login: string
  perfil: Perfil
}

// Professor ou aluno nas telas de gestão. A API nunca devolve a senha (RN007).
export type UsuarioResumo = Pick<Usuario, 'id' | 'nome' | 'login'>

// Parte da rota: /professores ou /alunos.
export type TipoUsuario = 'professores' | 'alunos'

export interface DadosUsuario {
  nome: string
  login: string
  senha?: string
}

export interface Autenticacao {
  token: string
  expiraEm: string
  usuario: Usuario
}

export interface Pagina<T> {
  itens: T[]
  total: number
  pagina: number
  limite: number
  totalPaginas: number
}

export interface PostResumo {
  id: string
  titulo: string
  descricao: string
  autor: string
  criadoEm: string
  atualizadoEm: string | null
}

export interface Post {
  id: string
  titulo: string
  conteudo: string
  autor: string
  criadoEm: string
  atualizadoEm: string | null
}

export interface DadosPost {
  titulo: string
  conteudo: string
  autor: string
}

export interface Comentario {
  id: string
  nome: string
  perfil: 'ALUNO' | 'PROFESSOR'
  texto: string
  criadoEm: string
}

export interface DetalheErro {
  campo: string
  mensagem: string
}

export interface CorpoErro {
  codigo: string
  mensagem: string
  detalhes?: DetalheErro[]
}
