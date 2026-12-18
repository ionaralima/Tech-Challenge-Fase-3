import { useEffect } from 'react'
import { NOME_PRODUTO } from '../config'

// Título da aba por página, para leitores de tela e histórico do navegador.
export function useTitulo(titulo?: string | null) {
  useEffect(() => {
    document.title = titulo ? `${titulo} — ${NOME_PRODUTO}` : NOME_PRODUTO
  }, [titulo])
}
