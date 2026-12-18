import type { ReactNode } from 'react'
import styled, { css } from 'styled-components'
import { numero } from '../../utils/formato'

const estiloCampo = css<{ $invalido?: boolean }>`
  width: 100%;
  border: 1px solid ${({ theme, $invalido }) => ($invalido ? theme.cores.perigo : theme.cores.bordaControle)};
  border-radius: ${({ theme }) => theme.raio.pequeno};
  background: ${({ theme }) => theme.cores.cartao};
  padding: 0.5rem 0.75rem;
  transition: border-color 0.15s;

  &::placeholder { color: ${({ theme }) => theme.cores.textoSuave}; opacity: 1; }
  &:focus-visible { outline-offset: 0; border-color: ${({ theme }) => theme.cores.primaria}; }
`

export const Input = styled.input<{ $invalido?: boolean }>`
  ${estiloCampo}
  height: 2.5rem;
`

export const Textarea = styled.textarea<{ $invalido?: boolean }>`
  ${estiloCampo}
  min-height: 6rem;
  resize: vertical;
  line-height: 1.6;
`

const Grupo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(1.5)};
`

const Linha = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.espaco(2)};
`

export const Rotulo = styled.label`
  font-weight: 500;
`

const Contador = styled.span`
  flex-shrink: 0;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.cores.textoSuave};
`

export const MensagemErro = styled.p`
  font-size: ${({ theme }) => theme.fonte.pequena};
  font-weight: 500;
  color: ${({ theme }) => theme.cores.perigo};
`

export const Ajuda = styled.p`
  font-size: ${({ theme }) => theme.fonte.pequena};
  color: ${({ theme }) => theme.cores.textoSuave};
`

interface CampoProps {
  id: string
  rotulo: ReactNode
  erro?: string
  ajuda?: ReactNode
  contador?: { atual: number; max: number }
  children: ReactNode
}

// Rótulo + controle + erro/ajuda. O controle recebe aria-describedby={idErro(id)} quando há erro.
export function Campo({ id, rotulo, erro, ajuda, contador, children }: CampoProps) {
  return (
    <Grupo>
      <Linha>
        <Rotulo htmlFor={id}>{rotulo}</Rotulo>
        {contador && (
          <Contador aria-hidden="true">
            {numero(contador.atual)}/{numero(contador.max)}
          </Contador>
        )}
      </Linha>
      {children}
      {erro ? <MensagemErro id={idErro(id)}>{erro}</MensagemErro> : ajuda && <Ajuda>{ajuda}</Ajuda>}
    </Grupo>
  )
}

export const idErro = (id: string) => `${id}-erro`

// Atributos de acessibilidade do controle conforme o estado de erro.
export const ariaCampo = (id: string, erro?: string) => ({
  id,
  'aria-invalid': erro ? true : undefined,
  'aria-describedby': erro ? idErro(id) : undefined,
  $invalido: !!erro,
})
