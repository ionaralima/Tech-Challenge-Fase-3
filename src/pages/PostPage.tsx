// US003 Ler post completo · US004 Comentar em um post (somente aluno ou professor autenticado)
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, FileX, LogIn, Send, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { api, ApiError, type Comentario, type Post } from '../api'
import { Cartao, Esqueleto, Etiqueta, LinkTexto, LinkVoltar, Pagina, Spinner } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { ariaCampo, Campo, Textarea } from '../components/ui/Campo'
import { Carregando, ErroCarregar, Vazio } from '../components/ui/Estados'
import { useSession } from '../context/SessionContext'
import { useTitulo } from '../hooks/useTitulo'
import { dataHora } from '../utils/formato'
import { guardarRascunho, recuperarRascunho } from '../utils/rascunho'
import { CHAVE_ULTIMA_LISTA } from './InicioPage'

type Estado = { status: 'carregando' } | { status: 'ok'; post: Post } | { status: 'naoEncontrado' } | { status: 'erro' }

export function PostPage() {
  const { id = '' } = useParams()
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  useTitulo(estado.status === 'ok' ? estado.post.titulo : estado.status === 'naoEncontrado' ? 'Post não encontrado' : null)

  useEffect(() => {
    const controle = new AbortController()
    setEstado({ status: 'carregando' })
    api
      .obterPost(id, controle.signal)
      .then((post) => setEstado({ status: 'ok', post }))
      .catch((erro) => {
        if (controle.signal.aborted) return
        setEstado({ status: erro instanceof ApiError && erro.status === 404 ? 'naoEncontrado' : 'erro' })
      })
    return () => controle.abort()
  }, [id, tentativa])

  // "Voltar" leva à lista como estava (página e busca).
  const voltar = sessionStorage.getItem(CHAVE_ULTIMA_LISTA) ?? '/'

  return (
    <Pagina $largura="leitura">
      <LinkVoltar as={Link} to={voltar}>
        <ArrowLeft aria-hidden />
        Voltar aos posts
      </LinkVoltar>

      {estado.status === 'carregando' && (
        <ColunaEsqueleto aria-busy="true" aria-label="Carregando post">
          <Esqueleto $altura="2.25rem" $largura="80%" />
          <Esqueleto $largura="50%" />
          <Esqueleto $altura="10rem" />
        </ColunaEsqueleto>
      )}
      {estado.status === 'erro' && <ErroCarregar mensagem="Não foi possível carregar o post." onTentarNovamente={() => setTentativa((t) => t + 1)} />}
      {estado.status === 'naoEncontrado' && (
        <Vazio icone={FileX} titulo="Post não encontrado." descricao="Ele pode ter sido excluído ou o endereço está incorreto.">
          <LinkTexto as={Link} to="/">
            Ir para a lista de posts
          </LinkTexto>
        </Vazio>
      )}
      {estado.status === 'ok' && (
        <>
          <Artigo post={estado.post} />
          <Comentarios postId={estado.post.id} />
        </>
      )}
    </Pagina>
  )
}

function Artigo({ post }: { post: Post }) {
  // O conteúdo é exibido como texto, nunca como HTML (RNF006), e preserva os parágrafos.
  const paragrafos = post.conteudo.split(/\n\s*\n/)
  return (
    <ArtigoEstilo>
      <header>
        <h1>{post.titulo}</h1>
        <MetaArtigo>
          <span>
            <UserRound aria-hidden />
            {post.autor}
          </span>
          <span>
            Publicado em <time dateTime={post.criadoEm}>{dataHora(post.criadoEm)}</time>
          </span>
          {post.atualizadoEm && (
            <span>
              Atualizado em <time dateTime={post.atualizadoEm}>{dataHora(post.atualizadoEm)}</time>
            </span>
          )}
        </MetaArtigo>
      </header>
      <Corpo>
        {paragrafos.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </Corpo>
    </ArtigoEstilo>
  )
}

const ROTULO_PERFIL = { ALUNO: 'Aluno', PROFESSOR: 'Professor' } as const
const MAX_COMENTARIO = 1000

type EstadoLista = { status: 'carregando' } | { status: 'ok'; itens: Comentario[] } | { status: 'erro' }

function Comentarios({ postId }: { postId: string }) {
  const { sessao, token, expirou } = useSession()
  const perfil = sessao?.usuario.perfil
  const podeComentar = perfil === 'ALUNO' || perfil === 'PROFESSOR'
  const chaveRascunho = `comentario:${sessao?.usuario.id}:${postId}`

  const [lista, setLista] = useState<EstadoLista>({ status: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  const [texto, setTexto] = useState(() => (podeComentar ? (recuperarRascunho<string>(chaveRascunho) ?? '') : ''))
  const [erro, setErro] = useState<string>()
  const [envio, setEnvio] = useState<{ status: 'parado' | 'enviando' | 'ok' } | { status: 'erro'; mensagem: string }>({ status: 'parado' })

  useEffect(() => {
    const controle = new AbortController()
    setLista({ status: 'carregando' })
    api
      .listarComentarios(postId, controle.signal)
      .then((itens) => setLista({ status: 'ok', itens }))
      .catch(() => !controle.signal.aborted && setLista({ status: 'erro' }))
    return () => controle.abort()
  }, [postId, tentativa])

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const t = texto.trim()
    const mensagem = !t ? 'Escreva o comentário.' : t.length > MAX_COMENTARIO ? 'Use no máximo 1.000 caracteres.' : undefined
    setErro(mensagem)
    if (mensagem) {
      document.getElementById('comentario')?.focus()
      return
    }
    setEnvio({ status: 'enviando' })
    try {
      const novo = await api.comentar(token() ?? '', postId, t)
      setLista((l) => ({ status: 'ok', itens: [...(l.status === 'ok' ? l.itens : []), novo] }))
      setTexto('')
      setEnvio({ status: 'ok' })
    } catch (falha) {
      if (falha instanceof ApiError && falha.status === 401) {
        guardarRascunho(chaveRascunho, texto)
        expirou()
        return
      }
      if (falha instanceof ApiError && falha.status === 400) {
        setErro(falha.porCampo().texto ?? 'Confira o comentário.')
        setEnvio({ status: 'parado' })
        return
      }
      setEnvio({
        status: 'erro',
        mensagem: falha instanceof ApiError && falha.status === 404 ? 'Este post não existe mais.' : 'Não foi possível publicar o comentário. Tente novamente.',
      })
    }
  }

  const total = lista.status === 'ok' ? lista.itens.length : 0

  return (
    <SecaoComentarios aria-labelledby="titulo-comentarios">
      <h2 id="titulo-comentarios">
        Comentários {total > 0 && <Contagem>({total})</Contagem>}
      </h2>

      {lista.status === 'carregando' && <Carregando texto="Carregando comentários…" />}
      {lista.status === 'erro' && <ErroCarregar mensagem="Não foi possível carregar os comentários." onTentarNovamente={() => setTentativa((t) => t + 1)} />}
      {lista.status === 'ok' && total === 0 && <TextoSuave>Nenhum comentário ainda.</TextoSuave>}
      {lista.status === 'ok' && total > 0 && (
        <ListaComentarios>
          {lista.itens.map((c) => (
            <ItemComentario key={c.id} as="li">
              <CabecalhoComentario>
                <span>
                  <strong>{c.nome}</strong>
                  <Etiqueta $tipo={c.perfil === 'PROFESSOR' ? 'primaria' : 'secundaria'}>{ROTULO_PERFIL[c.perfil]}</Etiqueta>
                </span>
                <time dateTime={c.criadoEm}>{dataHora(c.criadoEm)}</time>
              </CabecalhoComentario>
              <p>{c.texto}</p>
            </ItemComentario>
          ))}
        </ListaComentarios>
      )}

      {!sessao && (
        <Convite>
          <div>
            <strong>Entre para comentar</strong>
            <TextoSuave>Alunos e professores comentam com a própria conta.</TextoSuave>
          </div>
          <Button as={Link} to={`/login?next=${encodeURIComponent(`/post/${postId}`)}`}>
            <LogIn aria-hidden />
            Entrar
          </Button>
        </Convite>
      )}

      {sessao && !podeComentar && <TextoSuave>Somente alunos e professores comentam nos posts.</TextoSuave>}

      {sessao && podeComentar && (
        <Formulario onSubmit={enviar} noValidate>
          <Campo
            id="comentario"
            rotulo="Seu comentário"
            erro={erro}
            contador={{ atual: texto.length, max: MAX_COMENTARIO }}
            ajuda={
              <>
                Comentando como <strong>{sessao.usuario.nome}</strong> · {ROTULO_PERFIL[perfil]}
              </>
            }
          >
            <Textarea
              {...ariaCampo('comentario', erro)}
              rows={3}
              maxLength={MAX_COMENTARIO}
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value)
                if (erro) setErro(undefined)
              }}
            />
          </Campo>
          <Envio>
            <Button type="submit" disabled={envio.status === 'enviando'}>
              {envio.status === 'enviando' ? <Spinner /> : <Send aria-hidden />}
              Comentar
            </Button>
            <StatusEnvio aria-live="polite" $erro={envio.status === 'erro'}>
              {envio.status === 'erro' && envio.mensagem}
              {envio.status === 'ok' && 'Comentário publicado.'}
            </StatusEnvio>
          </Envio>
        </Formulario>
      )}
    </SecaoComentarios>
  )
}

const ColunaEsqueleto = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(4)};
`

const ArtigoEstilo = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(6)};

  header { display: flex; flex-direction: column; gap: ${({ theme }) => theme.espaco(3)}; }
  h1 { font-size: clamp(1.75rem, 4vw, 2.25rem); font-weight: 650; }
`

const MetaArtigo = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => `${theme.espaco(1)} ${theme.espaco(4)}`};
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.textoSuave};

  span { display: inline-flex; align-items: center; gap: 0.375rem; }
  svg { width: 0.875rem; height: 0.875rem; }
`

const Corpo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(4)};
  font-size: ${({ theme }) => theme.fonte.leitura};
  line-height: 1.75;

  p { white-space: pre-line; overflow-wrap: anywhere; }
`

const SecaoComentarios = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(4)};
  padding-top: ${({ theme }) => theme.espaco(6)};
  border-top: 1px solid ${({ theme }) => theme.cores.borda};

  h2 { font-size: 1.25rem; font-weight: 600; }
`

const Contagem = styled.span`
  font-weight: 400;
  color: ${({ theme }) => theme.cores.textoSuave};
`

const TextoSuave = styled.p`
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.textoSuave};
`

const ListaComentarios = styled.ol`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(3)};
`

const ItemComentario = styled(Cartao)`
  padding: ${({ theme }) => theme.espaco(4)};
  p { margin-top: ${({ theme }) => theme.espaco(1.5)}; white-space: pre-line; overflow-wrap: anywhere; line-height: 1.6; }
`

const CabecalhoComentario = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(2)};

  > span { display: inline-flex; align-items: center; gap: ${({ theme }) => theme.espaco(2)}; }
  strong { font-weight: 600; }
  time { font-size: 0.75rem; color: ${({ theme }) => theme.cores.textoSuave}; }
`

const caixaSuave = `
  display: flex;
  gap: 1rem;
  padding: 1.25rem;
  border-radius: 0.875rem;
`

const Convite = styled.div`
  ${caixaSuave}
  flex-direction: column;
  align-items: flex-start;
  border: 1px solid ${({ theme }) => theme.cores.borda};
  background: ${({ theme }) => theme.cores.suave};

  strong { display: block; font-weight: 600; }

  @media (min-width: 480px) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`

const Formulario = styled.form`
  ${caixaSuave}
  flex-direction: column;
  border: 1px solid ${({ theme }) => theme.cores.borda};
  background: ${({ theme }) => theme.cores.suave};
`

const Envio = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(3)};
`

const StatusEnvio = styled.p<{ $erro: boolean }>`
  font-size: ${({ theme }) => theme.fonte.pequena};
  font-weight: 500;
  color: ${({ theme, $erro }) => ($erro ? theme.cores.perigo : theme.cores.sucesso)};
`
