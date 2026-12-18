import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import { api } from '../api'
import type { Perfil } from '../api'
import { rotas } from '../router'
import { theme } from '../styles/theme'

// Abre a aplicação inteira numa rota, como se o usuário digitasse o endereço.
export function renderizar(caminho: string) {
  const router = createMemoryRouter(rotas, { initialEntries: [caminho] })
  const usuario = userEvent.setup()
  const tela = render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  )
  return { ...tela, router, usuario }
}

// Grava uma sessão válida, obtida da API simulada, antes de abrir a tela.
export async function logarComo(perfil: Perfil, login: string, senha = 'Aula2026') {
  const auth = await api.autenticar(perfil, login, senha)
  localStorage.setItem('mural-da-turma:sessao', JSON.stringify(auth))
  return auth
}
