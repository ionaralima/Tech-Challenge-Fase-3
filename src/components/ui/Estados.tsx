// Estados de carregamento, vazio e erro (RNF008), iguais em todas as telas.
import type { ReactNode } from 'react'
import { RotateCw, WifiOff, type LucideIcon } from 'lucide-react'
import styled from 'styled-components'
import { Alerta, Spinner } from './basicos'
import { Button } from './Button'

const CaixaCarregando = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: ${({ theme }) => theme.espaco(12)} 0;
  color: ${({ theme }) => theme.cores.textoSuave};
`

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return (
    <CaixaCarregando role="status">
      <Spinner />
      {texto}
    </CaixaCarregando>
  )
}

export function ErroCarregar({ mensagem, onTentarNovamente }: { mensagem: string; onTentarNovamente: () => void }) {
  return (
    <Alerta $tipo="perigo" role="alert">
      <WifiOff aria-hidden />
      <div>
        <strong>{mensagem}</strong>
        <Button $variante="contorno" $tamanho="pequeno" style={{ marginTop: '0.75rem' }} onClick={onTentarNovamente}>
          <RotateCw aria-hidden />
          Tentar novamente
        </Button>
      </div>
    </Alerta>
  )
}

const CaixaVazio = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.espaco(3)};
  padding: ${({ theme }) => `${theme.espaco(12)} ${theme.espaco(4)}`};
  border: 1px dashed ${({ theme }) => theme.cores.bordaCampo};
  border-radius: ${({ theme }) => theme.raio.grande};
  text-align: center;

  h2 { font-size: 1.125rem; font-weight: 600; }
  p { color: ${({ theme }) => theme.cores.textoSuave}; }
`

const Icone = styled.span`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: ${({ theme }) => theme.cores.destaque};
  color: ${({ theme }) => theme.cores.destaqueTexto};
  svg { width: 1.25rem; height: 1.25rem; }
`

export function Vazio({ icone: I, titulo, descricao, children }: { icone: LucideIcon; titulo: string; descricao?: string; children?: ReactNode }) {
  return (
    <CaixaVazio>
      <Icone>
        <I aria-hidden />
      </Icone>
      <h2>{titulo}</h2>
      {descricao && <p>{descricao}</p>}
      {children}
    </CaixaVazio>
  )
}
