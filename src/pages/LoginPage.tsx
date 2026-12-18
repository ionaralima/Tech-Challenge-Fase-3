// US005 Entrar como professor · US027 como administrador · US032 como aluno · US006 C03 sessão expirada
import { useRef, useState, type FormEvent } from 'react'
import { Clock, GraduationCap, Presentation, ShieldCheck, type LucideIcon } from 'lucide-react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import styled, { css } from 'styled-components'
import { api, ApiError, type Perfil } from '../api'
import { Alerta, Cartao, MensagemErroGeral, Pagina, Spinner, Subtitulo, Titulo } from '../components/ui/basicos'
import { Button } from '../components/ui/Button'
import { ariaCampo, Campo, Input } from '../components/ui/Campo'
import { CampoSenha } from '../components/ui/CampoSenha'
import { API_MOCK } from '../config'
import { useSession } from '../context/SessionContext'
import { useTitulo } from '../hooks/useTitulo'
import { destinoAposLogin, INICIO_DO_PERFIL, ROTULO_PERFIL } from '../utils/acesso'

const PERFIS: { valor: Perfil; icone: LucideIcon }[] = [
  { valor: 'ALUNO', icone: GraduationCap },
  { valor: 'PROFESSOR', icone: Presentation },
  { valor: 'ADMINISTRADOR', icone: ShieldCheck },
]

export function LoginPage() {
  useTitulo('Entrar')
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { sessao, entrar, ultimoPerfil } = useSession()
  const motivo = params.get('motivo')
  const next = params.get('next')

  // Vindo de "Entre para comentar", o perfil Aluno já vem marcado (US032 C02).
  const perfilInicial = (): Perfil => {
    const ultimo = ultimoPerfil()
    if (motivo === 'expirou' && ultimo && ultimo in ROTULO_PERFIL) return ultimo
    return next?.startsWith('/post/') ? 'ALUNO' : 'PROFESSOR'
  }

  const [perfil, setPerfil] = useState<Perfil>(perfilInicial)
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<{ login?: string; senha?: string }>({})
  const [falha, setFalha] = useState<string>()
  const [dicaPerfil, setDicaPerfil] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const campoSenha = useRef<HTMLInputElement>(null)
  const campoLogin = useRef<HTMLInputElement>(null)

  // Quem já está autenticado não vê o formulário (US005 C06).
  if (sessao && !enviando && motivo !== 'expirou') return <Navigate to={INICIO_DO_PERFIL[sessao.usuario.perfil]} replace />

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    const novos = { login: login.trim() ? undefined : 'Informe o login.', senha: senha ? undefined : 'Informe a senha.' }
    setErros(novos)
    setFalha(undefined)
    setDicaPerfil(false)
    if (novos.login) return campoLogin.current?.focus()
    if (novos.senha) return campoSenha.current?.focus()

    setEnviando(true)
    try {
      const auth = await api.autenticar(perfil, login.trim(), senha)
      entrar(auth)
      navigate(destinoAposLogin(next, auth.usuario.perfil), { replace: true })
    } catch (erro) {
      setEnviando(false)
      const status = erro instanceof ApiError ? erro.status : 0
      if (status === 401) {
        // A mensagem não diz se o erro está no login ou na senha (RN015).
        setFalha('Login ou senha inválidos.')
        setDicaPerfil(true)
        setSenha('')
        campoSenha.current?.focus()
      } else if (status === 429) {
        setFalha('Muitas tentativas. Aguarde 15 minutos e tente novamente.')
      } else {
        setFalha('Não foi possível entrar. Tente novamente.')
      }
    }
  }

  return (
    <Pagina $largura="estreito">
      <CartaoLogin>
        <div>
          <Titulo as="h1">Entrar</Titulo>
          <Subtitulo>Alunos e professores entram com o login fornecido pela escola.</Subtitulo>
        </div>

        {motivo === 'expirou' && (
          <Alerta role="status">
            <Clock aria-hidden />
            <strong>Sua sessão expirou. Entre novamente.</strong>
          </Alerta>
        )}

        <Formulario onSubmit={enviar} noValidate>
          <Grupo>
            <legend>Perfil</legend>
            <OpcoesPerfil>
              {PERFIS.map(({ valor, icone: Icone }) => (
                <OpcaoPerfil key={valor} $marcado={perfil === valor}>
                  <input
                    type="radio"
                    name="perfil"
                    value={valor}
                    checked={perfil === valor}
                    onChange={() => {
                      setPerfil(valor)
                      setFalha(undefined)
                      setDicaPerfil(false)
                    }}
                  />
                  <Icone aria-hidden />
                  {ROTULO_PERFIL[valor]}
                </OpcaoPerfil>
              ))}
            </OpcoesPerfil>
          </Grupo>

          <Campo id="login" rotulo="Login" erro={erros.login}>
            <Input ref={campoLogin} {...ariaCampo('login', erros.login)} autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} />
          </Campo>

          <Campo id="senha" rotulo="Senha" erro={erros.senha}>
            <CampoSenha
              ref={campoSenha}
              {...ariaCampo('senha', erros.senha)}
              autoComplete="current-password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </Campo>

          <MensagemErroGeral aria-live="assertive">
            {falha}
            {/* Aparece em toda falha 401, exista ou não a conta: não revela nada sobre ela (RN015). */}
            {dicaPerfil && <Dica>Você está entrando como {ROTULO_PERFIL[perfil]}. Confira se o perfil está certo.</Dica>}
          </MensagemErroGeral>

          <Button type="submit" $tamanho="grande" $larguraTotal disabled={enviando}>
            {enviando && <Spinner />}
            Entrar
          </Button>
        </Formulario>

        {API_MOCK && (
          <Demo>
            API simulada. Contas de teste: aluno <code>bia.carvalho</code> e professor <code>ana.souza</code>, senha <code>Aula2026</code>; administrador <code>admin</code>, senha <code>Admin2026</code>.
          </Demo>
        )}
      </CartaoLogin>
    </Pagina>
  )
}

const CartaoLogin = styled(Cartao)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(5)};
  padding: ${({ theme }) => theme.espaco(6)};

  h1 { font-size: 1.5rem; }
`

const Formulario = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(5)};
`

const Grupo = styled.fieldset`
  margin: 0;
  padding: 0;
  border: 0;
  legend { margin-bottom: ${({ theme }) => theme.espaco(2)}; font-weight: 500; }
`

const OpcoesPerfil = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: ${({ theme }) => theme.espaco(2)};

  /* Celular: Administrador ocupa a segunda linha. Com espaço, os três ficam lado a lado. */
  label:last-child { grid-column: 1 / -1; }
  @media (min-width: 480px) {
    grid-template-columns: repeat(3, 1fr);
    label { flex-direction: column; gap: 0.25rem; height: 4rem; }
    label:last-child { grid-column: auto; }
  }
`

const OpcaoPerfil = styled.label<{ $marcado: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  height: 2.75rem;
  border: 1px solid ${({ theme }) => theme.cores.bordaControle};
  border-radius: ${({ theme }) => theme.raio.pequeno};
  font-weight: 500;
  color: ${({ theme }) => theme.cores.textoSuave};
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s;

  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
  svg { width: 1rem; height: 1rem; }
  &:hover { background: ${({ theme }) => theme.cores.suave}; }
  &:has(input:focus-visible) { outline: 3px solid ${({ theme }) => theme.cores.foco}; outline-offset: 2px; }

  ${({ theme, $marcado }) =>
    $marcado &&
    css`
      border-color: ${theme.cores.primaria};
      background: ${theme.cores.destaque};
      color: ${theme.cores.destaqueTexto};
      &:hover { background: ${theme.cores.destaque}; }
    `}
`

const Dica = styled.span`
  display: block;
  margin-top: ${({ theme }) => theme.espaco(1)};
  font-weight: 400;
  color: ${({ theme }) => theme.cores.texto};
`

const Demo = styled.p`
  padding-top: ${({ theme }) => theme.espaco(4)};
  border-top: 1px solid ${({ theme }) => theme.cores.borda};
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.textoSuave};
  code { font-size: 0.8125rem; color: ${({ theme }) => theme.cores.texto}; }
`
