// US011 Criar post · US012 Editar post
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, FileX, RotateCcw } from 'lucide-react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { api, ApiError, type DadosPost } from '../api'
import { Alerta, Cartao, Esqueleto, LinkTexto, LinkVoltar, MensagemErroGeral, Pagina, Spinner, Subtitulo, Titulo } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { ariaCampo, Campo, Input, Textarea } from '../components/ui/Campo'
import { Confirmar } from '../components/ui/Confirmar'
import { ErroCarregar, Vazio } from '../components/ui/Estados'
import { useSession } from '../context/SessionContext'
import { useToast } from '../context/ToastContext'
import { useTitulo } from '../hooks/useTitulo'
import { guardarRascunho, recuperarRascunho } from '../utils/rascunho'

const LIMITES: Record<keyof DadosPost, number> = { titulo: 150, conteudo: 20000, autor: 150 }
const CAMPOS: (keyof DadosPost)[] = ['titulo', 'autor', 'conteudo']
const MENSAGEM_VAZIO: Record<keyof DadosPost, string> = { titulo: 'Informe o título.', conteudo: 'Informe o conteúdo.', autor: 'Informe o autor.' }

type Erros = Partial<Record<keyof DadosPost, string>>

function validar(d: DadosPost): Erros {
  const erros: Erros = {}
  for (const c of CAMPOS) {
    const v = d[c].trim()
    if (!v) erros[c] = MENSAGEM_VAZIO[c]
    else if (v.length > LIMITES[c]) erros[c] = `Use no máximo ${LIMITES[c].toLocaleString('pt-BR')} caracteres.`
  }
  return erros
}

type Carga = { status: 'carregando' } | { status: 'ok' } | { status: 'naoEncontrado' } | { status: 'erro' }

export function PostFormPage() {
  const { id } = useParams()
  const editando = !!id
  useTitulo(editando ? 'Editar post' : 'Novo post')
  const { sessao, token, expirou } = useSession()
  const avisar = useToast()
  const navigate = useNavigate()
  const chaveRascunho = `post:${sessao?.usuario.id}:${id ?? 'novo'}`

  const vazio: DadosPost = { titulo: '', conteudo: '', autor: sessao?.usuario.nome ?? '' }
  const [dados, setDados] = useState<DadosPost>(vazio)
  const original = useRef<DadosPost>(vazio)
  const [carga, setCarga] = useState<Carga>(editando ? { status: 'carregando' } : { status: 'ok' })
  const [tentativa, setTentativa] = useState(0)
  const [erros, setErros] = useState<Erros>({})
  const [falha, setFalha] = useState<string>()
  const [enviando, setEnviando] = useState(false)
  const [recuperado, setRecuperado] = useState(false)
  const salvo = useRef(false)

  // Carrega o post (edição) e, se houver, o rascunho guardado quando a sessão expirou.
  useEffect(() => {
    const rascunho = recuperarRascunho<DadosPost>(chaveRascunho)
    const aplicar = (base: DadosPost) => {
      original.current = base
      setDados(rascunho ?? base)
      setRecuperado(!!rascunho)
      setCarga({ status: 'ok' })
    }
    if (!editando) {
      aplicar(vazio)
      return
    }
    const controle = new AbortController()
    setCarga({ status: 'carregando' })
    api
      .obterPost(id, controle.signal)
      .then((p) => aplicar({ titulo: p.titulo, conteudo: p.conteudo, autor: p.autor }))
      .catch((e) => {
        if (controle.signal.aborted) return
        setCarga({ status: e instanceof ApiError && e.status === 404 ? 'naoEncontrado' : 'erro' })
      })
    return () => controle.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tentativa])

  const alterado = CAMPOS.some((c) => dados[c] !== original.current[c])

  // Sair com alterações não salvas pede confirmação (US011 C06).
  const bloqueio = useBlocker(({ currentLocation, nextLocation }) => alterado && !salvo.current && !enviando && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!alterado) return
    const aoSair = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', aoSair)
    return () => window.removeEventListener('beforeunload', aoSair)
  }, [alterado])

  const mudar = (campo: keyof DadosPost, valor: string) => {
    setDados((d) => ({ ...d, [campo]: valor }))
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }))
  }

  const focarPrimeiroErro = (e: Erros) => {
    const primeiro = CAMPOS.find((c) => e[c])
    if (primeiro) document.getElementById(primeiro)?.focus()
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setFalha(undefined)
    const novos = validar(dados)
    setErros(novos)
    if (Object.keys(novos).length) return focarPrimeiroErro(novos)

    const corpo: DadosPost = { titulo: dados.titulo.trim(), conteudo: dados.conteudo.trim(), autor: dados.autor.trim() }
    setEnviando(true)
    try {
      const post = editando ? await api.atualizarPost(token() ?? '', id, corpo) : await api.criarPost(token() ?? '', corpo)
      salvo.current = true
      avisar(editando ? 'Alterações salvas.' : 'Post publicado.')
      navigate(`/post/${post.id}`)
    } catch (erro) {
      setEnviando(false)
      if (erro instanceof ApiError && erro.status === 401) {
        // Guarda o texto para devolvê-lo depois do novo login (US011 C05).
        guardarRascunho(chaveRascunho, dados)
        salvo.current = true
        return expirou()
      }
      if (erro instanceof ApiError && erro.status === 400) {
        const doServidor = erro.porCampo() as Erros
        setErros(doServidor)
        return focarPrimeiroErro(doServidor)
      }
      if (erro instanceof ApiError && erro.status === 404) return setCarga({ status: 'naoEncontrado' })
      setFalha(editando ? 'Não foi possível salvar as alterações. Tente novamente.' : 'Não foi possível publicar o post. Tente novamente.')
    }
  }

  const voltar = editando ? `/post/${id}` : '/admin'

  return (
    <Pagina $largura="leitura">
      <LinkVoltar as={Link} to="/admin">
        <ArrowLeft aria-hidden />
        Voltar à administração
      </LinkVoltar>

      <div>
        <Titulo>{editando ? 'Editar post' : 'Novo post'}</Titulo>
        <Subtitulo>{editando ? 'As alterações aparecem para todos assim que forem salvas.' : 'O post fica visível para todos assim que for publicado.'}</Subtitulo>
      </div>

      {carga.status === 'carregando' && (
        <Cartao aria-busy="true" aria-label="Carregando post" style={{ padding: '1.5rem', display: 'grid', gap: '1.25rem' }}>
          <Esqueleto $altura="2.5rem" />
          <Esqueleto $altura="2.5rem" />
          <Esqueleto $altura="14rem" />
        </Cartao>
      )}

      {carga.status === 'erro' && <ErroCarregar mensagem="Não foi possível carregar o post." onTentarNovamente={() => setTentativa((t) => t + 1)} />}

      {carga.status === 'naoEncontrado' && (
        <Vazio icone={FileX} titulo="Este post não existe mais." descricao="Ele pode ter sido excluído em outra aba ou por outro professor.">
          <LinkTexto as={Link} to="/admin">
            Voltar à administração
          </LinkTexto>
        </Vazio>
      )}

      {carga.status === 'ok' && (
        <Formulario as="form" onSubmit={enviar} noValidate>
          {recuperado && (
            <Alerta role="status">
              <RotateCcw aria-hidden />
              <div>
                <strong>Recuperamos o texto que você estava escrevendo.</strong>
                <p>Revise e salve para não perder.</p>
              </div>
            </Alerta>
          )}

          <Campo id="titulo" rotulo="Título" erro={erros.titulo} contador={{ atual: dados.titulo.length, max: LIMITES.titulo }}>
            <Input {...ariaCampo('titulo', erros.titulo)} maxLength={LIMITES.titulo} value={dados.titulo} onChange={(e) => mudar('titulo', e.target.value)} />
          </Campo>

          <Campo id="autor" rotulo="Autor" erro={erros.autor} contador={{ atual: dados.autor.length, max: LIMITES.autor }}>
            <Input {...ariaCampo('autor', erros.autor)} maxLength={LIMITES.autor} value={dados.autor} onChange={(e) => mudar('autor', e.target.value)} />
          </Campo>

          <Campo
            id="conteudo"
            rotulo="Conteúdo"
            erro={erros.conteudo}
            ajuda="Separe os parágrafos com uma linha em branco."
            contador={{ atual: dados.conteudo.length, max: LIMITES.conteudo }}
          >
            <Textarea
              {...ariaCampo('conteudo', erros.conteudo)}
              rows={14}
              maxLength={LIMITES.conteudo}
              value={dados.conteudo}
              onChange={(e) => mudar('conteudo', e.target.value)}
            />
          </Campo>

          <MensagemErroGeral aria-live="assertive">{falha}</MensagemErroGeral>

          <Acoes>
            <Button as={Link} to={voltar} $variante="contorno">
              Cancelar
            </Button>
            <Button type="submit" disabled={enviando}>
              {enviando && <Spinner />}
              {editando ? 'Salvar alterações' : 'Publicar post'}
            </Button>
          </Acoes>
        </Formulario>
      )}

      <Confirmar
        aberto={bloqueio.state === 'blocked'}
        titulo="Descartar alterações?"
        descricao="O que você escreveu neste post será perdido."
        confirmar="Descartar"
        destrutivo
        onConfirmar={() => bloqueio.proceed?.()}
        onCancelar={() => bloqueio.reset?.()}
      />
    </Pagina>
  )
}

const Formulario = styled(Cartao)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(5)};
  padding: ${({ theme }) => theme.espaco(6)};

  @media (max-width: 479px) {
    padding: ${({ theme }) => theme.espaco(4)};
  }
`

const Acoes = styled.div`
  display: flex;
  flex-direction: column-reverse;
  gap: ${({ theme }) => theme.espaco(2)};

  @media (min-width: 480px) {
    flex-direction: row;
    justify-content: flex-end;
  }
`
