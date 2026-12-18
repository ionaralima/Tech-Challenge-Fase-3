import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import { SessionProvider } from '../../context/SessionContext'
import { ToastProvider } from '../../context/ToastContext'
import { Cabecalho } from './Cabecalho'

// Raiz de todas as rotas: sessão, avisos, cabeçalho e a página atual.
export function Layout() {
  const { pathname } = useLocation()

  // Cada página nova começa do topo.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <SessionProvider>
      <ToastProvider>
        <PularParaConteudo href="#principal">Pular para o conteúdo</PularParaConteudo>
        <Cabecalho />
        <div id="principal" tabIndex={-1}>
          <Outlet />
        </div>
      </ToastProvider>
    </SessionProvider>
  )
}

const PularParaConteudo = styled.a`
  position: absolute;
  left: 1rem;
  top: -4rem;
  z-index: 60;
  padding: 0.5rem 1rem;
  border-radius: ${({ theme }) => theme.raio.pequeno};
  background: ${({ theme }) => theme.cores.texto};
  color: #fff;
  &:focus { top: 0.5rem; }
`
