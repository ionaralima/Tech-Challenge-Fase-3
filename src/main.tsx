import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { API_MOCK } from './config'

// Com a API simulada, o Service Worker precisa estar ativo antes da primeira requisição.
async function iniciarApiSimulada() {
  if (!API_MOCK) return
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
}

const raiz = createRoot(document.getElementById('root')!)

iniciarApiSimulada().then(
  () =>
    raiz.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  // Só em desenvolvimento: acontece, por exemplo, quando o servidor local parou.
  (erro) => {
    console.error(erro)
    raiz.render(
      <p role="alert" style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
        Não foi possível iniciar a API simulada. Confira se o servidor (<code>npm run dev</code>) está rodando e recarregue a página.
      </p>,
    )
  },
)
