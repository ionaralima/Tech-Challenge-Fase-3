import { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    margin: 0;
    background: ${({ theme }) => theme.cores.fundo};
    color: ${({ theme }) => theme.cores.texto};
    font-family: ${({ theme }) => theme.fonte.familia};
    font-size: ${({ theme }) => theme.fonte.base};
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  h1, h2, h3, p { margin: 0; }
  h1, h2, h3 { line-height: 1.2; letter-spacing: -0.01em; }
  ul, ol { margin: 0; padding: 0; list-style: none; }
  a { color: inherit; }
  button, input, textarea, select { font: inherit; color: inherit; }
  img, svg { display: block; flex-shrink: 0; }

  /* Foco visível em todo elemento interativo (RNF002). */
  :focus-visible {
    outline: 3px solid ${({ theme }) => theme.cores.foco};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
`
