// Cabeçalho com menu adaptável: em linha quando cabe; em telas estreitas, numa segunda
// linha com ícone e nome. O menu nunca fica escondido atrás de um botão.
import { GraduationCap, LayoutList, LogIn, LogOut, Newspaper, Pin, Presentation, SquarePen, type LucideIcon } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import styled from 'styled-components'
import type { Perfil } from '../../api'
import { NOME_PRODUTO } from '../../config'
import { useSession } from '../../context/SessionContext'
import { ROTULO_PERFIL } from '../../utils/acesso'
import { Button } from '../ui/Button'

interface ItemMenu {
  para: string
  rotulo: string
  icone: LucideIcon
  fim?: boolean
}

function itensDoMenu(perfil?: Perfil): ItemMenu[] {
  const itens: ItemMenu[] = [{ para: '/', rotulo: 'Posts', icone: Newspaper, fim: true }]
  if (perfil === 'PROFESSOR') {
    itens.push(
      { para: '/admin', rotulo: 'Administração', icone: LayoutList, fim: true },
      { para: '/admin/novo', rotulo: 'Novo post', icone: SquarePen },
    )
  }
  if (perfil === 'ADMINISTRADOR') itens.push({ para: '/professores', rotulo: 'Professores', icone: Presentation })
  if (perfil === 'ADMINISTRADOR' || perfil === 'PROFESSOR') itens.push({ para: '/alunos', rotulo: 'Alunos', icone: GraduationCap })
  return itens
}

export function Cabecalho() {
  const { sessao, sair } = useSession()
  const { pathname, search } = useLocation()
  const itens = itensDoMenu(sessao?.usuario.perfil)
  const destinoLogin = pathname === '/' ? '/login' : `/login?next=${encodeURIComponent(pathname + search)}`

  return (
    <Barra>
      <Conteudo>
        <Marca to="/">
          <Logo aria-hidden>
            <Pin />
          </Logo>
          {NOME_PRODUTO}
        </Marca>

        <Menu aria-label="Principal">
          {itens.map(({ para, rotulo, icone: Icone, fim }) => (
            <ItemLink
              key={para}
              to={para}
              end={fim}
              // "Posts" também fica ativo na leitura de um post.
              className={para === '/' && pathname.startsWith('/post/') ? 'ativo' : undefined}
            >
              <Icone aria-hidden />
              {rotulo}
            </ItemLink>
          ))}
        </Menu>

        <Conta>
          {sessao ? (
            <>
              <Nome title={ROTULO_PERFIL[sessao.usuario.perfil]}>{sessao.usuario.nome}</Nome>
              <Button $variante="contorno" $tamanho="pequeno" onClick={sair}>
                <LogOut aria-hidden />
                Sair
              </Button>
            </>
          ) : (
            pathname !== '/login' && (
              <Button as={Link} to={destinoLogin} $tamanho="pequeno">
                <LogIn aria-hidden />
                Entrar
              </Button>
            )
          )}
        </Conta>
      </Conteudo>
    </Barra>
  )
}

const LARGO = '52rem'

const Barra = styled.header`
  container-type: inline-size;
  background: ${({ theme }) => theme.cores.cabecalho};
  border-bottom: 1px solid ${({ theme }) => theme.cores.cabecalhoBorda};
`

const Conteudo = styled.div`
  max-width: ${({ theme }) => theme.conteudo.largo};
  margin: 0 auto;
  padding: 0 ${({ theme }) => theme.espaco(4)};
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  column-gap: ${({ theme }) => theme.espaco(3)};

  @container (min-width: ${LARGO}) {
    flex-wrap: nowrap;
    height: 3.5rem;
  }
`

const Marca = styled(Link)`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.5rem;
  margin: 0.75rem 0;
  font-weight: 650;
  white-space: nowrap;
  text-decoration: none;
  color: ${({ theme }) => theme.cores.texto};
`

const Logo = styled.span`
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${({ theme }) => theme.raio.pequeno};
  background: ${({ theme }) => theme.cores.primaria};
  color: ${({ theme }) => theme.cores.primariaTexto};
  svg { width: 1.125rem; height: 1.125rem; }
`

const Menu = styled.nav`
  order: 3;
  display: flex;
  width: 100%;
  gap: 0.25rem;
  padding-bottom: 0.5rem;

  @container (min-width: ${LARGO}) {
    order: 0;
    width: auto;
    margin-left: 0.25rem;
    padding-bottom: 0;
  }
`

const ItemLink = styled(NavLink)`
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  height: 3rem;
  padding: 0 0.25rem;
  border-radius: ${({ theme }) => theme.raio.pequeno};
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
  color: ${({ theme }) => theme.cores.cabecalhoTexto};
  transition: background-color 0.15s;

  svg { width: 1rem; height: 1rem; }
  &:hover { background: ${({ theme }) => theme.cores.cabecalhoAtivo}; }
  /* O NavLink marca a página atual com aria-current. */
  &[aria-current='page'], &.ativo {
    background: ${({ theme }) => theme.cores.cabecalhoAtivo};
    color: ${({ theme }) => theme.cores.cabecalhoAtivoTexto};
  }

  @container (min-width: ${LARGO}) {
    flex: 0 0 auto;
    flex-direction: row;
    gap: 0.5rem;
    height: 2.25rem;
    padding: 0 0.75rem;
    font-size: ${({ theme }) => theme.fonte.base};
  }
`

const Conta = styled.div`
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
`

const Nome = styled.span`
  display: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.cabecalhoTexto};

  @container (min-width: 28rem) {
    display: inline;
  }
`
