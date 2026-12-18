// API simulada pelo Mock Service Worker. Segue o "Contrato da API" do documento de requisitos:
// mesmas rotas, mesmos códigos HTTP e o mesmo formato de erro. Basta desligar VITE_API_MOCK
// para o front-end falar com a API real.
import { delay, http, HttpResponse } from 'msw'
import { API_URL } from '../config'
import type { Perfil, TipoUsuario } from '../api/types'
import { validarUsuario, type CamposUsuario } from '../utils/validarUsuario'
import { criarBanco, TABELA_DO_PERFIL, type BancoMock, type PostMock, type UsuarioMock } from './seed'

const CHAVE = 'mural-da-turma:api-simulada:v1'
const persistir = typeof localStorage !== 'undefined' && import.meta.env.MODE !== 'test'

function carregar(): BancoMock {
  if (persistir) {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as BancoMock | null
      if (salvo?.posts) return salvo
    } catch {
      /* dados corrompidos: recomeça */
    }
  }
  return criarBanco()
}

let db = carregar()
const salvar = () => {
  if (persistir) localStorage.setItem(CHAVE, JSON.stringify(db))
}
salvar()

// Usado nos testes e pelo README ("restaurar os dados de demonstração").
export function restaurarBanco() {
  db = criarBanco()
  tentativas.clear()
  salvar()
}

const rota = (caminho: string) => `${API_URL}${caminho}`
const agora = () => new Date().toISOString()
const novoId = () => crypto.randomUUID()
const normalizar = (s: unknown) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const erro = (status: number, codigo: string, mensagem: string, detalhes?: { campo: string; mensagem: string }[]) =>
  HttpResponse.json({ codigo, mensagem, ...(detalhes ? { detalhes } : {}) }, { status })

const latencia = () => delay(import.meta.env.MODE === 'test' ? 0 : 300)

// ---------- Autenticação (RN011, RN015, RN018) ----------
const OITO_HORAS = 8 * 60 * 60 * 1000
const QUINZE_MIN = 15 * 60 * 1000
const tentativas = new Map<string, { falhas: number[]; bloqueadoAte: number }>()

function autenticacao(perfil: Perfil) {
  return http.post(rota(`/${TABELA_DO_PERFIL[perfil]}/autenticacao`), async ({ request }) => {
    await latencia()
    const corpo = (await request.json().catch(() => null)) as { login?: string; senha?: string } | null
    if (!corpo) return erro(400, 'JSON_INVALIDO', 'O corpo da requisição não é um JSON válido.')
    const login = String(corpo.login ?? '').trim()
    const senha = String(corpo.senha ?? '')
    const detalhes = [
      ...(!login ? [{ campo: 'login', mensagem: 'Informe o login.' }] : []),
      ...(!senha ? [{ campo: 'senha', mensagem: 'Informe a senha.' }] : []),
    ]
    if (detalhes.length) return erro(400, 'DADOS_INVALIDOS', 'Existem campos inválidos.', detalhes)

    const chave = `${perfil}:${normalizar(login)}`
    const t = tentativas.get(chave) ?? { falhas: [], bloqueadoAte: 0 }
    if (t.bloqueadoAte > Date.now()) return erro(429, 'MUITAS_TENTATIVAS', 'Muitas tentativas. Aguarde 15 minutos.')

    const usuario = db[TABELA_DO_PERFIL[perfil]].find((u) => normalizar(u.login) === normalizar(login))
    if (!usuario || usuario.senha !== senha) {
      t.falhas = t.falhas.filter((f) => f > Date.now() - QUINZE_MIN).concat(Date.now())
      if (t.falhas.length >= 5) t.bloqueadoAte = Date.now() + QUINZE_MIN
      tentativas.set(chave, t)
      if (t.bloqueadoAte > Date.now()) return erro(429, 'MUITAS_TENTATIVAS', 'Muitas tentativas. Aguarde 15 minutos.')
      return erro(401, 'CREDENCIAIS_INVALIDAS', 'Login ou senha inválidos.')
    }
    tentativas.delete(chave)
    const emitidoEm = Date.now()
    return HttpResponse.json({
      token: btoa(JSON.stringify({ perfil, id: usuario.id, emitidoEm })),
      expiraEm: new Date(emitidoEm + OITO_HORAS).toISOString(),
      usuario: { id: usuario.id, nome: usuario.nome, login: usuario.login, perfil },
    })
  })
}

// Devolve o usuário do token, ou a resposta de erro (401/403) que a rota deve enviar.
function autorizar(request: Request, perfis: Perfil[]) {
  const cabecalho = request.headers.get('Authorization') ?? ''
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : ''
  let dados: { perfil: Perfil; id: string; emitidoEm: number } | null = null
  try {
    dados = JSON.parse(atob(token))
  } catch {
    dados = null
  }
  const usuario = dados && db[TABELA_DO_PERFIL[dados.perfil]]?.find((u) => u.id === dados.id)
  const valido =
    dados &&
    usuario &&
    Date.now() < dados.emitidoEm + OITO_HORAS &&
    new Date(usuario.senhaAlteradaEm).getTime() <= dados.emitidoEm
  if (!dados || !usuario || !valido) return { resposta: erro(401, 'NAO_AUTENTICADO', 'Sessão inválida ou expirada.') }
  if (!perfis.includes(dados.perfil)) return { resposta: erro(403, 'ACESSO_NEGADO', 'Seu perfil não tem acesso a esta operação.') }
  return { usuario, perfil: dados.perfil }
}

// ---------- Posts ----------
function descricao(conteudo: string, max = 160) {
  const t = conteudo.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const corte = t.slice(0, max)
  const espaco = corte.lastIndexOf(' ')
  return (espaco > 80 ? corte.slice(0, espaco) : corte).replace(/[\s,.;:]+$/, '') + '…'
}

const resumo = (p: PostMock) => ({ id: p.id, titulo: p.titulo, descricao: descricao(p.conteudo), autor: p.autor, criadoEm: p.criadoEm, atualizadoEm: p.atualizadoEm })
const completo = (p: PostMock) => ({ id: p.id, titulo: p.titulo, conteudo: p.conteudo, autor: p.autor, criadoEm: p.criadoEm, atualizadoEm: p.atualizadoEm })

const LIMITES = { titulo: 150, conteudo: 20000, autor: 150 } as const
const ROTULO = { titulo: 'o título', conteudo: 'o conteúdo', autor: 'o autor' } as const

function validarPost(corpo: Record<string, unknown> | null) {
  const detalhes: { campo: string; mensagem: string }[] = []
  for (const campo of Object.keys(LIMITES) as (keyof typeof LIMITES)[]) {
    const v = String(corpo?.[campo] ?? '').trim()
    if (!v) detalhes.push({ campo, mensagem: `Informe ${ROTULO[campo]}.` })
    else if (v.length > LIMITES[campo]) detalhes.push({ campo, mensagem: `Use no máximo ${LIMITES[campo].toLocaleString('pt-BR')} caracteres.` })
  }
  return detalhes
}

function paginar(url: URL) {
  const pagina = Number(url.searchParams.get('pagina') ?? 1)
  const limite = Number(url.searchParams.get('limite') ?? 20)
  if (!Number.isInteger(pagina) || pagina < 1) return { invalido: 'pagina' }
  if (!Number.isInteger(limite) || limite < 1 || limite > 100) return { invalido: 'limite' }
  return { pagina, limite }
}

// ---------- Professores e alunos (US017 a US024; RN006 a RN009, RN014, RN019) ----------
const GESTAO: Record<TipoUsuario, { perfis: Perfil[]; codigo404: string }> = {
  professores: { perfis: ['ADMINISTRADOR'], codigo404: 'PROFESSOR_NAO_ENCONTRADO' },
  alunos: { perfis: ['ADMINISTRADOR', 'PROFESSOR'], codigo404: 'ALUNO_NAO_ENCONTRADO' },
}

const semSenha = ({ id, nome, login }: UsuarioMock) => ({ id, nome, login })

// Lê e valida o corpo. Uma senha enviada vazia é inválida; para mantê-la, o campo é omitido.
async function lerUsuario(request: Request, exigirSenha: boolean) {
  const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const dados: CamposUsuario = { nome: String(corpo?.nome ?? '').trim(), login: String(corpo?.login ?? '').trim() }
  if (corpo && 'senha' in corpo) dados.senha = String(corpo.senha ?? '')
  const detalhes = Object.entries(validarUsuario(dados, { exigirSenha })).map(([campo, mensagem]) => ({ campo, mensagem }))
  return detalhes.length ? { resposta: erro(400, 'DADOS_INVALIDOS', 'Existem campos inválidos.', detalhes) } : { dados }
}

function rotasDeUsuarios(tipo: TipoUsuario) {
  const { perfis, codigo404 } = GESTAO[tipo]
  const loginEmUso = (login: string, exceto?: string) => db[tipo].some((u) => u.id !== exceto && u.login.toLowerCase() === login.toLowerCase())
  const conflito = () => erro(409, 'LOGIN_JA_CADASTRADO', 'Este login já está em uso.')
  const naoEncontrado = () => erro(404, codigo404, 'Cadastro não encontrado.')

  return [
    http.get(rota(`/${tipo}`), async ({ request }) => {
      await latencia()
      const auth = autorizar(request, perfis)
      if ('resposta' in auth) return auth.resposta
      const url = new URL(request.url)
      const p = paginar(url)
      if ('invalido' in p) return erro(400, 'DADOS_INVALIDOS', 'Parâmetro inválido.', [{ campo: String(p.invalido), mensagem: 'Valor inválido.' }])
      const filtro = (url.searchParams.get('login') ?? '').trim().toLowerCase()
      const lista = db[tipo].filter((u) => u.login.toLowerCase().includes(filtro)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
      const itens = lista.slice((p.pagina - 1) * p.limite, p.pagina * p.limite).map(semSenha)
      return HttpResponse.json({ itens, total: lista.length, pagina: p.pagina, limite: p.limite, totalPaginas: Math.max(1, Math.ceil(lista.length / p.limite)) })
    }),

    http.post(rota(`/${tipo}`), async ({ request }) => {
      await latencia()
      const auth = autorizar(request, perfis)
      if ('resposta' in auth) return auth.resposta
      const lido = await lerUsuario(request, true)
      if (lido.resposta) return lido.resposta
      const { nome, login, senha = '' } = lido.dados
      if (loginEmUso(login)) return conflito()
      const usuario: UsuarioMock = { id: novoId(), nome, login, senha, senhaAlteradaEm: agora() }
      db[tipo].push(usuario)
      salvar()
      return HttpResponse.json(semSenha(usuario), { status: 201 })
    }),

    http.put(rota(`/${tipo}/:id`), async ({ request, params }) => {
      await latencia()
      const auth = autorizar(request, perfis)
      if ('resposta' in auth) return auth.resposta
      const lido = await lerUsuario(request, false)
      if (lido.resposta) return lido.resposta
      const usuario = db[tipo].find((u) => u.id === params.id)
      if (!usuario) return naoEncontrado()
      const { nome, login, senha } = lido.dados
      if (loginEmUso(login, usuario.id)) return conflito()
      Object.assign(usuario, { nome, login }, senha === undefined ? {} : { senha, senhaAlteradaEm: agora() })
      salvar()
      return HttpResponse.json(semSenha(usuario))
    }),

    http.delete(rota(`/${tipo}/:id`), async ({ request, params }) => {
      await latencia()
      const auth = autorizar(request, perfis)
      if ('resposta' in auth) return auth.resposta
      const i = db[tipo].findIndex((u) => u.id === params.id)
      if (i < 0) return naoEncontrado()
      db[tipo].splice(i, 1)
      // Os posts do professor continuam publicados, com o nome do autor (RN014).
      for (const post of db.posts) if (post.professorId === params.id) post.professorId = null
      salvar()
      return new HttpResponse(null, { status: 204 })
    }),
  ]
}

export const handlers = [
  autenticacao('ALUNO'),
  autenticacao('PROFESSOR'),
  autenticacao('ADMINISTRADOR'),
  ...rotasDeUsuarios('professores'),
  ...rotasDeUsuarios('alunos'),

  http.get(rota('/saude'), () => HttpResponse.json({ status: 'ok' })),

  http.get(rota('/posts'), async ({ request }) => {
    await latencia()
    const url = new URL(request.url)
    const p = paginar(url)
    if ('invalido' in p) return erro(400, 'DADOS_INVALIDOS', 'Parâmetro inválido.', [{ campo: String(p.invalido), mensagem: 'Valor inválido.' }])
    const busca = (url.searchParams.get('busca') ?? '').trim()
    if (busca.length > 100) return erro(400, 'DADOS_INVALIDOS', 'Busca muito longa.', [{ campo: 'busca', mensagem: 'Use no máximo 100 caracteres.' }])

    const palavras = normalizar(busca).split(/\s+/).filter(Boolean)
    const lista = db.posts
      .filter((post) => {
        const alvo = normalizar(`${post.titulo} ${post.conteudo} ${post.autor}`)
        return palavras.every((w) => alvo.includes(w))
      })
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.id.localeCompare(a.id))

    const total = lista.length
    const totalPaginas = Math.max(1, Math.ceil(total / p.limite))
    const itens = lista.slice((p.pagina - 1) * p.limite, p.pagina * p.limite).map(resumo)
    return HttpResponse.json({ itens, total, pagina: p.pagina, limite: p.limite, totalPaginas })
  }),

  http.get(rota('/posts/:id'), async ({ params }) => {
    await latencia()
    const post = db.posts.find((p) => p.id === params.id)
    return post ? HttpResponse.json(completo(post)) : erro(404, 'POST_NAO_ENCONTRADO', 'Post não encontrado.')
  }),

  http.post(rota('/posts'), async ({ request }) => {
    await latencia()
    const auth = autorizar(request, ['PROFESSOR'])
    if ('resposta' in auth) return auth.resposta
    const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null
    const detalhes = validarPost(corpo)
    if (detalhes.length) return erro(400, 'DADOS_INVALIDOS', 'Existem campos inválidos.', detalhes)
    const post: PostMock = {
      id: novoId(),
      titulo: String(corpo!.titulo).trim(),
      conteudo: String(corpo!.conteudo).trim(),
      autor: String(corpo!.autor).trim(),
      professorId: auth.usuario.id,
      criadoEm: agora(),
      atualizadoEm: null,
    }
    db.posts.push(post)
    salvar()
    return HttpResponse.json(completo(post), { status: 201 })
  }),

  http.put(rota('/posts/:id'), async ({ request, params }) => {
    await latencia()
    const auth = autorizar(request, ['PROFESSOR'])
    if ('resposta' in auth) return auth.resposta
    const corpo = (await request.json().catch(() => null)) as Record<string, unknown> | null
    const detalhes = validarPost(corpo)
    if (detalhes.length) return erro(400, 'DADOS_INVALIDOS', 'Existem campos inválidos.', detalhes)
    const post = db.posts.find((p) => p.id === params.id)
    if (!post) return erro(404, 'POST_NAO_ENCONTRADO', 'Post não encontrado.')
    Object.assign(post, {
      titulo: String(corpo!.titulo).trim(),
      conteudo: String(corpo!.conteudo).trim(),
      autor: String(corpo!.autor).trim(),
      atualizadoEm: agora(),
    })
    salvar()
    return HttpResponse.json(completo(post))
  }),

  http.delete(rota('/posts/:id'), async ({ request, params }) => {
    await latencia()
    const auth = autorizar(request, ['PROFESSOR'])
    if ('resposta' in auth) return auth.resposta
    const i = db.posts.findIndex((p) => p.id === params.id)
    if (i < 0) return erro(404, 'POST_NAO_ENCONTRADO', 'Post não encontrado.')
    db.posts.splice(i, 1)
    db.comentarios = db.comentarios.filter((c) => c.postId !== params.id) // RN013
    salvar()
    return new HttpResponse(null, { status: 204 })
  }),

  // ---------- Comentários (US004, RN016) ----------
  http.get(rota('/posts/:id/comentarios'), async ({ params }) => {
    await latencia()
    if (!db.posts.some((p) => p.id === params.id)) return erro(404, 'POST_NAO_ENCONTRADO', 'Post não encontrado.')
    const lista = db.comentarios
      .filter((c) => c.postId === params.id)
      .sort((a, b) => a.criadoEm.localeCompare(b.criadoEm))
      .map(({ id, nome, perfil, texto, criadoEm }) => ({ id, nome, perfil, texto, criadoEm }))
    return HttpResponse.json(lista)
  }),

  http.post(rota('/posts/:id/comentarios'), async ({ request, params }) => {
    await latencia()
    const auth = autorizar(request, ['ALUNO', 'PROFESSOR'])
    if ('resposta' in auth) return auth.resposta
    if (!db.posts.some((p) => p.id === params.id)) return erro(404, 'POST_NAO_ENCONTRADO', 'Post não encontrado.')
    const corpo = (await request.json().catch(() => null)) as { texto?: unknown } | null
    const texto = String(corpo?.texto ?? '').trim()
    if (!texto || texto.length > 1000) {
      return erro(400, 'DADOS_INVALIDOS', 'Existem campos inválidos.', [
        { campo: 'texto', mensagem: !texto ? 'Escreva o comentário.' : 'Use no máximo 1.000 caracteres.' },
      ])
    }
    const comentario = {
      id: novoId(),
      postId: String(params.id),
      autorId: auth.usuario.id,
      perfil: auth.perfil as 'ALUNO' | 'PROFESSOR',
      nome: auth.usuario.nome,
      texto,
      criadoEm: agora(),
    }
    db.comentarios.push(comentario)
    salvar()
    const { id, nome, perfil, criadoEm } = comentario
    return HttpResponse.json({ id, nome, perfil, texto, criadoEm }, { status: 201 })
  }),
]
