// API simulada em memória — segue o "Contrato da API" do documento de requisitos.
// Nenhum backend: as funções devolvem Promises e lançam ApiError com status e código.

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
const now = () => new Date().toISOString();
const daysAgo = (d, h = 9) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  date.setHours(h, 15, 0, 0);
  return date.toISOString();
};

export class ApiError extends Error {
  constructor(status, codigo, mensagem, detalhes = []) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}

// ---------- Simulação (controlada pela barra do protótipo) ----------
export const sim = {
  modo: "normal", // normal | offline | vazio | lento
  expirarSessao: false,
};
const listeners = new Set();
export function onSimChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function setSim(patch) {
  Object.assign(sim, patch);
  listeners.forEach((fn) => fn({ ...sim }));
}

const wait = () => new Promise((r) => setTimeout(r, sim.modo === "lento" ? 1800 : 350));
async function rede() {
  await wait();
  if (sim.modo === "offline") throw new ApiError(0, "REDE", "Falha de comunicação");
}

// ---------- Dados mock ----------
// Senhas de demonstração do protótipo (somente dados locais, sem servidor).
const SENHA_DEMO = "Aula2026";
const ADMIN_DEMO = "Admin2026";

let seq = 0;
const sid = (p) => `${p}-${String(++seq).padStart(3, "0")}`;

function seed() {
const db = {
  administradores: [
    { id: sid("adm"), nome: "Coordenação Pedagógica", login: "admin", senha: ADMIN_DEMO, senhaAlteradaEm: daysAgo(90) },
    { id: sid("adm"), nome: "Marcos Vieira", login: "marcos.vieira", senha: ADMIN_DEMO, senhaAlteradaEm: daysAgo(60) },
  ],
  professores: [
    { id: sid("prof"), nome: "Ana Souza", login: "ana.souza", senha: SENHA_DEMO, senhaAlteradaEm: daysAgo(80) },
    { id: sid("prof"), nome: "Bruno Lima", login: "bruno.lima", senha: SENHA_DEMO, senhaAlteradaEm: daysAgo(80) },
    { id: sid("prof"), nome: "Carla Mendes", login: "carla.mendes", senha: SENHA_DEMO, senhaAlteradaEm: daysAgo(70) },
    { id: sid("prof"), nome: "Diego Rocha", login: "diego.rocha", senha: SENHA_DEMO, senhaAlteradaEm: daysAgo(50) },
  ],
  alunos: [
    "Beatriz Carvalho|bia.carvalho", "Caio Fernandes|caio.f", "Davi Martins|davi.martins", "Eduarda Nunes|duda.nunes",
    "Felipe Araújo|felipe.araujo", "Gabriela Prado|gabi.prado", "Heitor Costa|heitor.costa", "Isabela Ramos|isa.ramos",
    "João Pedro Alves|jp.alves", "Larissa Teixeira|lari.teixeira", "Mateus Ribeiro|mateus.r", "Nicole Duarte|nicole.duarte",
  ].map((s) => {
    const [nome, login] = s.split("|");
    return { id: sid("aluno"), nome, login, senha: SENHA_DEMO, senhaAlteradaEm: daysAgo(40) };
  }),
  posts: [],
  comentarios: [],
};

const [ana, bruno, carla, diego] = db.professores;
const P = (titulo, prof, dias, conteudo, editadoDias) => ({
  id: sid("post"),
  titulo,
  autor: prof.nome,
  professorId: prof.id,
  conteudo: conteudo.trim().replace(/^ +/gm, ""),
  criadoEm: daysAgo(dias, 8 + (dias % 9)),
  atualizadoEm: editadoDias != null ? daysAgo(editadoDias, 17) : null,
});

db.posts = [
  P("Fotossíntese: como as plantas transformam luz em energia", ana, 1, `
    Na aula de hoje vimos que a fotossíntese acontece principalmente nas folhas, dentro dos cloroplastos. A clorofila absorve a luz do Sol e essa energia é usada para transformar gás carbônico e água em glicose.

    O oxigênio que respiramos é um subproduto desse processo. Por isso as florestas e as algas dos oceanos são tão importantes para a vida no planeta.

    Para a próxima aula: tragam uma folha de qualquer planta para observarmos no microscópio. Anotem a cor, a textura e o formato das nervuras.`, 0),
  P("Revisão para a prova de frações", bruno, 2, `
    A prova do bimestre vai cobrir soma, subtração, multiplicação e divisão de frações, além de frações equivalentes.

    Dica principal: para somar ou subtrair frações com denominadores diferentes, primeiro encontre o mínimo múltiplo comum (MMC). Depois ajuste os numeradores.

    Exemplo: 1/4 + 2/3. O MMC de 4 e 3 é 12. Então 1/4 = 3/12 e 2/3 = 8/12. Resultado: 11/12.

    Façam os exercícios 1 a 15 da página 87. Vamos corrigir juntos na quinta-feira.`),
  P("Leitura do mês: \"O Menino do Pijama Listrado\"", carla, 3, `
    Neste mês vamos ler juntos o livro escolhido pela turma. Cada semana teremos uma roda de conversa sobre os capítulos lidos.

    Semana 1: capítulos 1 a 5. Observem como a história é contada pelo ponto de vista de uma criança e o que isso muda na forma como entendemos os fatos.

    Anotem no caderno de leitura as palavras que vocês não conheciam e as frases que mais chamaram atenção.`),
  P("A Revolução Industrial e as mudanças no trabalho", diego, 4, `
    A Revolução Industrial começou na Inglaterra no século XVIII e mudou a forma de produzir. As máquinas a vapor substituíram parte do trabalho manual e as fábricas reuniram centenas de trabalhadores.

    Discutimos em sala as jornadas de trabalho de até 16 horas, o trabalho infantil e o surgimento dos primeiros sindicatos.

    Atividade: entrevistem um familiar sobre como era o trabalho dele quando começou a trabalhar e comparem com o que estudamos.`),
  P("Ciclo da água: experimento do saco plástico", ana, 6, `
    Montamos na janela da sala um saco plástico com um pouco de água colorida. Com o calor do Sol, a água evapora, condensa nas paredes do saco e "chove" de volta para o fundo.

    É o mesmo que acontece na natureza: evaporação, condensação e precipitação.

    Registrem com desenhos o que observaram em três momentos do dia: de manhã, no intervalo e no fim da aula.`),
  P("Equações do primeiro grau: passo a passo", bruno, 8, `
    Uma equação é uma igualdade com um valor desconhecido, normalmente chamado de x. Resolver a equação é descobrir o valor de x que torna a igualdade verdadeira.

    Regra de ouro: o que fazemos de um lado da igualdade, fazemos do outro. Exemplo: 2x + 6 = 14. Tiramos 6 dos dois lados: 2x = 8. Dividimos os dois lados por 2: x = 4.

    Treinem com a lista de 20 equações que está no mural da sala.`, 5),
  P("Produção de texto: a crônica", carla, 10, `
    A crônica é um texto curto que parte de um fato do cotidiano para fazer uma reflexão, muitas vezes com humor.

    Lemos em sala uma crônica sobre a fila do pão e percebemos como o autor transforma uma situação simples em algo divertido.

    Proposta: escrevam uma crônica de até 25 linhas sobre algo que aconteceu no caminho para a escola.`),
  P("Mapas e escalas: como medir distâncias", diego, 12, `
    A escala indica quantas vezes a realidade foi reduzida para caber no mapa. Na escala 1:100.000, cada centímetro no mapa corresponde a 1 quilômetro no terreno.

    Usamos o mapa do bairro para calcular a distância entre a escola e a praça. Cada grupo encontrou um caminho diferente, mas a distância em linha reta foi a mesma.`),
  P("Sistema solar: maquete em grupo", ana, 15, `
    Cada grupo ficou responsável por um planeta. A maquete precisa respeitar a ordem dos planetas e, se possível, a proporção de tamanho entre eles.

    Lembrem-se: Júpiter é o maior planeta e Mercúrio o menor. Plutão hoje é classificado como planeta-anão.

    Entrega e apresentação: sexta-feira da próxima semana.`),
  P("Porcentagem no dia a dia", bruno, 18, `
    Porcentagem aparece em promoções, juros, pesquisas e até na bateria do celular. 25% significa 25 de cada 100.

    Para calcular 20% de 150, multiplicamos 150 por 0,20 e obtemos 30.

    Desafio: encontrem três anúncios com porcentagem em jornais ou sites e tragam para a aula.`),
  P("Variação linguística: não existe jeito errado de falar?", carla, 21, `
    A língua muda conforme a região, a idade, a situação e o grupo social. Discutimos a diferença entre adequação e correção: cada situação pede uma forma de falar ou escrever.

    Ouvimos áudios de pessoas de diferentes estados e identificamos palavras e pronúncias típicas de cada lugar.`),
  P("Brasil Colônia: os ciclos econômicos", diego, 25, `
    Estudamos os principais ciclos econômicos do período colonial: pau-brasil, cana-de-açúcar e mineração.

    Cada ciclo deixou marcas na ocupação do território e na formação das cidades. Ouro Preto, por exemplo, cresceu durante o ciclo do ouro.

    Leitura complementar: capítulo 4 do livro didático, páginas 52 a 61.`),
  P("Cuidados com a horta da escola", ana, 30, `
    A horta precisa de rega diária, de preferência no início da manhã ou no fim da tarde. Cada turma tem um dia da semana para cuidar dos canteiros.

    Já plantamos alface, cenoura e cebolinha. Na próxima semana vamos preparar o adubo com as cascas de frutas do refeitório.`),
  P("Geometria: área e perímetro", bruno, 34, `
    Perímetro é a medida do contorno de uma figura. Área é a medida da superfície que ela ocupa.

    Um retângulo de 4 m por 3 m tem perímetro 14 m e área 12 m². Medimos a sala de aula com trena e calculamos as duas medidas.`),
];

db.comentarios = [
  { id: sid("com"), postId: db.posts[0].id, nome: "Beatriz Carvalho", perfil: "ALUNO", texto: "Professora, pode ser folha de árvore do pátio?", criadoEm: daysAgo(0, 10) },
  { id: sid("com"), postId: db.posts[0].id, nome: "Ana Souza", perfil: "PROFESSOR", texto: "Pode sim, Beatriz! Quanto mais diferentes as folhas, melhor para compararmos.", criadoEm: daysAgo(0, 11) },
  { id: sid("com"), postId: db.posts[1].id, nome: "Caio Fernandes", perfil: "ALUNO", texto: "Vai cair MMC com três números?", criadoEm: daysAgo(1, 14) },
];
return db;
}

// O "banco" fica no localStorage do navegador: sobrevive a recarregar a página e é
// compartilhado entre abas, como uma API real seria.
const DB_KEY = "blog-proto:db:v2";
function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(DB_KEY));
    if (salvo?.posts) return salvo;
  } catch {}
  return seed();
}
let db = carregar();
function salvar() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch {}
}
salvar();
addEventListener("storage", (e) => { if (e.key === DB_KEY) db = carregar(); });
export function restaurarDados() {
  seq = 0;
  db = seed();
  salvar();
}

// ---------- Utilitários ----------
const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const trim = (s) => String(s ?? "").trim();

export function descricao(conteudo, max = 160) {
  const texto = conteudo.replace(/\s+/g, " ").trim();
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max);
  const ultimoEspaco = corte.lastIndexOf(" ");
  return (ultimoEspaco > 80 ? corte.slice(0, ultimoEspaco) : corte).replace(/[\s,.;:]+$/, "") + "…";
}

function paginar(lista, pagina = 1, limite = 20) {
  pagina = Number(pagina);
  limite = Number(limite);
  if (!Number.isInteger(pagina) || pagina < 1) throw new ApiError(400, "DADOS_INVALIDOS", "Parâmetro inválido", [{ campo: "pagina" }]);
  if (!Number.isInteger(limite) || limite < 1 || limite > 100) throw new ApiError(400, "DADOS_INVALIDOS", "Parâmetro inválido", [{ campo: "limite" }]);
  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / limite));
  const itens = lista.slice((pagina - 1) * limite, pagina * limite);
  return { itens, total, pagina, limite, totalPaginas };
}

// ---------- Autenticação (RN011, RN015, RN018) ----------
const tentativas = new Map(); // chave perfil:login -> { falhas, bloqueadoAte }
const TABELA = { PROFESSOR: "professores", ADMINISTRADOR: "administradores", ALUNO: "alunos" };

export async function autenticar(perfil, login, senha) {
  await rede();
  const chave = `${perfil}:${norm(login)}`;
  const t = tentativas.get(chave) || { falhas: [], bloqueadoAte: 0 };
  if (t.bloqueadoAte > Date.now()) throw new ApiError(429, "MUITAS_TENTATIVAS", "Muitas tentativas");
  const user = db[TABELA[perfil]].find((u) => norm(u.login) === norm(login));
  if (!user || user.senha !== senha) {
    const janela = Date.now() - 15 * 60 * 1000;
    t.falhas = t.falhas.filter((f) => f > janela).concat(Date.now());
    if (t.falhas.length >= 5) t.bloqueadoAte = Date.now() + 15 * 60 * 1000;
    tentativas.set(chave, t);
    if (t.bloqueadoAte > Date.now()) throw new ApiError(429, "MUITAS_TENTATIVAS", "Muitas tentativas");
    throw new ApiError(401, "CREDENCIAIS_INVALIDAS", "Login ou senha inválidos");
  }
  tentativas.delete(chave);
  const emitidoEm = Date.now();
  return {
    token: `mock.${perfil}.${user.id}.${emitidoEm}`,
    expiraEm: new Date(emitidoEm + 8 * 3600 * 1000).toISOString(),
    perfil,
    usuario: { id: user.id, nome: user.nome, login: user.login },
  };
}

function verificarToken(token, perfisPermitidos) {
  if (sim.expirarSessao) throw new ApiError(401, "NAO_AUTENTICADO", "Sessão expirada");
  if (!token) throw new ApiError(401, "NAO_AUTENTICADO", "Não autenticado");
  const [, perfil, id, emitido] = String(token).split(".");
  const user = db[TABELA[perfil]]?.find((u) => u.id === id);
  if (!user || new Date(user.senhaAlteradaEm).getTime() > Number(emitido)) {
    throw new ApiError(401, "NAO_AUTENTICADO", "Não autenticado");
  }
  if (!perfisPermitidos.includes(perfil)) throw new ApiError(403, "ACESSO_NEGADO", "Acesso negado");
  return { perfil, user };
}

// ---------- Posts ----------
const postResumo = (p) => ({ id: p.id, titulo: p.titulo, autor: p.autor, descricao: descricao(p.conteudo), criadoEm: p.criadoEm, atualizadoEm: p.atualizadoEm });
const postCompleto = (p) => ({ id: p.id, titulo: p.titulo, autor: p.autor, conteudo: p.conteudo, criadoEm: p.criadoEm, atualizadoEm: p.atualizadoEm });

export async function listarPosts({ pagina = 1, limite = 20, busca = "" } = {}) {
  await rede();
  const termo = trim(busca);
  if (termo.length > 100) throw new ApiError(400, "DADOS_INVALIDOS", "Busca muito longa", [{ campo: "busca" }]);
  let lista = sim.modo === "vazio" ? [] : [...db.posts];
  if (termo) {
    const palavras = norm(termo).split(/\s+/);
    lista = lista.filter((p) => {
      const alvo = norm(`${p.titulo} ${p.conteudo} ${p.autor}`);
      return palavras.every((w) => alvo.includes(w)); // includes = busca literal, sem curingas
    });
  }
  lista.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.id.localeCompare(a.id));
  const res = paginar(lista, pagina, limite);
  return { ...res, itens: res.itens.map(postResumo) };
}

export async function obterPost(id) {
  await rede();
  const p = sim.modo === "vazio" ? null : db.posts.find((x) => x.id === id);
  if (!p) throw new ApiError(404, "POST_NAO_ENCONTRADO", "Post não encontrado");
  return postCompleto(p);
}

const LIMITES_POST = { titulo: 150, conteudo: 20000, autor: 150 };
export function validarPost(dados) {
  const erros = {};
  for (const [campo, max] of Object.entries(LIMITES_POST)) {
    const v = trim(dados[campo]);
    if (!v) erros[campo] = "Campo obrigatório.";
    else if (v.length > max) erros[campo] = `Use no máximo ${max.toLocaleString("pt-BR")} caracteres.`;
  }
  return erros;
}

export async function criarPost(token, dados) {
  await rede();
  const { user } = verificarToken(token, ["PROFESSOR"]);
  const erros = validarPost(dados);
  if (Object.keys(erros).length) throw new ApiError(400, "DADOS_INVALIDOS", "Dados inválidos", erros);
  const p = { id: uid(), titulo: trim(dados.titulo), conteudo: trim(dados.conteudo), autor: trim(dados.autor), professorId: user.id, criadoEm: now(), atualizadoEm: null };
  db.posts.push(p); salvar();
  return postCompleto(p);
}

export async function atualizarPost(token, id, dados) {
  await rede();
  verificarToken(token, ["PROFESSOR"]);
  const erros = validarPost(dados);
  if (Object.keys(erros).length) throw new ApiError(400, "DADOS_INVALIDOS", "Dados inválidos", erros);
  const p = db.posts.find((x) => x.id === id);
  if (!p) throw new ApiError(404, "POST_NAO_ENCONTRADO", "Post não encontrado");
  Object.assign(p, { titulo: trim(dados.titulo), conteudo: trim(dados.conteudo), autor: trim(dados.autor), atualizadoEm: now() });
  salvar();
  return postCompleto(p);
}

export async function excluirPost(token, id) {
  await rede();
  verificarToken(token, ["PROFESSOR"]);
  const i = db.posts.findIndex((x) => x.id === id);
  if (i < 0) throw new ApiError(404, "POST_NAO_ENCONTRADO", "Post não encontrado");
  db.posts.splice(i, 1);
  db.comentarios = db.comentarios.filter((c) => c.postId !== id); // RN013
  salvar();
}

// ---------- Comentários (US004, RN016) ----------
export async function listarComentarios(postId) {
  await rede();
  if (!db.posts.some((p) => p.id === postId)) throw new ApiError(404, "POST_NAO_ENCONTRADO", "Post não encontrado");
  return db.comentarios.filter((c) => c.postId === postId).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
}

// Comentar exige aluno ou professor autenticado; o nome vem da conta, não do corpo.
export async function criarComentario(token, postId, { texto }) {
  await rede();
  const { perfil, user } = verificarToken(token, ["ALUNO", "PROFESSOR"]);
  if (!db.posts.some((p) => p.id === postId)) throw new ApiError(404, "POST_NAO_ENCONTRADO", "Post não encontrado");
  const t = trim(texto);
  if (!t || t.length > 1000) throw new ApiError(400, "DADOS_INVALIDOS", "Dados inválidos", { texto: !t ? "Campo obrigatório." : "Use no máximo 1.000 caracteres." });
  const c = { id: uid(), postId, nome: user.nome, perfil, texto: t, criadoEm: now() };
  db.comentarios.push(c); salvar();
  return c;
}

// ---------- Usuários: professores e alunos (EP005, EP006) ----------
const ROTA = {
  professores: { perfis: ["ADMINISTRADOR"], naoEncontrado: "PROFESSOR_NAO_ENCONTRADO" },
  alunos: { perfis: ["ADMINISTRADOR", "PROFESSOR"], naoEncontrado: "ALUNO_NAO_ENCONTRADO" },
};
const semSenha = (u) => ({ id: u.id, nome: u.nome, login: u.login });

export function validarUsuario({ nome, login, senha }, { senhaOpcional = false } = {}) {
  const erros = {};
  const n = trim(nome), l = trim(login);
  if (!n) erros.nome = "Campo obrigatório.";
  else if (n.length > 150) erros.nome = "Use no máximo 150 caracteres.";
  if (!l) erros.login = "Campo obrigatório.";
  else if (!/^[A-Za-z0-9._-]{3,50}$/.test(l)) erros.login = "Use de 3 a 50 caracteres: letras sem acento, números, ponto, hífen ou sublinhado.";
  if (!(senhaOpcional && !senha)) {
    if (!senha) erros.senha = "Campo obrigatório.";
    else if (senha.length < 8 || senha.length > 72 || !/[A-Za-z]/.test(senha) || !/\d/.test(senha)) erros.senha = "A senha precisa ter de 8 a 72 caracteres, com ao menos uma letra e um número.";
  }
  return erros;
}

export async function listarUsuarios(token, tipo, { pagina = 1, limite = 20, login = "" } = {}) {
  await rede();
  verificarToken(token, ROTA[tipo].perfis);
  const f = norm(trim(login));
  const lista = db[tipo].filter((u) => !f || norm(u.login).includes(f)).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const res = paginar(lista, pagina, limite);
  return { ...res, itens: res.itens.map(semSenha) };
}

function loginEmUso(tipo, login, exceto) {
  return db[tipo].some((u) => u.id !== exceto && norm(u.login) === norm(login));
}

export async function criarUsuario(token, tipo, dados) {
  await rede();
  verificarToken(token, ROTA[tipo].perfis);
  const erros = validarUsuario(dados);
  if (Object.keys(erros).length) throw new ApiError(400, "DADOS_INVALIDOS", "Dados inválidos", erros);
  if (loginEmUso(tipo, dados.login)) throw new ApiError(409, "LOGIN_JA_CADASTRADO", "Login em uso");
  const u = { id: uid(), nome: trim(dados.nome), login: trim(dados.login), senha: dados.senha, senhaAlteradaEm: now() };
  db[tipo].push(u); salvar();
  return semSenha(u);
}

export async function atualizarUsuario(token, tipo, id, dados) {
  await rede();
  verificarToken(token, ROTA[tipo].perfis);
  const erros = validarUsuario(dados, { senhaOpcional: true });
  if (Object.keys(erros).length) throw new ApiError(400, "DADOS_INVALIDOS", "Dados inválidos", erros);
  const u = db[tipo].find((x) => x.id === id);
  if (!u) throw new ApiError(404, ROTA[tipo].naoEncontrado, "Cadastro não encontrado");
  if (loginEmUso(tipo, dados.login, id)) throw new ApiError(409, "LOGIN_JA_CADASTRADO", "Login em uso");
  u.nome = trim(dados.nome);
  u.login = trim(dados.login);
  if (dados.senha) {
    u.senha = dados.senha;
    u.senhaAlteradaEm = now();
  }
  salvar();
  return semSenha(u);
}

export async function excluirUsuario(token, tipo, id) {
  await rede();
  verificarToken(token, ROTA[tipo].perfis);
  const i = db[tipo].findIndex((x) => x.id === id);
  if (i < 0) throw new ApiError(404, ROTA[tipo].naoEncontrado, "Cadastro não encontrado");
  const [removido] = db[tipo].splice(i, 1);
  if (tipo === "professores") db.posts.forEach((p) => p.professorId === removido.id && (p.professorId = null)); // RN014
  salvar();
}

// Credenciais de demonstração exibidas na barra do protótipo
export const DEMO = { professor: { login: "ana.souza", senha: SENHA_DEMO }, aluno: { login: "bia.carvalho", senha: SENHA_DEMO }, administrador: { login: "admin", senha: ADMIN_DEMO } };
