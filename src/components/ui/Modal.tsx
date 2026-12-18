// Janela sobre a página em <dialog> nativo: prende o foco, fecha com Esc e devolve o foco a quem abriu.
import { useEffect, useId, useRef, type ReactNode } from 'react'
import styled from 'styled-components'

interface Props {
  aberto: boolean
  titulo: string
  descricao: ReactNode
  ocupado?: boolean
  onFechar: () => void
  children: ReactNode
}

export function Modal({ aberto, titulo, descricao, ocupado, onFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (aberto && !el.open) el.showModal?.()
    if (!aberto && el.open) el.close()
  }, [aberto])

  return (
    <Dialogo
      ref={ref}
      aria-labelledby={`${id}-t`}
      aria-describedby={`${id}-d`}
      onCancel={(e) => {
        e.preventDefault()
        if (!ocupado) onFechar()
      }}
    >
      {aberto && (
        <>
          <h2 id={`${id}-t`}>{titulo}</h2>
          <Descricao id={`${id}-d`}>{descricao}</Descricao>
          {children}
        </>
      )}
    </Dialogo>
  )
}

const Dialogo = styled.dialog`
  width: min(28rem, calc(100% - 2rem));
  padding: ${({ theme }) => theme.espaco(6)};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio.grande};
  box-shadow: ${({ theme }) => theme.sombra.elevada};
  color: ${({ theme }) => theme.cores.texto};

  &::backdrop { background: rgba(25, 38, 63, 0.45); }
  h2 { font-size: 1.125rem; font-weight: 600; }
`

const Descricao = styled.p`
  margin-top: ${({ theme }) => theme.espaco(2)};
  color: ${({ theme }) => theme.cores.textoSuave};
  overflow-wrap: anywhere;
  strong { color: ${({ theme }) => theme.cores.texto}; }
`

export const AcoesModal = styled.div`
  display: flex;
  flex-direction: column-reverse;
  gap: ${({ theme }) => theme.espaco(2)};
  margin-top: ${({ theme }) => theme.espaco(6)};

  @media (min-width: 480px) {
    flex-direction: row;
    justify-content: flex-end;
  }
`
