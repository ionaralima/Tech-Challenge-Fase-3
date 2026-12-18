// US001 Listar posts · US002 Buscar posts por palavra-chave
import { useEffect, useRef, useState } from 'react'
import { NotebookText, Search, SearchX, UserRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import styled from 'styled-components'
import { api, ApiError, type Pagina as PaginaApi, type PostResumo } from '../api'
import { Cartao, Esqueleto, Pagina, SomenteLeitor, Subtitulo, Titulo } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Campo'
import { ErroCarregar, Vazio } from '../components/ui/Estados'
import { Paginacao } from '../components/ui/Paginacao'
import { useDebounced } from '../hooks/useDebounced'
import { useTitulo } from '../hooks/useTitulo'
import { data } from '../utils/formato'

const LIMITE = 9
export const CHAVE_ULTIMA_LISTA = 'mural-da-turma:ultima-lista'

type Estado =
  | { status: 'carregando' }
  | { status: 'ok'; res: PaginaApi<PostResumo>; termo: string }
  | { status: 'erro' }
  | { status: 'invalido' }

export function InicioPage() {
  useTitulo(null)
  const [params, setParams] = useSearchParams()
  const pagina = Math.max(1, Number(params.get('pagina')) || 1)
  const [busca, setBusca] = useState(params.get('busca') ?? '')
  const termo = useDebounced(busca.trim(), 300)
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  const campoBusca = useRef<HTMLInputElement>(null)

  // A busca fica no endereço (dá para compartilhar e voltar) e sempre recomeça na página 1.
  useEffect(() => {
    if (termo === (params.get('busca') ?? '')) return
    setParams(termo ? { busca: termo } : {}, { replace: true })
  }, [termo, params, setParams])

  useEffect(() => {
    const termoUrl = params.get('busca') ?? ''
    const controle = new AbortController()
    setEstado((e) => (e.status === 'ok' ? e : { status: 'carregando' }))
    sessionStorage.setItem(CHAVE_ULTIMA_LISTA, window.location.pathname + window.location.search)

    // Respostas de buscas antigas são canceladas, para não sobrescrever a mais recente.
    api
      .listarPosts({ pagina, limite: LIMITE, busca: termoUrl || undefined }, controle.signal)
      .then((res) => {
        // Página além do fim (posts excluídos): vai para a última que existe.
        if (res.total > 0 && pagina > res.totalPaginas) {
          setParams((p) => (p.set('pagina', String(res.totalPaginas)), p), { replace: true })
          return
        }
        setEstado({ status: 'ok', res, termo: termoUrl })
      })
      .catch((erro) => {
        if (controle.signal.aborted) return
        setEstado({ status: erro instanceof ApiError && erro.status === 400 ? 'invalido' : 'erro' })
      })
    return () => controle.abort()
  }, [params, pagina, tentativa, setParams])

  const irParaPagina = (p: number) => {
    setParams((atual) => (atual.set('pagina', String(p)), atual))
    window.scrollTo({ top: 0 })
  }

  const limparBusca = () => {
    setBusca('')
    campoBusca.current?.focus()
  }

  const carregandoPrimeiraVez = estado.status === 'carregando'

  return (
    <Pagina>
      <Topo>
        <div>
          <Titulo>Posts das aulas</Titulo>
          <Subtitulo>Conteúdos, atividades e avisos publicados pelos professores.</Subtitulo>
        </div>
        <Busca role="search" onSubmit={(e) => e.preventDefault()}>
          <SomenteLeitor as="label" htmlFor="busca">
            Buscar posts
          </SomenteLeitor>
          <Search aria-hidden />
          <Input
            ref={campoBusca}
            id="busca"
            type="search"
            maxLength={100}
            placeholder="Buscar por título, conteúdo ou autor"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </Busca>
      </Topo>

      <Resumo aria-live="polite">
        {estado.status === 'ok' && estado.termo && estado.res.total > 0 &&
          `${estado.res.total} ${estado.res.total === 1 ? 'post encontrado' : 'posts encontrados'} para “${estado.termo}”`}
      </Resumo>

      {carregandoPrimeiraVez && (
        <Grade aria-busy="true" aria-label="Carregando posts">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i}>
              <CartaoPost as="div">
                <Esqueleto $altura="1.25rem" $largura="80%" />
                <Esqueleto $largura="40%" />
                <Esqueleto $altura="4rem" />
              </CartaoPost>
            </li>
          ))}
        </Grade>
      )}

      {estado.status === 'erro' && <ErroCarregar mensagem="Não foi possível carregar os posts." onTentarNovamente={() => setTentativa((t) => t + 1)} />}

      {estado.status === 'invalido' && <p role="alert">Use no máximo 100 caracteres na busca.</p>}

      {estado.status === 'ok' && estado.res.total === 0 && !estado.termo && (
        <Vazio icone={NotebookText} titulo="Ainda não há posts publicados." descricao="Quando os professores publicarem, os posts aparecerão aqui." />
      )}

      {estado.status === 'ok' && estado.res.total === 0 && estado.termo && (
        <Vazio icone={SearchX} titulo={`Nenhum post encontrado para “${estado.termo}”`} descricao="Confira a grafia ou tente outras palavras.">
          <Button $variante="contorno" onClick={limparBusca}>
            Limpar busca
          </Button>
        </Vazio>
      )}

      {estado.status === 'ok' && estado.res.total > 0 && (
        <>
          <Grade>
            {estado.res.itens.map((post) => (
              <li key={post.id}>
                <CartaoPost as={Link} to={`/post/${post.id}`}>
                  <h2>{post.titulo}</h2>
                  <Meta>
                    <UserRound aria-hidden />
                    {post.autor}
                    <span aria-hidden="true">·</span>
                    <time dateTime={post.criadoEm}>{data(post.criadoEm)}</time>
                  </Meta>
                  <p>{post.descricao}</p>
                </CartaoPost>
              </li>
            ))}
          </Grade>
          <Paginacao pagina={estado.res.pagina} totalPaginas={estado.res.totalPaginas} onMudar={irParaPagina} />
        </>
      )}
    </Pagina>
  )
}

const Topo = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(4)};

  > div { display: flex; flex-direction: column; gap: ${({ theme }) => theme.espaco(1)}; }

  @media (min-width: ${({ theme }) => theme.tela.tablet}) {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
`

const Busca = styled.form`
  position: relative;
  width: 100%;

  > svg {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    width: 1rem;
    height: 1rem;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.cores.textoSuave};
    pointer-events: none;
  }
  input { padding-left: 2.25rem; }

  @media (min-width: ${({ theme }) => theme.tela.tablet}) {
    width: 24rem;
  }
`

const Resumo = styled.p`
  min-height: 1.25rem;
  margin-top: -${({ theme }) => theme.espaco(2)};
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.textoSuave};
`

const Grade = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.espaco(4)};
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
`

const CartaoPost = styled(Cartao)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(2)};
  height: 100%;
  padding: ${({ theme }) => theme.espaco(5)};
  text-decoration: none;
  transition: border-color 0.15s, background-color 0.15s;

  h2 { font-size: 1.125rem; font-weight: 600; line-height: 1.35; }
  p { font-size: ${({ theme }) => theme.fonte.pequena}; line-height: 1.6; color: ${({ theme }) => theme.cores.textoSuave}; }

  &:is(a):hover {
    border-color: ${({ theme }) => theme.cores.foco};
    background: ${({ theme }) => theme.cores.suave};
  }
`

const Meta = styled.span`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.375rem;
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.textoSuave};
  svg { width: 0.875rem; height: 0.875rem; }
`
