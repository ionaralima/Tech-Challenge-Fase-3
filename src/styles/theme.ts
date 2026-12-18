// Tema único (RNF004): toda cor, espaçamento e raio da interface vem daqui.
// Paleta azul escola, com amarelo-lápis para destacar alunos.
export const theme = {
  cores: {
    fundo: '#ffffff',
    texto: '#19263f',
    textoSuave: '#57647b',
    cartao: '#ffffff',
    borda: '#dae2ef',
    bordaCampo: '#cdd8ec',
    bordaControle: '#7486a8', // contorno de campos: 3:1 ou mais sobre branco e suave (WCAG 1.4.11)
    suave: '#edf3fd',
    primaria: '#315fcf',
    primariaHover: '#244eb5',
    primariaTexto: '#ffffff',
    destaque: '#ddeaff',
    destaqueTexto: '#1c3e81',
    secundaria: '#fbefc2',
    secundariaTexto: '#664610',
    perigo: '#c62f32',
    perigoSuave: '#ffebe8',
    sucesso: '#1f7a4d',
    sucessoSuave: '#e3f5ea',
    foco: '#315fcf',
    cabecalho: '#ccdfff',
    cabecalhoBorda: '#c3d2ec',
    cabecalhoTexto: '#2c3d5d',
    cabecalhoAtivo: 'rgba(255, 255, 255, 0.65)',
    cabecalhoAtivoTexto: '#0c2d6f',
  },
  fonte: {
    familia: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    pequena: '0.8125rem',
    base: '0.9375rem',
    leitura: '1.0625rem',
  },
  espaco: (n: number) => `${n * 0.25}rem`,
  raio: { pequeno: '0.5rem', medio: '0.75rem', grande: '0.875rem', total: '999px' },
  sombra: {
    cartao: '0 1px 2px rgba(25, 38, 63, 0.06)',
    elevada: '0 12px 32px rgba(25, 38, 63, 0.18)',
  },
  // Larguras de referência (RNF001: 360 px a 1.920 px).
  tela: { tablet: '768px', desktop: '1024px' },
  conteudo: { largo: '72rem', leitura: '48rem', estreito: '28rem' },
} as const

export type Tema = typeof theme
