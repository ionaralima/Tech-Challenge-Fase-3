import { RouterProvider } from 'react-router-dom'
import { ThemeProvider } from 'styled-components'
import { criarRouter } from './router'
import { GlobalStyle } from './styles/GlobalStyle'
import { theme } from './styles/theme'

const router = criarRouter()

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <RouterProvider router={router} />
    </ThemeProvider>
  )
}
