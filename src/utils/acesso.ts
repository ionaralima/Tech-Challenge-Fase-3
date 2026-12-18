// Quem acessa cada página restrita (RN002, RN008, RN009) e a página inicial de cada perfil.
import type { Perfil } from '../api'

export const ACESSO = {
  '/admin': ['PROFESSOR'],
  '/professores': ['ADMINISTRADOR'],
  '/alunos': ['ADMINISTRADOR', 'PROFESSOR'],
} satisfies Record<string, Perfil[]>

export const INICIO_DO_PERFIL: Record<Perfil, string> = { PROFESSOR: '/admin', ALUNO: '/', ADMINISTRADOR: '/professores' }

export const ROTULO_PERFIL: Record<Perfil, string> = { ALUNO: 'Aluno', PROFESSOR: 'Professor', ADMINISTRADOR: 'Administrador' }

// Destino depois do login: a página pedida, se for interna e o perfil tiver acesso; senão, a inicial do perfil.
export function destinoAposLogin(next: string | null, perfil: Perfil): string {
  const inicio = INICIO_DO_PERFIL[perfil]
  if (!next || !next.startsWith('/') || next.startsWith('//')) return inicio
  const caminho = next.split(/[?#]/)[0]
  const restrita = (Object.entries(ACESSO) as [string, Perfil[]][]).find(([base]) => caminho === base || caminho.startsWith(`${base}/`))
  return !restrita || restrita[1].includes(perfil) ? next : inicio
}
