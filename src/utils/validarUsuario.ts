// Regras do cadastro de professores e alunos (RN007, RN019), iguais no formulário e na API simulada.
export interface CamposUsuario {
  nome: string
  login: string
  senha?: string
}

export type ErrosUsuario = Partial<Record<keyof CamposUsuario, string>>

export const REQUISITOS_SENHA = 'De 8 a 72 caracteres, com ao menos uma letra e um número.'

export function validarUsuario({ nome, login, senha }: CamposUsuario, { exigirSenha }: { exigirSenha: boolean }): ErrosUsuario {
  const erros: ErrosUsuario = {}
  const n = nome.trim()
  const l = login.trim()

  if (!n) erros.nome = 'Informe o nome.'
  else if (n.length > 150) erros.nome = 'Use no máximo 150 caracteres.'

  if (!l) erros.login = 'Informe o login.'
  else if (!/^[A-Za-z0-9._-]{3,50}$/.test(l)) erros.login = 'Use de 3 a 50 caracteres: letras sem acento, números, ponto, hífen ou sublinhado.'

  // Na edição, a senha só é validada (e alterada) quando enviada.
  if (exigirSenha || senha !== undefined) {
    const s = senha ?? ''
    if (!s) erros.senha = 'Informe a senha.'
    else if (s.length < 8 || s.length > 72 || !/[A-Za-z]/.test(s) || !/\d/.test(s)) erros.senha = `Senha inválida. ${REQUISITOS_SENHA}`
  }
  return erros
}
