// Dados de demonstração da API simulada. Somente para desenvolvimento local, sem servidor.
import type { Perfil } from '../api/types'

export interface UsuarioMock {
  id: string
  nome: string
  login: string
  senha: string
  senhaAlteradaEm: string
}

export interface PostMock {
  id: string
  titulo: string
  conteudo: string
  autor: string
  professorId: string | null
  criadoEm: string
  atualizadoEm: string | null
}

export interface ComentarioMock {
  id: string
  postId: string
  autorId: string
  perfil: 'ALUNO' | 'PROFESSOR'
  nome: string
  texto: string
  criadoEm: string
}

export interface BancoMock {
  administradores: UsuarioMock[]
  professores: UsuarioMock[]
  alunos: UsuarioMock[]
  posts: PostMock[]
  comentarios: ComentarioMock[]
}

export const TABELA_DO_PERFIL: Record<Perfil, 'administradores' | 'professores' | 'alunos'> = {
  ADMINISTRADOR: 'administradores',
  PROFESSOR: 'professores',
  ALUNO: 'alunos',
}

// Contas de demonstração, documentadas no README.
export const SENHA_DEMO = 'Aula2026'
export const SENHA_ADMIN_DEMO = 'Admin2026'

function diasAtras(dias: number, hora = 9): string {
  const d = new Date()
  d.setDate(d.getDate() - dias)
  d.setHours(hora, 15, 0, 0)
  return d.toISOString()
}

const texto = (s: string) => s.trim().replace(/^ +/gm, '')

export function criarBanco(): BancoMock {
  let seq = 0
  const id = (prefixo: string) => `${prefixo}-${String(++seq).padStart(3, '0')}`
  const usuario = (nome: string, login: string, senha = SENHA_DEMO, prefixo = 'usr'): UsuarioMock => ({
    id: id(prefixo),
    nome,
    login,
    senha,
    senhaAlteradaEm: diasAtras(90),
  })

  const administradores = [usuario('Coordenação Pedagógica', 'admin', SENHA_ADMIN_DEMO, 'adm')]
  const professores = [
    usuario('Ana Souza', 'ana.souza', SENHA_DEMO, 'prof'),
    usuario('Bruno Lima', 'bruno.lima', SENHA_DEMO, 'prof'),
    usuario('Carla Mendes', 'carla.mendes', SENHA_DEMO, 'prof'),
    usuario('Diego Rocha', 'diego.rocha', SENHA_DEMO, 'prof'),
  ]
  const alunos = [
    usuario('Beatriz Carvalho', 'bia.carvalho', SENHA_DEMO, 'aluno'),
    usuario('Caio Fernandes', 'caio.f', SENHA_DEMO, 'aluno'),
  ]
  const [ana, bruno, carla, diego] = professores

  const post = (titulo: string, prof: UsuarioMock, dias: number, conteudo: string, editadoDias?: number): PostMock => ({
    id: id('post'),
    titulo,
    autor: prof.nome,
    professorId: prof.id,
    conteudo: texto(conteudo),
    criadoEm: diasAtras(dias, 8 + (dias % 9)),
    atualizadoEm: editadoDias === undefined ? null : diasAtras(editadoDias, 17),
  })

  const posts = [
    post('Fotossíntese: como as plantas transformam luz em energia', ana, 1, `
      Na aula de hoje vimos que a fotossíntese acontece principalmente nas folhas, dentro dos cloroplastos. A clorofila absorve a luz do Sol e essa energia é usada para transformar gás carbônico e água em glicose.

      O oxigênio que respiramos é um subproduto desse processo. Por isso as florestas e as algas dos oceanos são tão importantes para a vida no planeta.

      Para a próxima aula: tragam uma folha de qualquer planta para observarmos no microscópio. Anotem a cor, a textura e o formato das nervuras.`, 0),
    post('Revisão para a prova de frações', bruno, 2, `
      A prova do bimestre vai cobrir soma, subtração, multiplicação e divisão de frações, além de frações equivalentes.

      Dica principal: para somar ou subtrair frações com denominadores diferentes, primeiro encontre o mínimo múltiplo comum (MMC). Depois ajuste os numeradores.

      Exemplo: 1/4 + 2/3. O MMC de 4 e 3 é 12. Então 1/4 = 3/12 e 2/3 = 8/12. Resultado: 11/12.`),
    post('Leitura do mês: "O Menino do Pijama Listrado"', carla, 3, `
      Neste mês vamos ler juntos o livro escolhido pela turma. Cada semana teremos uma roda de conversa sobre os capítulos lidos.

      Semana 1: capítulos 1 a 5. Observem como a história é contada pelo ponto de vista de uma criança e o que isso muda na forma como entendemos os fatos.`),
    post('A Revolução Industrial e as mudanças no trabalho', diego, 4, `
      A Revolução Industrial começou na Inglaterra no século XVIII e mudou a forma de produzir. As máquinas a vapor substituíram parte do trabalho manual e as fábricas reuniram centenas de trabalhadores.

      Atividade: entrevistem um familiar sobre como era o trabalho dele quando começou a trabalhar e comparem com o que estudamos.`),
    post('Ciclo da água: experimento do saco plástico', ana, 6, `
      Montamos na janela da sala um saco plástico com um pouco de água colorida. Com o calor do Sol, a água evapora, condensa nas paredes do saco e "chove" de volta para o fundo.

      É o mesmo que acontece na natureza: evaporação, condensação e precipitação.`),
    post('Equações do primeiro grau: passo a passo', bruno, 8, `
      Uma equação é uma igualdade com um valor desconhecido, normalmente chamado de x. Resolver a equação é descobrir o valor de x que torna a igualdade verdadeira.

      Regra de ouro: o que fazemos de um lado da igualdade, fazemos do outro. Exemplo: 2x + 6 = 14. Tiramos 6 dos dois lados: 2x = 8. Dividimos os dois lados por 2: x = 4.`, 5),
    post('Produção de texto: a crônica', carla, 10, `
      A crônica é um texto curto que parte de um fato do cotidiano para fazer uma reflexão, muitas vezes com humor.

      Proposta: escrevam uma crônica de até 25 linhas sobre algo que aconteceu no caminho para a escola.`),
    post('Mapas e escalas: como medir distâncias', diego, 12, `
      A escala indica quantas vezes a realidade foi reduzida para caber no mapa. Na escala 1:100.000, cada centímetro no mapa corresponde a 1 quilômetro no terreno.`),
    post('Sistema solar: maquete em grupo', ana, 15, `
      Cada grupo ficou responsável por um planeta. A maquete precisa respeitar a ordem dos planetas e, se possível, a proporção de tamanho entre eles.

      Entrega e apresentação: sexta-feira da próxima semana.`),
    post('Porcentagem no dia a dia', bruno, 18, `
      Porcentagem aparece em promoções, juros, pesquisas e até na bateria do celular. 25% significa 25 de cada 100.

      Para calcular 20% de 150, multiplicamos 150 por 0,20 e obtemos 30.`),
    post('Variação linguística: não existe jeito errado de falar?', carla, 21, `
      A língua muda conforme a região, a idade, a situação e o grupo social. Discutimos a diferença entre adequação e correção: cada situação pede uma forma de falar ou escrever.`),
    post('Brasil Colônia: os ciclos econômicos', diego, 25, `
      Estudamos os principais ciclos econômicos do período colonial: pau-brasil, cana-de-açúcar e mineração.

      Leitura complementar: capítulo 4 do livro didático, páginas 52 a 61.`),
    post('Cuidados com a horta da escola', ana, 30, `
      A horta precisa de rega diária, de preferência no início da manhã ou no fim da tarde. Cada turma tem um dia da semana para cuidar dos canteiros.`),
    post('Geometria: área e perímetro', bruno, 34, `
      Perímetro é a medida do contorno de uma figura. Área é a medida da superfície que ela ocupa.

      Um retângulo de 4 m por 3 m tem perímetro 14 m e área 12 m².`),
  ]

  const [bia, caio] = alunos
  const comentarios: ComentarioMock[] = [
    { id: id('com'), postId: posts[0].id, autorId: bia.id, perfil: 'ALUNO', nome: bia.nome, texto: 'Professora, pode ser folha de árvore do pátio?', criadoEm: diasAtras(0, 10) },
    { id: id('com'), postId: posts[0].id, autorId: ana.id, perfil: 'PROFESSOR', nome: ana.nome, texto: 'Pode sim, Beatriz! Quanto mais diferentes as folhas, melhor para compararmos.', criadoEm: diasAtras(0, 11) },
    { id: id('com'), postId: posts[1].id, autorId: caio.id, perfil: 'ALUNO', nome: caio.nome, texto: 'Vai cair MMC com três números?', criadoEm: diasAtras(1, 14) },
  ]

  return { administradores, professores, alunos, posts, comentarios }
}
