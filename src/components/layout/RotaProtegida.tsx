// Guarda de rota (US006): sem sessão, vai ao login sem mostrar a página e volta a ela depois;
// com perfil sem permissão, mostra o aviso sem consultar dados da página.
import type { ReactNode } from 'react'
import { ShieldX } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import type { Perfil } from '../../api'
import { useSession } from '../../context/SessionContext'
import { useTitulo } from '../../hooks/useTitulo'
import { INICIO_DO_PERFIL } from '../../utils/acesso'
import { LinkTexto, Pagina } from '../ui/basicos'
import { Vazio } from '../ui/Estados'

export function RotaProtegida({ perfis, children }: { perfis: Perfil[]; children: ReactNode }) {
  const { sessao } = useSession()
  const { pathname, search } = useLocation()

  if (!sessao) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />
  if (!perfis.includes(sessao.usuario.perfil)) return <SemAcesso inicio={INICIO_DO_PERFIL[sessao.usuario.perfil]} />
  return <>{children}</>
}

function SemAcesso({ inicio }: { inicio: string }) {
  useTitulo('Sem acesso')
  return (
    <Pagina $largura="leitura">
      <Vazio icone={ShieldX} titulo="Seu perfil não tem acesso a esta página.">
        <LinkTexto as={Link} to={inicio}>
          Ir para a minha página inicial
        </LinkTexto>
      </Vazio>
    </Pagina>
  )
}
