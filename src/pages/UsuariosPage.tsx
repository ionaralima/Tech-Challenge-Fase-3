// US028 Consultar · US031 Excluir professores e alunos (cadastro e edição em UsuarioModal)
import { useCallback, useEffect, useRef, useState } from 'react'
import { GraduationCap, Pencil, Presentation, Search, SearchX, Trash2, UserPlus } from 'lucide-react'
import styled from 'styled-components'
import { api, ApiError, type Pagina as PaginaApi, type TipoUsuario, type UsuarioResumo } from '../api'
import { Cartao, Pagina, SomenteLeitor, Subtitulo, Titulo } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Campo'
import { Confirmar } from '../components/ui/Confirmar'
import { Carregando, ErroCarregar, Vazio } from '../components/ui/Estados'
import { Paginacao } from '../components/ui/Paginacao'
import { useSession } from '../context/SessionContext'
import { useToast } from '../context/ToastContext'
import { useDebounced } from '../hooks/useDebounced'
import { useTitulo } from '../hooks/useTitulo'
import { UsuarioModal } from './UsuarioModal'

const LIMITE = 10

const TEXTOS = {
  professores: { titulo: 'Professores', um: 'professor', descricao: 'Quem pode publicar, editar e excluir posts.', icone: Presentation },
  alunos: { titulo: 'Alunos', um: 'aluno', descricao: 'Quem pode comentar nos posts com a própria conta.', icone: GraduationCap },
} as const

type Estado = { status: 'carregando' } | { status: 'ok'; res: PaginaApi<UsuarioResumo>; termo: string } | { status: 'erro' }

export function UsuariosPage({ tipo }: { tipo: TipoUsuario }) {
  const t = TEXTOS[tipo]
  useTitulo(t.titulo)
  const { token, expirou } = useSession()
  const avisar = useToast()
  const [filtro, setFiltro] = useState('')
  const termo = useDebounced(filtro.trim(), 300)
  const [pagina, setPagina] = useState(1)
  const [estado, setEstado] = useState<Estado>({ status: 'carregando' })
  const [tentativa, setTentativa] = useState(0)
  const [editando, setEditando] = useState<UsuarioResumo | 'novo' | null>(null)
  const [excluindo, setExcluindo] = useState<UsuarioResumo | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [erroExclusao, setErroExclusao] = useState<string>()
  const campoFiltro = useRef<HTMLInputElement>(null)

  const recarregar = useCallback(() => setTentativa((n) => n + 1), [])

  useEffect(() => {
    const controle = new AbortController()
    api
      .listarUsuarios(token() ?? '', tipo, { pagina, limite: LIMITE, login: termo }, controle.signal)
      .then((res) => {
        // Página além do fim (cadastros excluídos): vai para a última que existe.
        if (res.total > 0 && pagina > res.totalPaginas) setPagina(res.totalPaginas)
        else setEstado({ status: 'ok', res, termo })
      })
      .catch((erro) => {
        if (controle.signal.aborted) return
        if (erro instanceof ApiError && erro.status === 401) expirou()
        else setEstado({ status: 'erro' })
      })
    return () => controle.abort()
  }, [tipo, termo, pagina, tentativa, token, expirou])

  // Um filtro novo sempre recomeça na página 1.
  const filtrar = (valor: string) => {
    setFiltro(valor)
    setPagina(1)
  }

  const fecharExclusao = () => {
    setExcluindo(null)
    setErroExclusao(undefined)
  }

  const confirmarExclusao = async () => {
    if (!excluindo) return
    setOcupado(true)
    setErroExclusao(undefined)
    try {
      await api.excluirUsuario(token() ?? '', tipo, excluindo.id)
      avisar(`${excluindo.nome} foi excluído.`)
      fecharExclusao()
      recarregar()
    } catch (erro) {
      if (erro instanceof ApiError && erro.status === 401) expirou()
      else if (erro instanceof ApiError && erro.status === 404) {
        avisar('Este cadastro já havia sido excluído.', 'aviso')
        fecharExclusao()
        recarregar()
      } else setErroExclusao('Não foi possível excluir. Tente novamente.')
    } finally {
      setOcupado(false)
    }
  }

  const botaoNovo = (
    <Button onClick={() => setEditando('novo')}>
      <UserPlus aria-hidden />
      Novo {t.um}
    </Button>
  )

  const vazioSemFiltro = estado.status === 'ok' && estado.res.total === 0 && !estado.termo

  return (
    <Pagina>
      <Topo>
        <div>
          <Titulo>{t.titulo}</Titulo>
          <Subtitulo>{t.descricao}</Subtitulo>
        </div>
        {!vazioSemFiltro && botaoNovo}
      </Topo>

      <Ferramentas>
        <Filtro role="search" onSubmit={(e) => e.preventDefault()}>
          <SomenteLeitor as="label" htmlFor="filtro">
            Filtrar por login
          </SomenteLeitor>
          <Search aria-hidden />
          <Input ref={campoFiltro} id="filtro" type="search" maxLength={50} placeholder="Filtrar por login" value={filtro} onChange={(e) => filtrar(e.target.value)} />
        </Filtro>
        <Subtitulo aria-live="polite">
          {estado.status === 'ok' && estado.res.total > 0 && `${estado.res.total} ${estado.res.total === 1 ? 'cadastro' : 'cadastros'}`}
        </Subtitulo>
      </Ferramentas>

      {estado.status === 'carregando' && <Carregando />}

      {estado.status === 'erro' && (
        <ErroCarregar
          mensagem={`Não foi possível carregar os ${tipo}.`}
          onTentarNovamente={() => {
            setEstado({ status: 'carregando' })
            recarregar()
          }}
        />
      )}

      {vazioSemFiltro && (
        <Vazio icone={t.icone} titulo={`Nenhum ${t.um} cadastrado.`}>
          {botaoNovo}
        </Vazio>
      )}

      {estado.status === 'ok' && estado.res.total === 0 && estado.termo && (
        <Vazio icone={SearchX} titulo={`Nenhum ${t.um} encontrado com o login “${estado.termo}”`}>
          <Button
            $variante="contorno"
            onClick={() => {
              filtrar('')
              campoFiltro.current?.focus()
            }}
          >
            Limpar filtro
          </Button>
        </Vazio>
      )}

      {estado.status === 'ok' && estado.res.total > 0 && (
        <>
          <Lista as="ul" aria-label={t.titulo}>
            {estado.res.itens.map((u) => (
              <li key={u.id}>
                <Iniciais aria-hidden>{iniciais(u.nome)}</Iniciais>
                <div>
                  <strong>{u.nome}</strong>
                  <small>{u.login}</small>
                </div>
                <Button $variante="contorno" $tamanho="pequeno" onClick={() => setEditando(u)} aria-label={`Editar ${u.nome}`}>
                  <Pencil aria-hidden />
                  <span>Editar</span>
                </Button>
                <Button $variante="perigoContorno" $tamanho="pequeno" onClick={() => setExcluindo(u)} aria-label={`Excluir ${u.nome}`}>
                  <Trash2 aria-hidden />
                  <span>Excluir</span>
                </Button>
              </li>
            ))}
          </Lista>
          <Paginacao pagina={estado.res.pagina} totalPaginas={estado.res.totalPaginas} onMudar={setPagina} />
        </>
      )}

      <UsuarioModal
        tipo={tipo}
        alvo={editando}
        onFechar={() => setEditando(null)}
        onSalvo={() => {
          setEditando(null)
          recarregar()
        }}
      />

      <Confirmar
        aberto={!!excluindo}
        titulo={`Excluir ${t.um}?`}
        descricao={
          <>
            <strong>{excluindo?.nome}</strong> perderá o acesso à plataforma. Esta ação não pode ser desfeita.
            {tipo === 'professores' && ' Os posts publicados por este professor continuarão disponíveis.'}
          </>
        }
        confirmar="Excluir"
        destrutivo
        ocupado={ocupado}
        erro={erroExclusao}
        onConfirmar={confirmarExclusao}
        onCancelar={fecharExclusao}
      />
    </Pagina>
  )
}

const iniciais = (nome: string) =>
  nome
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

const Topo = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(4)};
  > div { display: flex; flex-direction: column; gap: ${({ theme }) => theme.espaco(1)}; }
`

const Ferramentas = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(3)};
`

const Filtro = styled.form`
  position: relative;
  width: 100%;
  max-width: 24rem;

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
`

const Lista = styled(Cartao)`
  li {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.espaco(2)};
    padding: ${({ theme }) => `${theme.espaco(3)} ${theme.espaco(4)}`};
  }
  li + li { border-top: 1px solid ${({ theme }) => theme.cores.borda}; }
  li > div { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  strong { display: block; font-weight: 500; }
  small { font-size: ${({ theme }) => theme.fonte.pequena}; color: ${({ theme }) => theme.cores.textoSuave}; }

  /* Telas estreitas: os botões continuam visíveis, só com o ícone. */
  button span { display: none; }
  @media (min-width: ${({ theme }) => theme.tela.tablet}) {
    button span { display: inline; }
  }
`

const Iniciais = styled.span`
  display: grid;
  flex-shrink: 0;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  margin-right: ${({ theme }) => theme.espaco(1)};
  border-radius: ${({ theme }) => theme.raio.total};
  background: ${({ theme }) => theme.cores.destaque};
  color: ${({ theme }) => theme.cores.destaqueTexto};
  font-size: ${({ theme }) => theme.fonte.pequena};
  font-weight: 600;
`
