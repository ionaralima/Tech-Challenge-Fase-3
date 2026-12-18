// US010 Administrar posts · US013 Excluir post
import { useCallback, useEffect, useState } from 'react'
import { FilePlus2, NotebookText, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { api, ApiError, type Pagina as PaginaApi, type PostResumo } from '../api'
import { Cartao, Esqueleto, Pagina, Subtitulo, Titulo } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { Confirmar } from '../components/ui/Confirmar'
import { ErroCarregar, Vazio } from '../components/ui/Estados'
import { Paginacao } from '../components/ui/Paginacao'
import { useSession } from '../context/SessionContext'
import { useToast } from '../context/ToastContext'
import { useTitulo } from '../hooks/useTitulo'
import { data } from '../utils/formato'

const LIMITE = 10

type Estado = { status: 'carregando' } | { status: 'ok'; res: PaginaApi<PostResumo> } | { status: 'erro' }

export function AdminPostsPage() {
  useTitulo('Administração')
  const { token, expirou } = useSession()
  const avisar = useToast()
  const [pagina, setPagina] = useState(1)
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  const [excluindo, setExcluindo] = useState<PostResumo | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [erroExclusao, setErroExclusao] = useState<string>()

  const carregar = useCallback(
    (signal?: AbortSignal) =>
      api
        .listarPosts({ pagina, limite: LIMITE }, signal)
        .then((res) => {
          if (res.total > 0 && pagina > res.totalPaginas) setPagina(res.totalPaginas)
          else setEstado({ status: 'ok', res })
        })
        .catch(() => !signal?.aborted && setEstado({ status: 'erro' })),
    [pagina],
  )

  useEffect(() => {
    const controle = new AbortController()
    carregar(controle.signal)
    return () => controle.abort()
  }, [carregar, tentativa])

  const confirmarExclusao = async () => {
    if (!excluindo) return
    setOcupado(true)
    setErroExclusao(undefined)
    try {
      await api.excluirPost(token() ?? '', excluindo.id)
      avisar('Post excluído.')
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 401) return expirou()
      // Já excluído em outra aba: o resultado é o mesmo (US013).
      if (erro instanceof ApiError && erro.status === 404) avisar('Este post já tinha sido excluído.', 'aviso')
      else {
        setErroExclusao('Não foi possível excluir o post. Tente novamente.')
        setOcupado(false)
        return
      }
    }
    setOcupado(false)
    setExcluindo(null)
    await carregar()
  }

  return (
    <Pagina>
      <Topo>
        <div>
          <Titulo>Administração de posts</Titulo>
          <Subtitulo>{estado.status === 'ok' ? `${estado.res.total} ${estado.res.total === 1 ? 'post publicado' : 'posts publicados'}` : ' '}</Subtitulo>
        </div>
        <Button as={Link} to="/admin/novo">
          <FilePlus2 aria-hidden />
          Novo post
        </Button>
      </Topo>

      {estado.status === 'carregando' && (
        <Cartao aria-busy="true" aria-label="Carregando posts" style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
          {Array.from({ length: 5 }, (_, i) => (
            <Esqueleto key={i} $altura="2.5rem" />
          ))}
        </Cartao>
      )}

      {estado.status === 'erro' && <ErroCarregar mensagem="Não foi possível carregar os posts." onTentarNovamente={() => setTentativa((t) => t + 1)} />}

      {estado.status === 'ok' && estado.res.total === 0 && (
        <Vazio icone={NotebookText} titulo="Nenhum post publicado." descricao="Crie o primeiro post para a turma.">
          <Button as={Link} to="/admin/novo">
            <FilePlus2 aria-hidden />
            Criar post
          </Button>
        </Vazio>
      )}

      {estado.status === 'ok' && estado.res.total > 0 && (
        <>
          <Tabela as="div">
            <table>
              <caption className="sr">Posts publicados</caption>
              <thead>
                <tr>
                  <th scope="col">Título</th>
                  <th scope="col">Autor</th>
                  <th scope="col">Publicado em</th>
                  <th scope="col">
                    <span className="sr">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {estado.res.itens.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <Link to={`/post/${post.id}`}>{post.titulo}</Link>
                      <small>
                        {post.autor} · {data(post.criadoEm)}
                      </small>
                    </td>
                    <td>{post.autor}</td>
                    <td>
                      <time dateTime={post.criadoEm}>{data(post.criadoEm)}</time>
                    </td>
                    <td>
                      <Acoes>
                        <Button as={Link} to={`/admin/editar/${post.id}`} $variante="contorno" $tamanho="pequeno" aria-label={`Editar “${post.titulo}”`}>
                          <Pencil aria-hidden />
                          <span>Editar</span>
                        </Button>
                        <Button $variante="perigoContorno" $tamanho="pequeno" onClick={() => setExcluindo(post)} aria-label={`Excluir “${post.titulo}”`}>
                          <Trash2 aria-hidden />
                          <span>Excluir</span>
                        </Button>
                      </Acoes>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Tabela>
          <Paginacao pagina={estado.res.pagina} totalPaginas={estado.res.totalPaginas} onMudar={setPagina} />
        </>
      )}

      <Confirmar
        aberto={!!excluindo}
        titulo="Excluir post?"
        descricao={
          <>
            O post <strong>“{excluindo?.titulo}”</strong> e os comentários dele serão excluídos. Essa ação não pode ser desfeita.
          </>
        }
        confirmar="Excluir"
        destrutivo
        ocupado={ocupado}
        erro={erroExclusao}
        onConfirmar={confirmarExclusao}
        onCancelar={() => {
          setExcluindo(null)
          setErroExclusao(undefined)
        }}
      />
    </Pagina>
  )
}

const Topo = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(4)};
  > div { display: flex; flex-direction: column; gap: ${({ theme }) => theme.espaco(1)}; }
`

const Tabela = styled(Cartao)`
  overflow: hidden;

  table { width: 100%; border-collapse: collapse; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  th {
    padding: 0.75rem 1rem;
    background: ${({ theme }) => theme.cores.suave};
    font-size: ${({ theme }) => theme.fonte.pequena};
    font-weight: 600;
    text-align: left;
    color: ${({ theme }) => theme.cores.textoSuave};
  }
  td {
    padding: 0.875rem 1rem;
    border-top: 1px solid ${({ theme }) => theme.cores.borda};
    vertical-align: middle;
    font-size: ${({ theme }) => theme.fonte.pequena};
    color: ${({ theme }) => theme.cores.textoSuave};
  }
  td:first-child a {
    font-size: ${({ theme }) => theme.fonte.base};
    font-weight: 500;
    color: ${({ theme }) => theme.cores.texto};
    text-decoration: none;
    overflow-wrap: anywhere;
    &:hover { text-decoration: underline; text-underline-offset: 3px; }
  }
  td:first-child small { display: block; margin-top: 0.25rem; }

  /* Telas estreitas: autor e data vão para baixo do título, e os botões ficam só com ícone. */
  th:nth-child(2), th:nth-child(3), td:nth-child(2), td:nth-child(3) { display: none; }
  td:last-child span { display: none; }

  @media (min-width: ${({ theme }) => theme.tela.tablet}) {
    th:nth-child(2), th:nth-child(3), td:nth-child(2), td:nth-child(3) { display: table-cell; white-space: nowrap; }
    td:first-child small { display: none; }
    td:last-child span { display: inline; }
  }
`

const Acoes = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
`
