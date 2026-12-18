// Avisos curtos após uma ação ("Post publicado.", "Post excluído."), lidos por leitores de tela.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import styled, { css, keyframes } from 'styled-components'

type Tipo = 'sucesso' | 'aviso' | 'erro'
interface Aviso {
  id: number
  tipo: Tipo
  texto: string
}

const ToastContext = createContext<((texto: string, tipo?: Tipo) => void) | null>(null)

let proximoId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([])

  const avisar = useCallback((texto: string, tipo: Tipo = 'sucesso') => {
    const id = ++proximoId
    setAvisos((a) => [...a, { id, tipo, texto }])
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 4000)
  }, [])

  const valor = useMemo(() => avisar, [avisar])
  return (
    <ToastContext.Provider value={valor}>
      {children}
      <Pilha role="status" aria-live="polite">
        {avisos.map((a) => (
          <Item key={a.id} $tipo={a.tipo}>
            {a.texto}
          </Item>
        ))}
      </Pilha>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast precisa estar dentro de <ToastProvider>.')
  return ctx
}

const entrada = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
`

const Pilha = styled.div`
  position: fixed;
  z-index: 50;
  right: ${({ theme }) => theme.espaco(4)};
  bottom: ${({ theme }) => theme.espaco(4)};
  left: ${({ theme }) => theme.espaco(4)};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(2)};
  pointer-events: none;

  @media (min-width: ${({ theme }) => theme.tela.tablet}) {
    left: auto;
    align-items: flex-end;
  }
`

const Item = styled.div<{ $tipo: Tipo }>`
  max-width: 24rem;
  padding: ${({ theme }) => `${theme.espaco(3)} ${theme.espaco(4)}`};
  border-radius: ${({ theme }) => theme.raio.medio};
  box-shadow: ${({ theme }) => theme.sombra.elevada};
  font-weight: 500;
  animation: ${entrada} 0.18s ease-out;
  ${({ theme, $tipo }) =>
    $tipo === 'erro'
      ? css`background: ${theme.cores.perigo}; color: #fff;`
      : $tipo === 'aviso'
        ? css`background: ${theme.cores.secundaria}; color: ${theme.cores.secundariaTexto};`
        : css`background: ${theme.cores.texto}; color: #fff;`}
`
