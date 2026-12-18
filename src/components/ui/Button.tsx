import styled, { css } from 'styled-components'

export type Variante = 'primaria' | 'contorno' | 'fantasma' | 'perigo' | 'perigoContorno'
export type Tamanho = 'normal' | 'pequeno' | 'grande' | 'icone'

interface Props {
  $variante?: Variante
  $tamanho?: Tamanho
  $larguraTotal?: boolean
}

const variantes = {
  primaria: css`
    background: ${({ theme }) => theme.cores.primaria};
    color: ${({ theme }) => theme.cores.primariaTexto};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.primariaHover}; }
  `,
  contorno: css`
    background: ${({ theme }) => theme.cores.cartao};
    color: ${({ theme }) => theme.cores.texto};
    border-color: ${({ theme }) => theme.cores.bordaCampo};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.suave}; }
  `,
  fantasma: css`
    background: transparent;
    color: ${({ theme }) => theme.cores.texto};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.suave}; }
  `,
  perigo: css`
    background: ${({ theme }) => theme.cores.perigo};
    color: #fff;
    &:hover:not(:disabled) { filter: brightness(0.92); }
  `,
  perigoContorno: css`
    background: ${({ theme }) => theme.cores.cartao};
    color: ${({ theme }) => theme.cores.perigo};
    border-color: ${({ theme }) => theme.cores.bordaCampo};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.cores.perigoSuave}; }
  `,
}

const tamanhos = {
  normal: css`height: 2.5rem; padding: 0 1rem;`,
  pequeno: css`height: 2.125rem; padding: 0 0.75rem; font-size: ${({ theme }) => theme.fonte.pequena};`,
  grande: css`height: 2.75rem; padding: 0 1.25rem;`,
  icone: css`height: 2.125rem; width: 2.125rem; padding: 0;`,
}

// Botão do tema. Para navegar, use <Button as={Link} to="..."> e mantenha o estilo.
export const Button = styled.button.attrs<Props>((p) => ('as' in p && p.as ? {} : { type: p.type ?? 'button' }))<Props>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.raio.pequeno};
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s, filter 0.15s;
  ${({ $variante = 'primaria' }) => variantes[$variante]}
  ${({ $tamanho = 'normal' }) => tamanhos[$tamanho]}
  ${({ $larguraTotal }) => $larguraTotal && css`width: 100%;`}

  &:disabled { opacity: 0.6; cursor: not-allowed; }
  svg { width: 1rem; height: 1rem; }
`
