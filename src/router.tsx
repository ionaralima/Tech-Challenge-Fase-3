import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { RotaProtegida } from './components/layout/RotaProtegida'
import { AdminPostsPage } from './pages/AdminPostsPage'
import { InicioPage } from './pages/InicioPage'
import { LoginPage } from './pages/LoginPage'
import { NaoEncontradaPage } from './pages/NaoEncontradaPage'
import { PostFormPage } from './pages/PostFormPage'
import { PostPage } from './pages/PostPage'
import { UsuariosPage } from './pages/UsuariosPage'
import { ACESSO } from './utils/acesso'

export const rotas: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <InicioPage /> },
      { path: '/post/:id', element: <PostPage /> },
      { path: '/login', element: <LoginPage /> },
      {
        path: '/admin',
        element: (
          <RotaProtegida perfis={ACESSO['/admin']}>
            <AdminPostsPage />
          </RotaProtegida>
        ),
      },
      {
        path: '/admin/novo',
        element: (
          <RotaProtegida perfis={ACESSO['/admin']}>
            <PostFormPage />
          </RotaProtegida>
        ),
      },
      {
        path: '/admin/editar/:id',
        element: (
          <RotaProtegida perfis={ACESSO['/admin']}>
            <PostFormPage key="editar" />
          </RotaProtegida>
        ),
      },
      {
        path: '/professores',
        element: (
          <RotaProtegida perfis={ACESSO['/professores']}>
            <UsuariosPage key="professores" tipo="professores" />
          </RotaProtegida>
        ),
      },
      {
        path: '/alunos',
        element: (
          <RotaProtegida perfis={ACESSO['/alunos']}>
            <UsuariosPage key="alunos" tipo="alunos" />
          </RotaProtegida>
        ),
      },
      { path: '*', element: <NaoEncontradaPage /> },
    ],
  },
]

export const criarRouter = () => createBrowserRouter(rotas)
