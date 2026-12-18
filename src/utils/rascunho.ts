// Guarda o texto em edição quando a sessão expira, para devolvê-lo após o novo login
// (US004 C04, US011 C05). Fica no sessionStorage: some ao fechar a aba.
const PREFIXO = 'mural-da-turma:rascunho:'

export function guardarRascunho<T>(chave: string, valor: T) {
  try {
    sessionStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch {
    /* armazenamento indisponível: segue sem rascunho */
  }
}

export function recuperarRascunho<T>(chave: string): T | null {
  try {
    const bruto = sessionStorage.getItem(PREFIXO + chave)
    if (bruto === null) return null
    sessionStorage.removeItem(PREFIXO + chave)
    return JSON.parse(bruto) as T
  } catch {
    return null
  }
}
