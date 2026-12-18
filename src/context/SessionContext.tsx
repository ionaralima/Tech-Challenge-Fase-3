// Sessão compartilhada por Context API (RNF005). Fica no localStorage para sobreviver
// ao recarregar e ser compartilhada entre abas (US006, US007).
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { Autenticacao, Perfil } from '../api'

const CHAVE = 'mural-da-turma:sessao'
const CHAVE_PERFIL = 'mural-da-turma:ultimo-perfil'

function lerSessao(): Autenticacao | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Autenticacao | null
    if (s?.token && new Date(s.expiraEm) > new Date()) return s
  } catch {
    /* sessão corrompida: trata como deslogado */
  }
  return null
}

interface ValorSessao {
  sessao: Autenticacao | null
  entrar: (auth: Autenticacao) => void
  sair: () => void
  // A API respondeu 401: encerra a sessão local e leva ao login, voltando depois a esta página.
  expirou: () => void
  // Lido do armazenamento a cada chamada: se outra aba saiu, a próxima ação protegida cai no login.
  token: () => string | null
  ultimoPerfil: () => Perfil | null
}

const SessionContext = createContext<ValorSessao | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Autenticacao | null>(lerSessao)
  const navigate = useNavigate()

  useEffect(() => {
    const aoMudar = (e: StorageEvent) => {
      if (e.key === CHAVE) setSessao(lerSessao())
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  const entrar = useCallback((auth: Autenticacao) => {
    localStorage.setItem(CHAVE, JSON.stringify(auth))
    localStorage.setItem(CHAVE_PERFIL, auth.usuario.perfil)
    setSessao(auth)
  }, [])

  // Ao sair, a sessão some do armazenamento na hora, mas o estado só é limpo quando a
  // página de destino já abriu. Se limpasse antes, a guarda da página protegida levaria
  // ao login comum, sem o destino certo nem o aviso de sessão expirada.
  const local = useLocation()
  const aqui = local.pathname + local.search
  const [destinoSaida, setDestinoSaida] = useState<string | null>(null)

  useEffect(() => {
    if (destinoSaida && local.pathname === destinoSaida.split('?')[0]) {
      setSessao(null)
      setDestinoSaida(null)
    }
  }, [local.pathname, destinoSaida])

  const sairPara = useCallback(
    (destino: string) => {
      localStorage.removeItem(CHAVE)
      setDestinoSaida(destino)
      navigate(destino, { replace: true })
    },
    [navigate],
  )

  const sair = useCallback(() => sairPara('/'), [sairPara])
  const expirou = useCallback(() => sairPara(`/login?motivo=expirou&next=${encodeURIComponent(aqui)}`), [aqui, sairPara])

  const token = useCallback(() => lerSessao()?.token ?? null, [])
  const ultimoPerfil = useCallback(() => localStorage.getItem(CHAVE_PERFIL) as Perfil | null, [])

  const valor = useMemo(() => ({ sessao, entrar, sair, expirou, token, ultimoPerfil }), [sessao, entrar, sair, expirou, token, ultimoPerfil])
  return <SessionContext.Provider value={valor}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession precisa estar dentro de <SessionProvider>.')
  return ctx
}
