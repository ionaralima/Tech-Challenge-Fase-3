# Mural da Turma · front-end

Interface da plataforma de blogging em que professores publicam conteúdos das aulas para os alunos. Entrega do **Tech Challenge, Fase 3** (Pós Tech Full Stack Development).

Este repositório contém **somente o front-end**, em React. Ele consome a API REST do back-end Node.js seguindo o "Contrato da API" do documento de requisitos do projeto. Para rodar sem back-end, há uma **API simulada** que responde às mesmas rotas, com os mesmos códigos HTTP e o mesmo formato de erro.

## Sumário

- [O que já existia e o que foi desenvolvido nesta fase](#o-que-já-existia-e-o-que-foi-desenvolvido-nesta-fase)
- [Setup inicial](#setup-inicial)
- [Como executar a solução integrada](#como-executar-a-solução-integrada)
- [Arquitetura](#arquitetura)
- [Rotas da API usadas pelo front-end](#rotas-da-api-usadas-pelo-front-end)
- [Guia de uso](#guia-de-uso)
- [Requisitos do enunciado](#requisitos-do-enunciado)
- [Qualidade: testes, acessibilidade e responsividade](#qualidade-testes-acessibilidade-e-responsividade)
- [Limitações conhecidas](#limitações-conhecidas)

## O que já existia e o que foi desenvolvido nesta fase

| Fase | Entrega | Situação |
|---|---|---|
| 1 | Aplicação de blogging dinâmico na plataforma OutSystems | Já existia |
| 2 | Back-end em Node.js com as rotas de posts | Já existia; nesta fase é a API que este front-end consome |
| 3 | Front-end em React (este repositório) | **Novo** |
| 3 | Rotas de administradores, professores e alunos, com autenticação, no back-end | **Novo**, no repositório do back-end |

### Desenvolvido nesta fase, neste repositório

**Páginas exigidas pelo enunciado**

- Página principal com a lista de posts (título, autor e breve descrição) e busca por palavra-chave.
- Página de leitura com o conteúdo completo do post.
- Página de criação de post com título, conteúdo e autor.
- Página de edição, que carrega o post atual e salva as alterações.
- Página administrativa com todos os posts e os botões editar e excluir.
- Login de professores, com criação, edição e administração liberadas só para professores autenticados.

**Opcionais e diferenciais**

- Comentários nos posts. O enunciado os deixa opcionais; aqui, comenta quem entrou como aluno ou professor.
- Login de aluno e de administrador.
- Telas de gestão de professores e de alunos. O enunciado não as exige nesta versão.
- Rascunho guardado quando a sessão expira no meio da escrita, devolvido depois do novo login.
- Mensagens de erro, de carregamento e de lista vazia em todas as telas.

**Infraestrutura**

- API simulada com Mock Service Worker, para desenvolver e demonstrar sem back-end.
- 36 testes automáticos dos fluxos de tela.
- Dockerfile com nginx e workflow de CI no GitHub Actions.

## Setup inicial

Requisitos: **Node.js 22** ou mais novo e npm. Para a imagem, Docker.

```bash
npm install
npm run dev
```

Abra http://localhost:5180. Em desenvolvimento, a API simulada já vem ligada (arquivo `.env.development`), então não é preciso subir o back-end.

### Variáveis de ambiente

| Variável | Obrigatória | Para que serve |
|---|---|---|
| `VITE_API_URL` | Sim | Endereço da API **visto pelo navegador**, por exemplo `http://localhost:3000`. O build falha sem ela. |
| `VITE_API_MOCK` | Não | `true` liga a API simulada no navegador; `false` (padrão) usa a API em `VITE_API_URL`. |

O modelo está em `.env.example`. As variáveis do Vite entram no código no momento do build: para trocar o endereço da API, é preciso gerar o build ou a imagem de novo.

### Contas de demonstração (somente na API simulada)

| Perfil | Login | Senha |
|---|---|---|
| Professor | `ana.souza`, `bruno.lima`, `carla.mendes`, `diego.rocha` | `Aula2026` |
| Aluno | `bia.carvalho`, `caio.f` | `Aula2026` |
| Administrador | `admin` | `Admin2026` |

Os dados da API simulada ficam no `localStorage` do navegador. Para voltar aos dados iniciais, apague a chave `mural-da-turma:api-simulada:v1` (DevTools › Application › Local Storage) e recarregue a página.

### Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento na porta 5180 |
| `npm run lint` | Lint com oxlint |
| `npm run typecheck` | Checagem de tipos do TypeScript |
| `npm test` | Testes de interface (Vitest e Testing Library) |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |

## Como executar a solução integrada

A solução tem três partes: o banco de dados e a API, que ficam no repositório do back-end, e este front-end.

1. **Suba o banco e a API** pelo repositório do back-end. A API deve aceitar chamadas da origem do front-end (CORS): `http://localhost:8080` com Docker ou `http://localhost:5180` em desenvolvimento.
2. **Suba o front-end** apontando para a API. Escolha uma das formas:

   **Com Docker**

   ```bash
   docker build --build-arg VITE_API_URL=http://localhost:3000 -t mural-da-turma-frontend .
   docker run --rm -p 8080:80 mural-da-turma-frontend
   ```

   Abra http://localhost:8080.

   **Em desenvolvimento**: crie um `.env.local` e rode `npm run dev`.

   ```bash
   VITE_API_URL=http://localhost:3000
   VITE_API_MOCK=false
   ```

3. **Entre como administrador** com a conta criada na instalação da API. Cadastre um professor e um aluno, pela tela ou pela API, e use essas contas para publicar e comentar.

Troque `http://localhost:3000` pelo endereço em que a API estiver rodando.

A imagem serve os arquivos estáticos com nginx e tem fallback de SPA: recarregar `/post/:id`, `/admin` ou qualquer outra página abre a aplicação, sem erro 404 do servidor.

### CI

`.github/workflows/ci.yml` roda a cada push na `main` e a cada pull request:

1. lint, checagem de tipos, testes e build;
2. em seguida, o build da imagem Docker.

## Arquitetura

### Tecnologias

| Tecnologia | Uso |
|---|---|
| React 19 com TypeScript | Interface, só com componentes funcionais e hooks |
| Vite | Servidor de desenvolvimento e build |
| Styled Components | Estilos, com um tema único em `src/styles/theme.ts` |
| Context API | Sessão do usuário (`SessionContext`) e avisos (`ToastContext`) |
| React Router | Rotas e proteção por perfil (`RotaProtegida`) |
| Mock Service Worker | API simulada no navegador e nos testes |
| Vitest e Testing Library | Testes dos fluxos de tela |

### Pastas

```
src/
  api/          tipos do contrato da API e cliente HTTP
  mocks/        API simulada: dados de demonstração e rotas
  context/      sessão (login, saída, expiração) e avisos
  styles/       tema e estilos globais
  components/
    ui/         botão, campos, janela, confirmação, paginação, estados de carregamento, vazio e erro
    layout/     cabeçalho com menu, layout das páginas e guarda de rota
  pages/        uma tela por arquivo
  hooks/        useDebounced (busca enquanto digita) e useTitulo (título da aba)
  utils/        permissões por perfil, validações, datas e rascunho
  test/         testes dos fluxos
```

### Como as partes conversam

- **Chamadas à API.** Todas passam por `src/api/http.ts`. Ele monta a URL a partir de `VITE_API_URL`, envia o token no cabeçalho `Authorization: Bearer` e transforma qualquer erro no formato do contrato (`codigo`, `mensagem`, `detalhes`). As telas usam as funções de `src/api/index.ts` e não chamam `fetch` diretamente.
- **Sessão.** O `SessionContext` guarda o token e os dados do usuário no `localStorage`, para a sessão sobreviver ao recarregar e valer em todas as abas. Quando a API responde 401, a sessão é encerrada e o usuário vai ao login com o aviso "Sua sessão expirou". Depois de entrar, volta à página onde estava.
- **Permissões.** `src/utils/acesso.ts` define quais perfis acessam cada página e qual é a página inicial de cada um. A guarda de rota leva ao login quem não está autenticado e mostra "Seu perfil não tem acesso a esta página." a quem não tem permissão. A API valida a permissão de novo em cada requisição.
- **Estados de tela.** Toda consulta mostra carregamento, conteúdo, lista vazia ou erro com "Tentar novamente". Buscas antigas são canceladas para não sobrescrever a mais recente.
- **API simulada.** Com `VITE_API_MOCK=true`, o Mock Service Worker atende as rotas no próprio navegador e aplica as regras do contrato: validações, permissões, login repetido e limite de tentativas. Os testes usam as mesmas rotas, no Node.

### Páginas

| Rota | Tela | Quem acessa | Histórias |
|---|---|---|---|
| `/` | Lista de posts com busca | Todos | US001, US002 |
| `/post/:id` | Leitura do post e comentários | Todos; comentam aluno e professor | US003, US004 |
| `/login` | Login de aluno, professor e administrador | Todos | US005, US027, US032 |
| `/admin` | Administração de posts | Professor | US010, US013 |
| `/admin/novo` | Criar post | Professor | US011 |
| `/admin/editar/:id` | Editar post | Professor | US012 |
| `/professores` | Gestão de professores | Administrador | US028 a US031 |
| `/alunos` | Gestão de alunos | Administrador e professor | US028 a US031 |

Os códigos das histórias (US) remetem ao documento de requisitos do projeto.

## Rotas da API usadas pelo front-end

Os campos foram definidos pelo grupo onde o enunciado diz "Grupo tem que definir". A documentação completa (OpenAPI) fica no repositório do back-end.

| Método e rota | Corpo ou parâmetros | Quem pode | Tela |
|---|---|---|---|
| `POST /professores/autenticacao` | `login`, `senha` | Público | Login |
| `POST /alunos/autenticacao` | `login`, `senha` | Público | Login |
| `POST /administradores/autenticacao` | `login`, `senha` | Público | Login |
| `GET /posts` | `pagina`, `limite`, `busca` | Público | Lista, administração |
| `GET /posts/:id` | — | Público | Leitura, edição |
| `POST /posts` | `titulo`, `conteudo`, `autor` | Professor | Criação |
| `PUT /posts/:id` | `titulo`, `conteudo`, `autor` | Professor | Edição |
| `DELETE /posts/:id` | — | Professor | Administração |
| `GET /posts/:id/comentarios` | — | Público | Leitura |
| `POST /posts/:id/comentarios` | `texto` | Aluno e professor | Leitura |
| `GET /professores` | `pagina`, `limite`, `login` | Administrador | Professores |
| `POST /professores` | `nome`, `login`, `senha` | Administrador | Professores |
| `PUT /professores/:id` | `nome`, `login`, `senha` (opcional) | Administrador | Professores |
| `DELETE /professores/:id` | — | Administrador | Professores |
| `GET /alunos` | `pagina`, `limite`, `login` | Administrador e professor | Alunos |
| `POST /alunos` | `nome`, `login`, `senha` | Administrador e professor | Alunos |
| `PUT /alunos/:id` | `nome`, `login`, `senha` (opcional) | Administrador e professor | Alunos |
| `DELETE /alunos/:id` | — | Administrador e professor | Alunos |

A autenticação responde com `token`, `expiraEm` e `usuario` (`id`, `nome`, `login`, `perfil`). As listas respondem com `itens`, `total`, `pagina`, `limite` e `totalPaginas`. Os erros vêm como `{ codigo, mensagem, detalhes: [{ campo, mensagem }] }`.

## Guia de uso

**Visitante (sem login)**
- Lê a lista de posts e busca por palavra-chave. A busca ignora acentos e maiúsculas.
- Abre um post para ler o conteúdo completo e os comentários.
- Para comentar, clica em **Entrar** no próprio post. O login abre com o perfil Aluno marcado e volta ao post depois.

**Aluno**
- Entra com o perfil **Aluno** e comenta nos posts com o próprio nome. A etiqueta "Aluno" aparece no comentário.

**Professor**
- Entra com o perfil **Professor** e cai na **Administração**, com todos os posts e os botões editar e excluir.
- Em **Novo post**, preenche título, autor e conteúdo e publica.
- Em **Editar**, o post abre preenchido. Sair com alterações não salvas pede confirmação.
- **Excluir** pede confirmação e remove também os comentários do post.
- No menu **Alunos**, cadastra, edita e exclui alunos.
- Comenta nos posts com a etiqueta "Professor".

**Administrador**
- Entra com o perfil **Administrador** e cai em **Professores**.
- Cadastra, edita e exclui professores e alunos. Quem é cadastrado já consegue entrar.
- Ao excluir um professor, os posts dele continuam publicados.
- Não publica nem comenta posts.

Se o login falhar, confira o perfil marcado: uma conta de aluno não entra com o perfil Professor, e vice-versa. A tela lembra qual perfil está marcado.

## Requisitos do enunciado

| Requisito técnico | Como foi atendido |
|---|---|
| React com hooks e componentes funcionais | Todos os componentes são funções; não há componentes de classe |
| Styled Components ou outro método de estilização | Styled Components com tema único (`src/styles/theme.ts`) |
| Responsividade em celular e desktop | Telas testadas de 320 px a 1920 px, sem rolagem lateral; o menu se adapta à largura em vez de se esconder |
| Chamadas REST para obter, criar, editar e excluir posts | `src/api/index.ts`, por meio do cliente único `src/api/http.ts` |
| Estado com Context API ou Redux | Context API para a sessão e para os avisos |
| Documentação técnica no README | Este arquivo: setup, arquitetura e guia de uso |
| Dockerfile e scripts de CI/CD | `Dockerfile`, `nginx.conf` e `.github/workflows/ci.yml` |

## Qualidade: testes, acessibilidade e responsividade

- **Testes.** `npm test` roda 36 testes que usam as telas como uma pessoa usaria: lista e busca, leitura e comentário, login de cada perfil, páginas protegidas, criação, edição e exclusão de post, sessão expirada com recuperação do texto e gestão de professores e alunos.
- **Acessibilidade (WCAG 2.1 AA).**
  - Todo campo tem rótulo, e as mensagens de erro ficam ligadas ao campo.
  - O foco vai para o primeiro campo inválido, e há o link "Pular para o conteúdo".
  - Janelas prendem o foco e fecham com Esc.
  - O contraste do texto é de pelo menos 4,5:1, e o de contornos e foco, de pelo menos 3:1.
- **Responsividade.** Medida em 12 larguras, de 320 px a 1920 px, em todas as telas e perfis.

## Limitações conhecidas

- A integração com a API real ainda não foi testada: até aqui, o front-end rodou contra a API simulada, que segue o contrato.
- Os dados da API simulada ficam só no navegador em que foram criados.
- A gestão de administradores não tem tela; pelo documento de requisitos, ela existe somente na API.
- O documento de arquitetura do sistema e o relato de experiências e desafios são entregas do grupo, fora deste repositório.
