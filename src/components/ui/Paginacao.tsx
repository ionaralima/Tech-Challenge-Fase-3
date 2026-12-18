import { ChevronLeft, ChevronRight } from 'lucide-react'
import styled from 'styled-components'
import { Button } from './Button'

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
`

const Rotulo = styled.span`
  @media (max-width: 479px) { display: none; }
`

// Páginas próximas da atual, com reticências nas pontas: 1 … 4 5 6 … 12
function paginasVisiveis(atual: number, total: number): (number | '…')[] {
  const set = new Set([1, total, atual - 1, atual, atual + 1].filter((p) => p >= 1 && p <= total))
  const ordenadas = [...set].sort((a, b) => a - b)
  return ordenadas.flatMap((p, i) => (i > 0 && p - ordenadas[i - 1] > 1 ? (['…', p] as const) : [p]))
}

export function Paginacao({ pagina, totalPaginas, onMudar }: { pagina: number; totalPaginas: number; onMudar: (p: number) => void }) {
  if (totalPaginas <= 1) return null
  return (
    <Nav aria-label="Paginação">
      <Button $variante="fantasma" $tamanho="pequeno" disabled={pagina <= 1} onClick={() => onMudar(pagina - 1)} aria-label="Página anterior">
        <ChevronLeft aria-hidden />
        <Rotulo>Anterior</Rotulo>
      </Button>
      {paginasVisiveis(pagina, totalPaginas).map((p, i) =>
        p === '…' ? (
          <span key={`r${i}`} aria-hidden="true">
            …
          </span>
        ) : (
          <Button
            key={p}
            $variante={p === pagina ? 'contorno' : 'fantasma'}
            $tamanho="icone"
            aria-current={p === pagina ? 'page' : undefined}
            aria-label={`Página ${p}`}
            onClick={() => onMudar(p)}
          >
            {p}
          </Button>
        ),
      )}
      <Button $variante="fantasma" $tamanho="pequeno" disabled={pagina >= totalPaginas} onClick={() => onMudar(pagina + 1)} aria-label="Próxima página">
        <Rotulo>Próxima</Rotulo>
        <ChevronRight aria-hidden />
      </Button>
    </Nav>
  )
}
