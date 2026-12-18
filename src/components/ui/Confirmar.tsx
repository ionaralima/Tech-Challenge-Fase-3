import type { ReactNode } from 'react'
import { MensagemErroGeral, Spinner } from './basicos'
import { Button } from './Button'
import { AcoesModal, Modal } from './Modal'

interface Props {
  aberto: boolean
  titulo: string
  descricao: ReactNode
  confirmar?: string
  destrutivo?: boolean
  ocupado?: boolean
  // Falha da ação: aparece na própria janela, porque ela cobre os avisos da página.
  erro?: string
  onConfirmar: () => void
  onCancelar: () => void
}

export function Confirmar({ aberto, titulo, descricao, confirmar = 'Confirmar', destrutivo, ocupado, erro, onConfirmar, onCancelar }: Props) {
  return (
    <Modal aberto={aberto} titulo={titulo} descricao={descricao} ocupado={ocupado} onFechar={onCancelar}>
      <MensagemErroGeral aria-live="assertive" style={{ marginTop: erro ? '1rem' : 0 }}>{erro}</MensagemErroGeral>
      <AcoesModal>
        <Button $variante="contorno" onClick={onCancelar} disabled={ocupado} autoFocus>
          Cancelar
        </Button>
        <Button $variante={destrutivo ? 'perigo' : 'primaria'} onClick={onConfirmar} disabled={ocupado}>
          {ocupado && <Spinner />}
          {confirmar}
        </Button>
      </AcoesModal>
    </Modal>
  )
}
