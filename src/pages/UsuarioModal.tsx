// US029 Cadastrar · US030 Editar professor ou aluno, em uma janela sobre a lista
import { useState, type FormEvent } from 'react'
import styled from 'styled-components'
import { api, ApiError, type TipoUsuario, type UsuarioResumo } from '../api'
import { MensagemErroGeral, Spinner } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { ariaCampo, Campo, Input } from '../components/ui/Campo'
import { CampoSenha } from '../components/ui/CampoSenha'
import { AcoesModal, Modal } from '../components/ui/Modal'
import { useSession } from '../context/SessionContext'
import { useToast } from '../context/ToastContext'
import { REQUISITOS_SENHA, validarUsuario, type ErrosUsuario } from '../utils/validarUsuario'

interface Props {
  tipo: TipoUsuario
  // null = fechada; 'novo' = cadastro; usuário = edição com os dados da própria lista.
  alvo: UsuarioResumo | 'novo' | null
  onFechar: () => void
  onSalvo: () => void
}

export function UsuarioModal({ tipo, alvo, onFechar, onSalvo }: Props) {
  const um = tipo === 'professores' ? 'professor' : 'aluno'
  const [enviando, setEnviando] = useState(false)
  const editando = alvo !== null && alvo !== 'novo'

  return (
    <Modal
      aberto={alvo !== null}
      titulo={editando ? `Editar ${um}` : `Novo ${um}`}
      descricao={editando ? 'Altere os dados e salve. A senha atual nunca é exibida.' : `Preencha os dados de acesso do ${um}.`}
      ocupado={enviando}
      onFechar={onFechar}
    >
      {/* O formulário nasce a cada abertura: cancelar descarta o que foi digitado. */}
      <Formulario tipo={tipo} usuario={editando ? alvo : null} enviando={enviando} setEnviando={setEnviando} onFechar={onFechar} onSalvo={onSalvo} />
    </Modal>
  )
}

const CAMPOS = ['nome', 'login', 'senha'] as const
const idCampo = (campo: string) => `usuario-${campo}`

interface PropsFormulario {
  tipo: TipoUsuario
  usuario: UsuarioResumo | null
  enviando: boolean
  setEnviando: (v: boolean) => void
  onFechar: () => void
  onSalvo: () => void
}

function Formulario({ tipo, usuario, enviando, setEnviando, onFechar, onSalvo }: PropsFormulario) {
  const { token, expirou } = useSession()
  const avisar = useToast()
  const [dados, setDados] = useState({ nome: usuario?.nome ?? '', login: usuario?.login ?? '', senha: '' })
  const [erros, setErros] = useState<ErrosUsuario>({})
  const [falha, setFalha] = useState<string>()

  const mudar = (campo: (typeof CAMPOS)[number], valor: string) => {
    setDados((d) => ({ ...d, [campo]: valor }))
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }))
  }

  const mostrarErros = (novos: ErrosUsuario) => {
    setErros(novos)
    const primeiro = CAMPOS.find((c) => novos[c])
    if (primeiro) document.getElementById(idCampo(primeiro))?.focus()
  }

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setFalha(undefined)
    // Na edição, o campo vazio mantém a senha atual e não é enviado.
    const corpo = { nome: dados.nome.trim(), login: dados.login.trim(), ...(usuario && !dados.senha ? {} : { senha: dados.senha }) }
    const novos = validarUsuario(corpo, { exigirSenha: !usuario })
    if (Object.keys(novos).length) return mostrarErros(novos)

    setEnviando(true)
    try {
      if (usuario) await api.atualizarUsuario(token() ?? '', tipo, usuario.id, corpo)
      else await api.criarUsuario(token() ?? '', tipo, corpo)
      avisar(usuario ? 'Alterações salvas.' : tipo === 'professores' ? 'Professor cadastrado.' : 'Aluno cadastrado.')
      onSalvo()
    } catch (erro) {
      const status = erro instanceof ApiError ? erro.status : 0
      if (status === 401) expirou()
      else if (status === 409) mostrarErros({ login: 'Este login já está em uso.' })
      else if (status === 400) mostrarErros((erro as ApiError).porCampo())
      else setFalha(status === 404 ? 'Este cadastro não existe mais.' : 'Não foi possível salvar. Tente novamente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Form onSubmit={enviar} noValidate>
      <Campo id={idCampo('nome')} rotulo="Nome" erro={erros.nome}>
        <Input {...ariaCampo(idCampo('nome'), erros.nome)} maxLength={150} autoComplete="off" value={dados.nome} onChange={(e) => mudar('nome', e.target.value)} />
      </Campo>

      <Campo id={idCampo('login')} rotulo="Login" erro={erros.login} ajuda="De 3 a 50 caracteres: letras sem acento, números, ponto, hífen ou sublinhado.">
        <Input
          {...ariaCampo(idCampo('login'), erros.login)}
          maxLength={50}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={dados.login}
          onChange={(e) => mudar('login', e.target.value)}
        />
      </Campo>

      <Campo
        id={idCampo('senha')}
        rotulo={usuario ? 'Nova senha (opcional)' : 'Senha'}
        erro={erros.senha}
        ajuda={usuario ? `${REQUISITOS_SENHA} Ao trocar a senha, o usuário precisará entrar novamente.` : REQUISITOS_SENHA}
      >
        <CampoSenha {...ariaCampo(idCampo('senha'), erros.senha)} autoComplete="new-password" value={dados.senha} onChange={(e) => mudar('senha', e.target.value)} />
      </Campo>

      <MensagemErroGeral aria-live="assertive">{falha}</MensagemErroGeral>

      <AcoesModal style={{ marginTop: 0 }}>
        <Button $variante="contorno" onClick={onFechar} disabled={enviando}>
          Cancelar
        </Button>
        <Button type="submit" disabled={enviando}>
          {enviando && <Spinner />}
          {usuario ? 'Salvar alterações' : 'Cadastrar'}
        </Button>
      </AcoesModal>
    </Form>
  )
}

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(5)};
  margin-top: ${({ theme }) => theme.espaco(5)};
`
