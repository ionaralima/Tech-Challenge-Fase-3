import styled, { css, keyframes } from 'styled-components'

export const Pagina = styled.main<{ $largura?: 'largo' | 'leitura' | 'estreito' }>`
  width: 100%;
  max-width: ${({ theme, $largura = 'largo' }) => theme.conteudo[$largura]};
  margin: 0 auto;
  padding: ${({ theme }) => `${theme.espaco(8)} ${theme.espaco(4)} ${theme.espaco(16)}`};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.espaco(6)};
`

export const Titulo = styled.h1`
  font-size: 1.875rem;
  font-weight: 650;
`

export const Subtitulo = styled.p`
  color: ${({ theme }) => theme.cores.textoSuave};
`

export const Cartao = styled.div`
  background: ${({ theme }) => theme.cores.cartao};
  border: 1px solid ${({ theme }) => theme.cores.borda};
  border-radius: ${({ theme }) => theme.raio.grande};
  box-shadow: ${({ theme }) => theme.sombra.cartao};
`

export const SomenteLeitor = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`

const girar = keyframes`to { transform: rotate(360deg); }`
export const Spinner = styled.span.attrs({ 'aria-hidden': true })`
  width: 1rem;
  height: 1rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ${girar} 0.7s linear infinite;
`

const pulsar = keyframes`50% { opacity: 0.5; }`
export const Esqueleto = styled.div<{ $altura?: string; $largura?: string }>`
  height: ${({ $altura = '1rem' }) => $altura};
  width: ${({ $largura = '100%' }) => $largura};
  border-radius: ${({ theme }) => theme.raio.pequeno};
  background: ${({ theme }) => theme.cores.suave};
  animation: ${pulsar} 1.6s ease-in-out infinite;
`

export const Etiqueta = styled.span<{ $tipo?: 'primaria' | 'secundaria' }>`
  display: inline-flex;
  align-items: center;
  height: 1.375rem;
  padding: 0 0.5rem;
  border-radius: ${({ theme }) => theme.raio.total};
  font-size: 0.75rem;
  font-weight: 600;
  ${({ theme, $tipo = 'primaria' }) =>
    $tipo === 'primaria'
      ? css`background: ${theme.cores.primaria}; color: ${theme.cores.primariaTexto};`
      : css`background: ${theme.cores.secundaria}; color: ${theme.cores.secundariaTexto};`}
`

export const Alerta = styled.div<{ $tipo?: 'info' | 'perigo' }>`
  display: flex;
  gap: ${({ theme }) => theme.espaco(3)};
  padding: ${({ theme }) => theme.espaco(4)};
  border-radius: ${({ theme }) => theme.raio.medio};
  border: 1px solid;
  ${({ theme, $tipo = 'info' }) =>
    $tipo === 'perigo'
      ? css`background: ${theme.cores.perigoSuave}; border-color: #f5c2bd; color: ${theme.cores.perigo};`
      : css`background: ${theme.cores.suave}; border-color: ${theme.cores.borda}; color: ${theme.cores.texto};`}

  > svg { width: 1.125rem; height: 1.125rem; margin-top: 0.125rem; }
  strong { display: block; font-weight: 600; }
  p { color: ${({ theme }) => theme.cores.textoSuave}; }
`

// Erro do envio como um todo (credencial inválida, falha de rede), lido na hora pelo leitor de tela.
export const MensagemErroGeral = styled.p`
  min-height: 1.25rem;
  font-size: ${({ theme }) => theme.fonte.pequena};
  font-weight: 500;
  color: ${({ theme }) => theme.cores.perigo};
  &:empty { min-height: 0; }
`

export const LinkTexto = styled.a`
  font-weight: 500;
  color: ${({ theme }) => theme.cores.primaria};
  text-underline-offset: 4px;
  &:hover { text-decoration: underline; }
`

export const LinkVoltar = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  width: fit-content;
  font-size: ${({ theme }) => theme.fonte.pequena};
  font-weight: 500;
  color: ${({ theme }) => theme.cores.textoSuave};
  text-decoration: none;
  &:hover { color: ${({ theme }) => theme.cores.texto}; }
  svg { width: 1rem; height: 1rem; }
`
