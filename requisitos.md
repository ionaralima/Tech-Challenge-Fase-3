# Tech Challenge Fase 3 – Requisitos do Mural da Turma

Ionara Lima

## Contexto e escopo

O Mural da Turma é a plataforma de blogging em que professores publicam conteúdos das aulas para os alunos. A Fase 3 entrega uma interface React para ler e gerenciar postagens, e novas rotas de API para administradores, professores e alunos. O documento cobre os dois blocos em 7 épicos e 32 histórias de usuário.

| Dentro do escopo | Fora do escopo |
| --- | --- |
| Telas de lista, leitura, criação, edição e administração de posts | Tela de gerenciamento de administradores |
| Telas de login de professor e de aluno | Área própria do aluno (perfil, histórico, notificações) |
| Rotas REST de administradores, professores e alunos | Recuperação de senha pelo próprio usuário |
| Autenticação de professores e alunos na API | Upload de imagens e rascunhos de postagem |
| Comentários em posts por alunos e professores autenticados (opcional no enunciado) | Moderação, edição e resposta de comentários |
| Login de administrador e telas de professores e alunos (opcional, EP007) | Autocadastro |

O README da entrega deve separar o que já existia do que foi desenvolvido nesta fase.

## Decisões do projeto

O enunciado deixa quinze pontos sob responsabilidade da equipe. Todos estão decididos, e as histórias, regras e rotas deste documento seguem as decisões abaixo.

| ID | Ponto que o enunciado não define | Decisão | Justificativa | Afeta |
| --- | --- | --- | --- | --- |
| D01 | Rotas de posts, citadas sem descrição | Seguir o contrato deste documento; se o back-end anterior divergir, ele é ajustado ao contrato | Front-end e API trabalham sobre uma única referência | EP001, EP003 |
| D02 | Cadastro e autenticação de administrador | Criar o primeiro na instalação e acrescentar POST /administradores e POST /administradores/autenticacao | Sem isso, ninguém poderia cadastrar professores | US009, US025, US026 |
| D03 | Quem acessa as rotas de usuários, além do cadastro de alunos | Professores e administradores gerenciam alunos; somente administradores gerenciam professores e administradores | Estende a regra que o enunciado já dá para alunos e evita que um professor crie outros acessos | RN008, RN009 |
| D04 | Campos do corpo: “Grupo tem que definir” | Nome, login e senha para os três perfis | Login é o campo de filtro citado no enunciado; coletar só o necessário reduz dados pessoais | EP004 a EP006 |
| D05 | Quem edita e exclui cada post | Qualquer professor, em qualquer post; o administrador não escreve posts | A página administrativa do enunciado lista todas as postagens com editar e excluir | RN002, RN003 |
| D06 | Relação entre o campo autor e o professor autenticado | Campo preenchido com o nome do professor e editável | Mantém o campo exigido; a API registra quem criou o post | US011 |
| D07 | Origem da breve descrição da lista | Primeiros 160 caracteres do conteúdo | O formulário do enunciado só tem título, conteúdo e autor | RN005 |
| D08 | Posts de um professor excluído | Permanecem publicados, com o nome do autor | O material das aulas não se perde com a saída de um professor | RN014 |
| D09 | Quem pode comentar | Somente alunos e professores autenticados; nome e perfil vêm da conta | Dá uso na interface à autenticação de alunos exigida pelo enunciado e evita comentários anônimos com nome falso | US004, US032, RN016 |
| D10 | Pagina e Limite em administradores, pagina e limite nas demais rotas | Usar minúsculas em todas as rotas | Um único padrão para as três listagens | RN012 |
| D11 | Edição simultânea do mesmo post | Prevalece a última gravação | Comportamento previsível, sem bloqueio de registros | US012, RN017 |
| D12 | Limite de tentativas de login | Bloquear por 15 minutos após cinco falhas | Dificulta a descoberta de senhas por tentativa | US005, US008, US009, RN018 |
| D13 | Telas de gestão de usuários, não exigidas | Implementar login de administrador e telas de professores e alunos como diferencial | O fluxo completo pode ser demonstrado pela interface | EP007 |
| D14 | Ferramentas de estilo e de estado, deixadas à escolha | Styled Components e Context API | São as opções citadas no enunciado e bastam para o tamanho da aplicação | RNF004, RNF005 |
| D15 | Uso da autenticação de alunos, que o enunciado exige na API sem definir para quê | O aluno entra pela mesma tela de login dos demais perfis e pode comentar nos posts | Sem uso na interface, a conta de aluno ficaria restrita a testes de API | US004, US008, US032 |

### Ordem de implementação

Os diferenciais só começam quando os dois primeiros blocos passam no roteiro de validação.

1. **Exigido pelo enunciado:** EP001 (exceto US004 e US032), EP003, US005, US006, US008, US014 a US024, RNF001 a RNF005, RNF011 e RNF012.
2. **Necessário para o sistema funcionar:** US007, US009, US025, US026 e os demais requisitos não funcionais.
3. **Diferenciais:** comentários de alunos e professores (US004) com login de aluno pela interface (US032), telas de gestão de usuários (EP007) e limite de tentativas de login (RN018).

## Perfis e permissões

A leitura é pública; toda escrita em posts exige professor autenticado, e comentar exige aluno ou professor autenticado. A API valida a permissão em cada requisição, mesmo quando a interface já esconde o botão.

| Ação | Visitante | Aluno | Professor | Administrador |
| --- | --- | --- | --- | --- |
| Listar, buscar e ler posts | Sim | Sim | Sim | Sim |
| Comentar (opcional) | Não | Sim | Sim | Não |
| Criar, editar e excluir posts | Não | Não | Sim | Não |
| Cadastrar, listar, editar e excluir alunos | Não | Não | Sim | Sim |
| Cadastrar, listar, editar e excluir professores | Não | Não | Não | Sim |
| Cadastrar, listar, editar e excluir administradores | Não | Não | Não | Sim |

O enunciado restringe explicitamente o cadastro de alunos a professores e administradores. As demais linhas de gestão de usuários seguem a decisão D03, e a de comentários segue a decisão D09.

## Épico EP001 – Leitura de posts

Como leitor, quero encontrar e ler as postagens dos professores para acompanhar os conteúdos das aulas.

### US001 – Listar posts na página principal

Eu como leitor quero ver a lista de posts disponíveis para escolher o que ler.

#### Cenário 01 – Lista exibida com sucesso

**Dado que** existem posts publicados\
**Quando** acesso a página principal\
**Então** vejo a lista com título, autor e breve descrição de cada post

**Comportamento esperado:** a página consulta GET /posts e exibe os posts do mais recente para o mais antigo. Cada item leva à página de leitura.

**Critérios de aceite:**

1. Cada item exibe título, autor e descrição de até 160 caracteres (RN005).
2. A página é acessível sem login (RN001).
3. Quando há mais de uma página de resultados, a interface permite navegar entre elas até o último post.
4. Durante a consulta, a interface exibe um indicador de carregamento.

#### Cenário 02 – Nenhum post publicado

**Dado que** não existe post publicado\
**Quando** acesso a página principal\
**Então** vejo a mensagem “Ainda não há posts publicados.”

**Comportamento esperado:** a API responde 200 com lista vazia e a interface não trata o caso como erro.

**Critérios de aceite:**

1. A mensagem substitui a lista e a paginação não é exibida.

#### Cenário 03 – Falha ao consultar a API

**Dado que** a API está indisponível\
**Quando** acesso a página principal\
**Então** vejo a mensagem “Não foi possível carregar os posts.” e o botão “Tentar novamente”

**Comportamento esperado:** a interface não fica em branco nem exibe detalhes técnicos do erro.

**Critérios de aceite:**

1. O botão “Tentar novamente” refaz a consulta sem recarregar a página.

#### Cenário 04 – Página que deixou de existir

**Dado que** estou na última página da lista\
**Quando** os posts dela são excluídos e a lista é consultada de novo\
**Então** vejo a última página que ainda tem posts

**Comportamento esperado:** a API responde 200 com itens vazio e o total correto. A interface usa totalPaginas para se reposicionar.

**Critérios de aceite:**

1. A mensagem “Ainda não há posts publicados.” só aparece quando o total é zero.

**Requisitos não funcionais:** RNF001, RNF002, RNF007, RNF008

**Regras de negócio:** RN001, RN005, RN012

### US002 – Buscar posts por palavra-chave

Eu como leitor quero filtrar os posts por palavra-chave para encontrar um assunto específico.

#### Cenário 01 – Busca com resultados

**Dado que** existem posts com o termo “fotossíntese”\
**Quando** informo “fotossíntese” no campo de busca\
**Então** a lista exibe apenas os posts que contêm o termo

**Comportamento esperado:** a interface consulta GET /posts com o parâmetro busca. A API procura o termo no título, no conteúdo e no autor. Com mais de uma palavra, o post precisa conter todas, em qualquer ordem.

**Critérios de aceite:**

1. A busca ignora diferença entre maiúsculas e minúsculas e entre letras com e sem acento.
2. A interface informa a quantidade de posts encontrados.
3. Ao limpar o campo, a lista completa volta a ser exibida.
4. Uma nova busca sempre retorna à página 1.

#### Cenário 02 – Busca sem resultados

**Dado que** nenhum post contém o termo informado\
**Quando** realizo a busca\
**Então** vejo a mensagem “Nenhum post encontrado para” seguida do termo

**Comportamento esperado:** o termo permanece no campo para que o leitor possa corrigi-lo.

**Critérios de aceite:**

1. A interface oferece a ação “Limpar busca”.

#### Cenário 03 – Termo com espaços ou caracteres especiais

**Dado que** informo somente espaços, ou caracteres como % e \_\
**Quando** realizo a busca\
**Então** espaços equivalem a uma busca vazia e os caracteres são procurados literalmente

**Comportamento esperado:** o termo nunca é interpretado como comando ou curinga do banco de dados.

**Critérios de aceite:**

1. Buscar somente espaços exibe a lista completa.
2. Buscar “%” retorna apenas posts que contêm esse caractere.
3. O termo aceita até 100 caracteres; acima disso, a API responde 400.

#### Cenário 04 – Digitação rápida ou falha na consulta

**Dado que** altero o termo antes de a resposta anterior chegar, ou a API falha\
**Quando** a consulta termina\
**Então** vejo somente o resultado do último termo, ou a mensagem de erro da US001

**Comportamento esperado:** respostas atrasadas são descartadas e o termo digitado é mantido em caso de erro.

**Critérios de aceite:**

1. A interface aguarda 300 ms sem digitação antes de consultar a API.

**Requisitos não funcionais:** RNF001, RNF002, RNF007, RNF008

**Regras de negócio:** RN001, RN012

### US003 – Ler post completo

Eu como leitor quero abrir um post para ler o conteúdo completo.

#### Cenário 01 – Post exibido com sucesso

**Dado que** estou na lista de posts\
**Quando** seleciono um post\
**Então** vejo título, autor, data de publicação e conteúdo completo

**Comportamento esperado:** a página consulta GET /posts/:id. Cada post tem endereço próprio, que pode ser compartilhado.

**Critérios de aceite:**

1. O conteúdo preserva os parágrafos digitados pelo autor.
2. Conteúdo com marcação HTML é exibido como texto e nunca executado.
3. A página oferece retorno à lista, mantendo a busca anterior.
4. Se o post foi editado, a data da última atualização também é exibida.

#### Cenário 02 – Post inexistente

**Dado que** o post foi excluído ou o endereço está incorreto\
**Quando** acesso a página do post\
**Então** vejo a mensagem “Post não encontrado.” e um link para a lista

**Comportamento esperado:** a API responde 404 com o código POST\_NAO\_ENCONTRADO.

**Critérios de aceite:**

1. Nenhum dado de post é exibido.

#### Cenário 03 – Falha ao carregar o post

**Dado que** a API está indisponível\
**Quando** acesso a página do post\
**Então** vejo “Não foi possível carregar o post.” e o botão “Tentar novamente”

**Comportamento esperado:** a falha de rede não é apresentada como post inexistente.

**Critérios de aceite:**

1. Se somente os comentários falharem, o post continua legível e o erro aparece na área de comentários.

#### Cenário 04 – Endereço aberto diretamente

**Dado que** recebi o endereço de um post\
**Quando** abro o endereço em uma nova aba ou recarrego a página\
**Então** vejo o post, sem passar pela lista

**Comportamento esperado:** o servidor do front-end entrega a aplicação para qualquer rota da interface (RNF014).

**Critérios de aceite:**

1. O retorno à lista funciona mesmo sem navegação anterior.
2. Um endereço que não corresponde a nenhuma tela leva à página principal.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008, RNF014

**Regras de negócio:** RN001

### US004 – Comentar em um post (opcional)

Eu como aluno ou professor autenticado quero comentar em um post para registrar dúvidas e contribuições.

#### Cenário 01 – Comentário publicado

**Dado que** estou autenticado como aluno ou professor e estou na página de leitura\
**Quando** informo o comentário e aciono “Comentar”\
**Então** o comentário aparece na lista do post com meu nome, meu perfil e a data

**Comportamento esperado:** a interface envia POST /posts/:id/comentarios com o token e atualiza a lista sem recarregar a página.

**Critérios de aceite:**

1. O formulário pede somente o texto; nome e perfil vêm da conta autenticada (RN016).
2. Os comentários são exibidos do mais antigo para o mais recente, cada um com a etiqueta Aluno ou Professor.
3. Após o envio, o campo de comentário é limpo.

#### Cenário 02 – Visitante ou administrador na página de leitura

**Dado que** não estou autenticado\
**Quando** abro a página de leitura de um post\
**Então** vejo os comentários e o convite “Entre para comentar”, sem formulário

**Comportamento esperado:** “Entre para comentar” leva à tela de login com o perfil Aluno selecionado e, após o login, devolve ao mesmo post (US032).

**Critérios de aceite:**

1. O administrador autenticado vê “Somente alunos e professores comentam nos posts.” no lugar do formulário.
2. A API responde 401 sem token válido e 403 com token de administrador, e não grava o comentário.

#### Cenário 03 – Comentário inválido

**Dado que** o comentário está vazio ou passa de 1.000 caracteres\
**Quando** aciono “Comentar”\
**Então** vejo a mensagem de erro junto ao campo

**Comportamento esperado:** nenhuma requisição é enviada enquanto o campo estiver inválido.

**Critérios de aceite:**

1. O texto já digitado é mantido.
2. A API também valida o texto e responde 400 para dados inválidos.

#### Cenário 04 – Sessão expirada, falha no envio ou post excluído

**Dado que** minha sessão expirou, a API está indisponível ou o post foi excluído após eu abrir a página\
**Quando** aciono “Comentar”\
**Então** sou levado ao login, ou vejo “Não foi possível publicar o comentário. Tente novamente.” ou “Este post não existe mais.”

**Comportamento esperado:** com sessão expirada, o texto digitado é guardado e volta ao campo após o novo login. Para post excluído, a API responde 404 com POST\_NAO\_ENCONTRADO e não grava o comentário.

**Critérios de aceite:**

1. O texto digitado é mantido em todos os casos.
2. O botão fica desabilitado durante o envio, para evitar comentário duplicado.
3. Um post sem comentários exibe “Nenhum comentário ainda.”

**Requisitos não funcionais:** RNF002, RNF006, RNF008

**Regras de negócio:** RN016

## Épico EP002 – Autenticação e proteção de acesso

Como professor ou aluno, quero acessar a plataforma com login e senha para que apenas pessoas autorizadas alterem as postagens e comentem.

### US005 – Entrar como professor

Eu como professor quero informar login e senha para acessar a criação, a edição e a administração de posts.

#### Cenário 01 – Login com credenciais válidas

**Dado que** tenho cadastro de professor\
**Quando** informo login e senha corretos e aciono “Entrar”\
**Então** acesso a página administrativa com a sessão iniciada

**Comportamento esperado:** a interface envia POST /professores/autenticacao. A API devolve o token, sua validade e os dados do professor, sem a senha.

**Critérios de aceite:**

1. O cabeçalho passa a exibir o nome do professor e a opção “Sair”.
2. Se o professor tentou abrir uma página protegida antes do login, ele é levado a essa página após entrar.
3. O botão “Entrar” fica desabilitado durante o envio.

#### Cenário 02 – Credenciais inválidas

**Dado que** informo login inexistente ou senha incorreta\
**Quando** aciono “Entrar”\
**Então** vejo a mensagem “Login ou senha inválidos.”

**Comportamento esperado:** a API responde 401 com o código CREDENCIAIS\_INVALIDAS nos dois casos.

**Critérios de aceite:**

1. A mensagem não revela qual dos dados está incorreto (RN015).
2. O login digitado é mantido e a senha é apagada.
3. A tentativa é registrada em log, sem a senha.

#### Cenário 03 – Campos obrigatórios vazios

**Dado que** login ou senha está vazio\
**Quando** aciono “Entrar”\
**Então** vejo a mensagem de obrigatoriedade junto ao campo

**Comportamento esperado:** nenhuma requisição é enviada.

**Critérios de aceite:**

1. O foco vai para o primeiro campo inválido.

#### Cenário 04 – Muitas tentativas

**Dado que** errei a senha cinco vezes em 15 minutos\
**Quando** tento entrar novamente\
**Então** vejo “Muitas tentativas. Aguarde 15 minutos e tente novamente.”

**Comportamento esperado:** a API responde 429 com o código MUITAS\_TENTATIVAS, mesmo que a senha esteja correta (RN018).

**Critérios de aceite:**

1. A contagem considera o login informado e o endereço de origem.
2. Um login bem-sucedido zera a contagem.

#### Cenário 05 – Falha de comunicação

**Dado que** a API está indisponível\
**Quando** aciono “Entrar”\
**Então** vejo “Não foi possível entrar. Tente novamente.”

**Comportamento esperado:** a falha de rede não é apresentada como credencial inválida.

**Critérios de aceite:**

1. Login e senha digitados são mantidos e o botão volta a ficar disponível.

#### Cenário 06 – Professor já autenticado

**Dado que** tenho uma sessão válida\
**Quando** acesso a página de login\
**Então** sou levado à página administrativa

**Comportamento esperado:** o formulário de login não é exibido.

**Critérios de aceite:**

1. Para trocar de usuário, é necessário sair antes.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF010

**Regras de negócio:** RN007, RN011, RN015, RN018

### US006 – Proteger páginas e rotas de postagem

Eu como professor quero que a criação, a edição e a administração exijam autenticação para impedir alterações por terceiros.

#### Cenário 01 – Acesso autenticado

**Dado que** estou autenticado como professor\
**Quando** acesso a página de criação, edição ou administração\
**Então** a página é exibida

**Comportamento esperado:** a interface envia o token no cabeçalho Authorization em toda requisição de escrita.

**Critérios de aceite:**

1. A sessão é mantida ao recarregar a página, enquanto o token for válido.

#### Cenário 02 – Acesso sem autenticação

**Dado que** não estou autenticado\
**Quando** digito o endereço de uma página protegida\
**Então** sou levado à página de login

**Comportamento esperado:** o conteúdo protegido não aparece, nem por um instante. Uma chamada direta à API sem token recebe 401.

**Critérios de aceite:**

1. Os links “Novo post” e “Administração” não aparecem para visitantes.
2. POST, PUT e DELETE de posts sem token respondem 401 com o código NAO\_AUTENTICADO.

#### Cenário 03 – Sessão expirada

**Dado que** meu token expirou enquanto eu usava a plataforma\
**Quando** executo uma ação protegida\
**Então** vejo “Sua sessão expirou. Entre novamente.” na página de login

**Comportamento esperado:** ao receber 401, a interface encerra a sessão local e solicita novo login.

**Critérios de aceite:**

1. Após o login, o professor retorna à página em que estava.
2. O texto de um post em edição não é perdido.

#### Cenário 04 – Perfil sem permissão

**Dado que** possuo um token de aluno ou de administrador\
**Quando** chamo uma rota de escrita de posts\
**Então** recebo 403 com o código ACESSO\_NEGADO

**Comportamento esperado:** a API verifica o perfil contido no token, além da validade.

**Critérios de aceite:**

1. Nenhum post é criado, alterado ou excluído.

#### Cenário 05 – Token adulterado ou revogado

**Dado que** o token foi alterado, o usuário foi excluído ou a senha dele mudou\
**Quando** uma rota protegida é chamada\
**Então** a API responde 401 com o código NAO\_AUTENTICADO

**Comportamento esperado:** a API confere a assinatura, a validade e a situação atual do usuário a cada requisição protegida (RN011). A interface age como na sessão expirada.

**Critérios de aceite:**

1. Um token assinado com outro segredo é recusado.
2. Um token emitido antes da última troca de senha é recusado.

**Requisitos não funcionais:** RNF006, RNF010

**Regras de negócio:** RN002, RN011

### US007 – Sair da plataforma

Eu como professor quero encerrar minha sessão para que outra pessoa não use meu acesso no mesmo dispositivo.

#### Cenário 01 – Sessão encerrada

**Dado que** estou autenticado\
**Quando** aciono “Sair”\
**Então** volto à página principal como visitante

**Comportamento esperado:** a interface apaga o token e os dados do professor do navegador.

**Critérios de aceite:**

1. O botão “Voltar” do navegador não reabre uma página protegida.

#### Cenário 02 – Saída com post não salvo

**Dado que** tenho alterações não salvas em um formulário de post\
**Quando** aciono “Sair”\
**Então** o sistema pede confirmação antes de descartar as alterações

**Comportamento esperado:** se eu cancelar, continuo no formulário com o texto intacto.

**Critérios de aceite:**

1. Sem alterações pendentes, a confirmação não é exibida.

#### Cenário 03 – Plataforma aberta em outra aba

**Dado que** estou autenticado em duas abas do mesmo navegador\
**Quando** aciono “Sair” em uma delas\
**Então** a próxima ação protegida na outra aba leva à página de login

**Comportamento esperado:** a sessão é compartilhada entre as abas do navegador.

**Critérios de aceite:**

1. Nenhuma postagem é criada, alterada ou excluída pela outra aba após a saída.
2. A saída apaga o token do navegador. A API não mantém lista de tokens encerrados; um token copiado antes da saída vale até expirar.

**Requisitos não funcionais:** RNF006

**Regras de negócio:** RN011

### US008 – Autenticar aluno pela API

Eu como aluno quero me autenticar com login e senha para ser identificado pela plataforma.

Esta história cobre a rota da API; a tela de login do aluno está na US032.

#### Cenário 01 – Autenticação válida

**Dado que** existe um aluno cadastrado\
**Quando** envio login e senha corretos para POST /alunos/autenticacao\
**Então** recebo 200 com token, validade e dados do aluno

**Comportamento esperado:** o token identifica o perfil ALUNO.

**Critérios de aceite:**

1. A resposta nunca contém a senha nem o seu hash.
2. O token de aluno não autoriza escrita de posts (US006, Cenário 04).

#### Cenário 02 – Autenticação inválida

**Dado que** o login não existe ou a senha está incorreta\
**Quando** envio a requisição\
**Então** recebo 401 com o código CREDENCIAIS\_INVALIDAS

**Comportamento esperado:** a resposta é idêntica nos dois casos.

**Critérios de aceite:**

1. Credenciais de professor não autenticam nesta rota.
2. Corpo sem login ou senha responde 400.

#### Cenário 03 – Muitas tentativas

**Dado que** houve cinco falhas em 15 minutos para o mesmo login e origem\
**Quando** envio uma nova requisição\
**Então** recebo 429 com o código MUITAS\_TENTATIVAS

**Comportamento esperado:** a regra é a mesma das rotas de professor e de administrador (RN018).

**Critérios de aceite:**

1. Nenhum token é emitido durante o bloqueio.

**Requisitos não funcionais:** RNF006, RNF010

**Regras de negócio:** RN007, RN011, RN015, RN018

### US009 – Autenticar administrador pela API

Eu como administrador quero me autenticar para gerenciar professores, alunos e administradores.

A rota não consta do enunciado; ela decorre da decisão D02. A tela correspondente é opcional (US027).

#### Cenário 01 – Autenticação válida

**Dado que** existe um administrador cadastrado\
**Quando** envio login e senha corretos para POST /administradores/autenticacao\
**Então** recebo 200 com token, validade e dados do administrador

**Comportamento esperado:** o token identifica o perfil ADMINISTRADOR e autoriza as rotas dos épicos EP004 a EP006.

**Critérios de aceite:**

1. O administrador criado na instalação (US026) se autentica por esta rota.

#### Cenário 02 – Autenticação inválida

**Dado que** o login não existe ou a senha está incorreta\
**Quando** envio a requisição\
**Então** recebo 401 com o código CREDENCIAIS\_INVALIDAS

**Comportamento esperado:** o mesmo das rotas de professor e aluno.

**Critérios de aceite:**

1. Nenhum token é emitido.

#### Cenário 03 – Muitas tentativas

**Dado que** houve cinco falhas em 15 minutos para o mesmo login e origem\
**Quando** envio uma nova requisição\
**Então** recebo 429 com o código MUITAS\_TENTATIVAS

**Comportamento esperado:** a regra é a mesma das rotas de professor e de aluno (RN018).

**Critérios de aceite:**

1. Nenhum token é emitido durante o bloqueio.

**Requisitos não funcionais:** RNF006, RNF010

**Regras de negócio:** RN007, RN010, RN011, RN015, RN018

### US032 – Entrar como aluno pela interface (opcional)

Eu como aluno quero entrar pela tela de login para comentar nos posts.

#### Cenário 01 – Login com o perfil aluno

**Dado que** tenho cadastro de aluno\
**Quando** seleciono o perfil Aluno, informo login e senha corretos e aciono “Entrar”\
**Então** volto à página de onde vim com a sessão iniciada

**Comportamento esperado:** a interface envia POST /alunos/autenticacao (US008). Sem página de origem, o aluno vai para a lista de posts.

**Critérios de aceite:**

1. O cabeçalho passa a exibir o nome do aluno e a opção “Sair”.
2. O menu do aluno exibe somente Posts.
3. Na página de leitura, o formulário de comentário aparece com “Comentando como \<nome> · Aluno”.

#### Cenário 02 – Entrada a partir de um post

**Dado que** não estou autenticado e estou na página de leitura de um post\
**Quando** aciono “Entre para comentar”\
**Então** a tela de login abre com o perfil Aluno selecionado

**Comportamento esperado:** após o login, a interface devolve o aluno ao mesmo post.

**Critérios de aceite:**

1. Valem também os cenários de credenciais inválidas, campos vazios, tentativas excedidas e falha de comunicação da US005.

#### Cenário 03 – Página restrita

**Dado que** estou autenticado como aluno\
**Quando** digito o endereço da administração de posts, de Professores ou de Alunos\
**Então** vejo “Seu perfil não tem acesso a esta página.” e um link para a lista de posts

**Comportamento esperado:** a sessão é mantida e nenhum dado da página restrita é consultado.

**Critérios de aceite:**

1. O token de aluno não autoriza escrita de posts nem gestão de usuários (US006, RN008).

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008

**Regras de negócio:** RN011, RN015, RN016, RN018

## Épico EP003 – Gestão de postagens

Como professor, quero criar, editar e excluir postagens para manter o conteúdo das aulas atualizado.

### US010 – Administrar postagens

Eu como professor quero ver todas as postagens em uma página administrativa para editar ou excluir cada uma.

#### Cenário 01 – Lista administrativa exibida

**Dado que** estou autenticado como professor\
**Quando** acesso a página administrativa\
**Então** vejo todas as postagens, cada uma com os botões “Editar” e “Excluir”

**Comportamento esperado:** a lista mostra título, autor e data de publicação, inclusive de posts de outros professores. A lista é paginada conforme a RN012.

**Critérios de aceite:**

1. “Editar” abre a página de edição do post selecionado.
2. “Excluir” abre a confirmação descrita na US013.
3. A página oferece a ação “Novo post”.
4. Em telas pequenas, os dois botões continuam visíveis, sem rolagem horizontal.

#### Cenário 02 – Nenhuma postagem

**Dado que** não existe postagem\
**Quando** acesso a página administrativa\
**Então** vejo a mensagem “Nenhuma postagem criada.” e a ação “Novo post”

**Comportamento esperado:** a página não exibe uma tabela vazia.

**Critérios de aceite:**

1. “Novo post” abre a página de criação.

#### Cenário 03 – Falha ao carregar a lista

**Dado que** a API está indisponível\
**Quando** acesso a página administrativa\
**Então** vejo “Não foi possível carregar os posts.” e o botão “Tentar novamente”

**Comportamento esperado:** a falha não encerra a sessão do professor.

**Critérios de aceite:**

1. A ação “Novo post” continua disponível.

#### Cenário 04 – Navegação entre páginas

**Dado que** existem mais posts do que o limite por página\
**Quando** avanço de página e excluo o único post dela\
**Então** vejo a página anterior, com os posts restantes

**Comportamento esperado:** a lista nunca fica vazia enquanto houver posts.

**Critérios de aceite:**

1. Após excluir um post, o professor permanece na mesma página sempre que ela ainda tiver itens.

**Requisitos não funcionais:** RNF001, RNF002, RNF008

**Regras de negócio:** RN002, RN003, RN012

### US011 – Criar postagem

Eu como professor quero preencher título, conteúdo e autor para publicar uma nova postagem.

#### Cenário 01 – Postagem criada

**Dado que** estou autenticado na página de criação\
**Quando** preencho título, conteúdo e autor e aciono “Publicar”\
**Então** o post é publicado e vejo a mensagem “Post publicado.”

**Comportamento esperado:** a interface envia POST /posts. A API responde 201 com o post criado e o post fica visível na página principal.

**Critérios de aceite:**

1. O campo autor vem preenchido com o nome do professor e pode ser alterado (D06).
2. A API registra qual professor criou o post, independentemente do texto do campo autor.
3. O botão “Publicar” fica desabilitado durante o envio, para evitar duplicidade.
4. Após publicar, o professor é levado à página administrativa.

#### Cenário 02 – Dados inválidos

**Dado que** um campo obrigatório está vazio ou acima do limite\
**Quando** aciono “Publicar”\
**Então** vejo a mensagem de erro junto a cada campo inválido

**Comportamento esperado:** o post não é enviado e o texto digitado é mantido.

**Critérios de aceite:**

1. São aplicados os limites da RN004.
2. Campo preenchido somente com espaços é considerado vazio.
3. A API repete as validações e responde 400 com a lista de campos inválidos.

#### Cenário 03 – Falha no envio

**Dado que** a API está indisponível\
**Quando** aciono “Publicar”\
**Então** vejo “Não foi possível publicar o post. Tente novamente.”

**Comportamento esperado:** o formulário permanece preenchido.

**Critérios de aceite:**

1. O botão “Publicar” volta a ficar disponível.

#### Cenário 04 – Título repetido

**Dado que** já existe um post com o mesmo título\
**Quando** publico um novo post\
**Então** o novo post é criado normalmente

**Comportamento esperado:** os posts são identificados pelo id, e não pelo título.

**Critérios de aceite:**

1. Os dois posts aparecem na lista e cada um abre o próprio conteúdo.

#### Cenário 05 – Sessão expirada ao publicar

**Dado que** minha sessão expirou enquanto eu escrevia\
**Quando** aciono “Publicar”\
**Então** faço novo login e volto ao formulário com o texto preenchido

**Comportamento esperado:** o post só é publicado quando o professor aciona “Publicar” novamente.

**Critérios de aceite:**

1. O texto recuperado só é exibido ao professor que o escreveu.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008

**Regras de negócio:** RN002, RN004, RN005, RN020

### US012 – Editar postagem

Eu como professor quero alterar uma postagem existente para corrigir ou atualizar o conteúdo.

#### Cenário 01 – Postagem atualizada

**Dado que** abri a edição de um post\
**Quando** altero os dados e aciono “Salvar alterações”\
**Então** o post é atualizado e vejo a mensagem “Alterações salvas.”

**Comportamento esperado:** a página carrega os dados atuais com GET /posts/:id e os envia com PUT /posts/:id.

**Critérios de aceite:**

1. Título, conteúdo e autor aparecem preenchidos com os dados atuais.
2. A data de publicação não muda; a data de atualização é registrada.
3. São aplicadas as mesmas validações da criação (US011, Cenário 02).

#### Cenário 02 – Post excluído antes de salvar

**Dado que** outro professor excluiu o post enquanto eu o editava\
**Quando** aciono “Salvar alterações”\
**Então** vejo “Este post não existe mais.”

**Comportamento esperado:** a API responde 404 com o código POST\_NAO\_ENCONTRADO e não recria o post.

**Critérios de aceite:**

1. O texto continua na tela, para que o professor possa copiá-lo.

#### Cenário 03 – Cancelar com alterações pendentes

**Dado que** alterei algum campo\
**Quando** aciono “Cancelar” ou navego para outra página\
**Então** o sistema pede confirmação antes de descartar as alterações

**Comportamento esperado:** ao confirmar, o post permanece como estava.

**Critérios de aceite:**

1. Sem alterações pendentes, a confirmação não é exibida.
2. A mesma regra vale para a página de criação.

#### Cenário 04 – Post inexistente ao abrir a edição

**Dado que** o endereço de edição aponta para um post excluído\
**Quando** acesso a página\
**Então** vejo “Post não encontrado.” e um link para a administração

**Comportamento esperado:** o formulário não é exibido.

**Critérios de aceite:**

1. Se a API estiver indisponível, a página exibe “Não foi possível carregar o post.” e “Tentar novamente”.

#### Cenário 05 – Falha ao salvar

**Dado que** a API está indisponível\
**Quando** aciono “Salvar alterações”\
**Então** vejo “Não foi possível salvar as alterações. Tente novamente.”

**Comportamento esperado:** o formulário permanece preenchido e o post publicado não muda.

**Critérios de aceite:**

1. O botão “Salvar alterações” volta a ficar disponível.

#### Cenário 06 – Dois professores editam o mesmo post

**Dado que** dois professores abriram a edição do mesmo post\
**Quando** os dois salvam, um depois do outro\
**Então** o post fica com os dados da última gravação

**Comportamento esperado:** não há bloqueio nem mesclagem de conteúdo (RN017).

**Critérios de aceite:**

1. A gravação é completa: título, conteúdo e autor pertencem à mesma versão.
2. O log registra o id do professor em cada gravação.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008

**Regras de negócio:** RN002, RN003, RN004, RN017, RN020

### US013 – Excluir postagem

Eu como professor quero excluir uma postagem para retirar conteúdo que não deve mais ser exibido.

#### Cenário 01 – Postagem excluída

**Dado que** estou na página administrativa\
**Quando** aciono “Excluir” em um post e confirmo\
**Então** o post sai da lista e vejo a mensagem “Post excluído.”

**Comportamento esperado:** a interface envia DELETE /posts/:id e a API responde 204.

**Critérios de aceite:**

1. A confirmação mostra o título do post e informa que a ação não pode ser desfeita.
2. O post deixa de aparecer na página principal, na busca e pelo endereço direto.

#### Cenário 02 – Exclusão cancelada

**Dado que** a confirmação está aberta\
**Quando** aciono “Cancelar” ou a tecla Esc\
**Então** a confirmação fecha e o post é mantido

**Comportamento esperado:** nenhuma requisição é enviada.

**Critérios de aceite:**

1. O foco retorna ao botão “Excluir” do post.

#### Cenário 03 – Post já excluído

**Dado que** outro professor já excluiu o post\
**Quando** confirmo a exclusão\
**Então** vejo “Este post já havia sido excluído.” e a lista é atualizada

**Comportamento esperado:** a API responde 404 com o código POST\_NAO\_ENCONTRADO.

**Critérios de aceite:**

1. A lista não exibe mais o post.

#### Cenário 04 – Falha ao excluir

**Dado que** a API está indisponível\
**Quando** confirmo a exclusão\
**Então** vejo “Não foi possível excluir o post. Tente novamente.”

**Comportamento esperado:** o post continua na lista.

**Critérios de aceite:**

1. O post só sai da lista após a confirmação da API.

**Requisitos não funcionais:** RNF002, RNF006, RNF008, RNF010

**Regras de negócio:** RN002, RN003, RN013

## Épico EP004 – Gestão de administradores

Como administrador, quero cadastrar, consultar, editar e excluir administradores para controlar quem gerencia os usuários da plataforma.

As histórias deste épico são entregues somente na API.

### US014 – Listar administradores

Eu como administrador quero listar os administradores com paginação para saber quem tem esse acesso.

#### Cenário 01 – Lista paginada

**Dado que** estou autenticado como administrador\
**Quando** envio GET /administradores com pagina e limite\
**Então** recebo 200 com os administradores da página solicitada

**Comportamento esperado:** a resposta traz itens, total, pagina, limite e totalPaginas, em ordem alfabética de nome.

**Critérios de aceite:**

1. Sem parâmetros, são aplicados os valores padrão da RN012.
2. Senha e hash não aparecem na resposta.
3. Página além da última responde 200 com itens vazio.

#### Cenário 02 – Parâmetros inválidos

**Dado que** informo pagina ou limite fora do intervalo permitido\
**Quando** envio a requisição\
**Então** recebo 400 com o parâmetro inválido identificado

**Comportamento esperado:** valores não numéricos, zero, negativos ou limite acima de 100 são recusados.

**Critérios de aceite:**

1. A consulta ao banco não é executada.

#### Cenário 03 – Acesso não autorizado

**Dado que** não tenho token ou tenho token de outro perfil\
**Quando** envio a requisição\
**Então** recebo 401 sem token válido, ou 403 com perfil diferente

**Comportamento esperado:** nenhum dado é devolvido.

**Critérios de aceite:**

1. A mesma regra vale para as demais rotas deste épico.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN007, RN009, RN012

### US015 – Editar administrador

Eu como administrador quero editar os dados de um administrador para mantê-los corretos.

#### Cenário 01 – Dados atualizados

**Dado que** o administrador existe\
**Quando** envio PUT /administradores/:id com nome e login válidos\
**Então** recebo 200 com os dados atualizados

**Comportamento esperado:** a senha só é alterada quando enviada no corpo.

**Critérios de aceite:**

1. Nome e login são obrigatórios; senha é opcional.
2. Uma nova senha segue a RN007.

#### Cenário 02 – Administrador inexistente

**Dado que** o id não corresponde a um administrador\
**Quando** envio a requisição\
**Então** recebo 404 com o código ADMINISTRADOR\_NAO\_ENCONTRADO

**Comportamento esperado:** nenhum registro é criado.

**Critérios de aceite:**

1. Um id em formato inválido responde 400.

#### Cenário 03 – Login em uso

**Dado que** outro administrador usa o login informado\
**Quando** envio a requisição\
**Então** recebo 409 com o código LOGIN\_JA\_CADASTRADO

**Comportamento esperado:** os dados anteriores são mantidos.

**Critérios de aceite:**

1. Reenviar o próprio login atual não gera conflito.

#### Cenário 04 – Dados inválidos

**Dado que** nome ou login está ausente, ou a senha enviada não atende à RN007\
**Quando** envio a requisição\
**Então** recebo 400 com a lista de campos inválidos

**Comportamento esperado:** uma senha enviada vazia é inválida; para mantê-la, o campo deve ser omitido.

**Critérios de aceite:**

1. Nenhum dado é alterado, mesmo que os outros campos sejam válidos.

#### Cenário 05 – Troca da própria senha

**Dado que** sou o administrador editado\
**Quando** altero minha senha\
**Então** recebo 200 e preciso me autenticar novamente

**Comportamento esperado:** os tokens emitidos antes da troca deixam de ser aceitos (RN011).

**Critérios de aceite:**

1. A senha antiga deixa de autenticar e a nova passa a valer imediatamente.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN006, RN007, RN009, RN011, RN019

### US016 – Excluir administrador

Eu como administrador quero excluir um administrador para remover acessos que não são mais necessários.

#### Cenário 01 – Administrador excluído

**Dado que** existem dois ou mais administradores\
**Quando** envio DELETE /administradores/:id\
**Então** recebo 204 e o administrador perde o acesso

**Comportamento esperado:** o registro é removido e os tokens desse administrador deixam de ser aceitos.

**Critérios de aceite:**

1. O administrador excluído não aparece mais na listagem.
2. A operação é registrada em log com o id de quem a executou.

#### Cenário 02 – Último administrador

**Dado que** existe apenas um administrador\
**Quando** tento excluí-lo\
**Então** recebo 422 com o código ULTIMO\_ADMINISTRADOR

**Comportamento esperado:** a exclusão é bloqueada para que a plataforma não fique sem administração.

**Critérios de aceite:**

1. O administrador continua ativo e com acesso.

#### Cenário 03 – Administrador inexistente

**Dado que** o id não corresponde a um administrador\
**Quando** envio a requisição\
**Então** recebo 404 com o código ADMINISTRADOR\_NAO\_ENCONTRADO

**Comportamento esperado:** nenhum registro é alterado.

**Critérios de aceite:**

1. Repetir uma exclusão já concluída também responde 404.

#### Cenário 04 – Exclusão do próprio cadastro

**Dado que** existem dois ou mais administradores\
**Quando** excluo meu próprio cadastro\
**Então** recebo 204 e meu token deixa de ser aceito

**Comportamento esperado:** a operação é permitida porque a plataforma continua com administrador.

**Critérios de aceite:**

1. A requisição seguinte com o mesmo token responde 401.

#### Cenário 05 – Exclusões simultâneas

**Dado que** existem exatamente dois administradores\
**Quando** os dois são excluídos ao mesmo tempo\
**Então** uma exclusão responde 204 e a outra é recusada

**Comportamento esperado:** a contagem e a exclusão ocorrem na mesma transação do banco de dados.

**Critérios de aceite:**

1. Ao final, existe exatamente um administrador.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN009, RN010, RN011

### US025 – Cadastrar administrador

Eu como administrador quero cadastrar outro administrador para não depender de uma única pessoa.

A rota não consta do enunciado; ela decorre da decisão D02.

#### Cenário 01 – Administrador cadastrado

**Dado que** estou autenticado como administrador\
**Quando** envio POST /administradores com nome, login e senha válidos\
**Então** recebo 201 com id, nome e login do novo administrador

**Comportamento esperado:** a senha é armazenada somente como hash. O novo administrador já pode se autenticar.

**Critérios de aceite:**

1. Nome, login e senha são obrigatórios.
2. Senha e hash não aparecem na resposta nem nos logs.

#### Cenário 02 – Login em uso ou dados inválidos

**Dado que** o login já pertence a outro administrador ou há campo inválido\
**Quando** envio o cadastro\
**Então** recebo 409 com LOGIN\_JA\_CADASTRADO, ou 400 com os campos inválidos

**Comportamento esperado:** nenhum administrador é criado.

**Critérios de aceite:**

1. Todos os campos inválidos são informados na mesma resposta.

#### Cenário 03 – Cadastro sem permissão

**Dado que** não tenho token ou tenho token de professor ou de aluno\
**Quando** envio o cadastro\
**Então** recebo 401 sem token válido, ou 403 com outro perfil

**Comportamento esperado:** não existe autocadastro de administrador.

**Critérios de aceite:**

1. Nenhum administrador é criado.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN006, RN007, RN009, RN019

### US026 – Criar o primeiro administrador na instalação

Eu como responsável pela instalação quero que a plataforma inicie com um administrador para que os demais usuários possam ser cadastrados.

#### Cenário 01 – Banco sem administrador

**Dado que** o banco não tem administrador e as variáveis ADMIN\_LOGIN e ADMIN\_SENHA estão definidas\
**Quando** a API é iniciada pela primeira vez\
**Então** um administrador é criado com esses dados

**Comportamento esperado:** a criação ocorre após as migrações do banco. O administrador cadastra os professores, que passam a publicar.

**Critérios de aceite:**

1. A senha atende à RN007, é gravada como hash e não aparece nos logs.
2. A autenticação da US009 funciona logo após a partida.

#### Cenário 02 – Administrador já existente

**Dado que** o banco já tem administrador\
**Quando** a API é reiniciada\
**Então** nenhum administrador é criado nem alterado

**Comportamento esperado:** a operação pode ser repetida sem efeito colateral. Uma senha trocada não volta ao valor inicial.

**Critérios de aceite:**

1. A quantidade de administradores é a mesma antes e depois da reinicialização.

#### Cenário 03 – Configuração ausente

**Dado que** o banco não tem administrador e uma das variáveis não foi definida ou é inválida\
**Quando** a API é iniciada\
**Então** a partida é interrompida com uma mensagem que indica a variável

**Comportamento esperado:** a plataforma não entra no ar sem administrador e nunca usa uma senha padrão.

**Critérios de aceite:**

1. A mensagem informa o nome da variável, e não o seu valor.

**Requisitos não funcionais:** RNF006, RNF010, RNF015, RNF016

**Regras de negócio:** RN007, RN010

## Épico EP005 – Gestão de professores

Como administrador, quero cadastrar e manter professores para definir quem pode publicar na plataforma.

Este épico cobre a API; as telas são opcionais e estão no EP007. O acesso sem token responde 401 e o acesso com outro perfil responde 403 em todas as rotas.

### US017 – Cadastrar professor

Eu como administrador quero cadastrar um professor para que ele possa publicar postagens.

#### Cenário 01 – Professor cadastrado

**Dado que** estou autenticado como administrador\
**Quando** envio POST /professores com nome, login e senha válidos\
**Então** recebo 201 com id, nome e login do professor

**Comportamento esperado:** a senha é armazenada somente como hash. O professor já pode se autenticar.

**Critérios de aceite:**

1. Nome, login e senha são obrigatórios.
2. Senha e hash não aparecem na resposta nem nos logs.

#### Cenário 02 – Login já cadastrado

**Dado que** já existe professor com o login informado\
**Quando** envio o cadastro\
**Então** recebo 409 com o código LOGIN\_JA\_CADASTRADO

**Comportamento esperado:** nenhum professor é criado.

**Critérios de aceite:**

1. “Ana.Souza” e “ana.souza” são considerados o mesmo login.

#### Cenário 03 – Dados inválidos

**Dado que** falta um campo obrigatório ou a senha não atende à RN007\
**Quando** envio o cadastro\
**Então** recebo 400 com a lista de campos inválidos

**Comportamento esperado:** todos os campos inválidos são informados na mesma resposta.

**Critérios de aceite:**

1. Nenhum professor é criado.

#### Cenário 04 – Cadastros simultâneos com o mesmo login

**Dado que** duas requisições usam o mesmo login ao mesmo tempo\
**Quando** a API as processa\
**Então** uma responde 201 e a outra responde 409

**Comportamento esperado:** a unicidade é garantida por índice único no banco, além da validação da API.

**Critérios de aceite:**

1. A mesma garantia vale para administradores e alunos.
2. O conflito no banco nunca chega ao cliente como erro 500.

#### Cenário 05 – Mesmo login em perfis diferentes

**Dado que** existe um aluno com o login “ana.souza”\
**Quando** cadastro um professor com o mesmo login\
**Então** recebo 201

**Comportamento esperado:** cada perfil tem sua própria rota de autenticação, e o login é único somente dentro do perfil (RN006).

**Critérios de aceite:**

1. Cada usuário se autentica apenas na rota do seu perfil.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN006, RN007, RN009, RN019

### US018 – Listar professores

Eu como administrador quero listar e filtrar professores por login para localizar um cadastro.

#### Cenário 01 – Lista paginada e filtrada

**Dado que** existem professores cadastrados\
**Quando** envio GET /professores com pagina, limite e login\
**Então** recebo 200 com os professores cujo login contém o texto informado

**Comportamento esperado:** o filtro é opcional e aceita parte do login. Sem ele, todos os professores são listados.

**Critérios de aceite:**

1. O filtro ignora maiúsculas e minúsculas.
2. O total considera o filtro aplicado.
3. O formato da resposta é o mesmo da US014.

#### Cenário 02 – Nenhum professor encontrado

**Dado que** nenhum login contém o texto informado\
**Quando** envio a consulta\
**Então** recebo 200 com itens vazio e total igual a zero

**Comportamento esperado:** ausência de resultado não é erro.

**Critérios de aceite:**

1. Parâmetros de paginação inválidos respondem 400, como na US014.

**Requisitos não funcionais:** RNF006, RNF009

**Regras de negócio:** RN007, RN009, RN012

### US019 – Editar professor

Eu como administrador quero editar os dados de um professor para mantê-los corretos.

#### Cenário 01 – Dados atualizados

**Dado que** o professor existe\
**Quando** envio PUT /professores/:id com nome e login válidos\
**Então** recebo 200 com os dados atualizados

**Comportamento esperado:** a senha só é alterada quando enviada no corpo. O autor dos posts já publicados não muda.

**Critérios de aceite:**

1. Nome e login são obrigatórios; senha é opcional.

#### Cenário 02 – Professor inexistente ou login em uso

**Dado que** o id não existe ou o login pertence a outro professor\
**Quando** envio a requisição\
**Então** recebo 404 com PROFESSOR\_NAO\_ENCONTRADO, ou 409 com LOGIN\_JA\_CADASTRADO

**Comportamento esperado:** nenhum dado é alterado.

**Critérios de aceite:**

1. Reenviar o próprio login atual não gera conflito.
2. Dados inválidos respondem 400, como na US017.

#### Cenário 03 – Senha redefinida com sessão aberta

**Dado que** o professor está com a sessão aberta\
**Quando** o administrador altera a senha dele\
**Então** o professor precisa entrar novamente com a nova senha

**Comportamento esperado:** os tokens anteriores à troca são recusados (RN011). Esta é a forma de recuperar o acesso de quem esqueceu a senha.

**Critérios de aceite:**

1. Alterar apenas nome ou login não encerra a sessão.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN006, RN007, RN009, RN011, RN014, RN019

### US020 – Excluir professor

Eu como administrador quero excluir um professor para encerrar o acesso de quem deixou a instituição.

#### Cenário 01 – Professor excluído

**Dado que** o professor existe\
**Quando** envio DELETE /professores/:id\
**Então** recebo 204 e o professor perde o acesso

**Comportamento esperado:** os posts do professor continuam publicados com o nome do autor (RN014).

**Critérios de aceite:**

1. O professor não consegue mais se autenticar e seus tokens deixam de ser aceitos.
2. A quantidade de posts publicados não muda.

#### Cenário 02 – Professor inexistente

**Dado que** o id não corresponde a um professor\
**Quando** envio a requisição\
**Então** recebo 404 com o código PROFESSOR\_NAO\_ENCONTRADO

**Comportamento esperado:** nenhum registro é alterado.

**Critérios de aceite:**

1. Um id em formato inválido responde 400.

#### Cenário 03 – Professor excluído com sessão aberta

**Dado que** o professor está escrevendo um post\
**Quando** o administrador exclui o cadastro dele e ele aciona “Publicar”\
**Então** a API responde 401 e a interface leva à página de login

**Comportamento esperado:** o post não é publicado.

**Critérios de aceite:**

1. A quantidade de posts não muda.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN009, RN011, RN014

## Épico EP006 – Gestão de alunos

Como professor ou administrador, quero cadastrar e manter alunos para que eles sejam identificados na plataforma.

Este épico cobre a API; as telas são opcionais e estão no EP007.

### US021 – Cadastrar aluno

Eu como professor ou administrador quero cadastrar um aluno para que ele possa se autenticar.

#### Cenário 01 – Aluno cadastrado

**Dado que** estou autenticado como professor ou administrador\
**Quando** envio POST /alunos com nome, login e senha válidos\
**Então** recebo 201 com id, nome e login do aluno

**Comportamento esperado:** a senha é armazenada somente como hash.

**Critérios de aceite:**

1. Nome, login e senha são obrigatórios.
2. Senha e hash não aparecem na resposta nem nos logs.

#### Cenário 02 – Cadastro sem permissão

**Dado que** não tenho token ou tenho token de aluno\
**Quando** envio o cadastro\
**Então** recebo 401 sem token válido, ou 403 com token de aluno

**Comportamento esperado:** somente professores e administradores cadastram alunos (RN008).

**Critérios de aceite:**

1. Nenhum aluno é criado.
2. A mesma regra vale para as demais rotas deste épico.

#### Cenário 03 – Login em uso ou dados inválidos

**Dado que** o login já pertence a outro aluno ou há campo inválido\
**Quando** envio o cadastro\
**Então** recebo 409 com LOGIN\_JA\_CADASTRADO, ou 400 com os campos inválidos

**Comportamento esperado:** todos os campos inválidos são informados na mesma resposta.

**Critérios de aceite:**

1. Nenhum aluno é criado.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN006, RN007, RN008, RN019

### US022 – Listar alunos

Eu como professor ou administrador quero listar e filtrar alunos por login para localizar um cadastro.

#### Cenário 01 – Lista paginada e filtrada

**Dado que** existem alunos cadastrados\
**Quando** envio GET /alunos com pagina, limite e login\
**Então** recebo 200 com os alunos cujo login contém o texto informado

**Comportamento esperado:** o filtro é opcional e aceita parte do login.

**Critérios de aceite:**

1. O filtro ignora maiúsculas e minúsculas.
2. O total considera o filtro aplicado.
3. O formato da resposta é o mesmo da US014.

#### Cenário 02 – Nenhum aluno encontrado

**Dado que** nenhum login contém o texto informado\
**Quando** envio a consulta\
**Então** recebo 200 com itens vazio e total igual a zero

**Comportamento esperado:** ausência de resultado não é erro.

**Critérios de aceite:**

1. Parâmetros de paginação inválidos respondem 400, como na US014.

**Requisitos não funcionais:** RNF006, RNF009

**Regras de negócio:** RN007, RN008, RN012

### US023 – Editar aluno

Eu como professor ou administrador quero editar os dados de um aluno para mantê-los corretos.

#### Cenário 01 – Dados atualizados

**Dado que** o aluno existe\
**Quando** envio PUT /alunos/:id com nome e login válidos\
**Então** recebo 200 com os dados atualizados

**Comportamento esperado:** a senha só é alterada quando enviada no corpo.

**Critérios de aceite:**

1. Nome e login são obrigatórios; senha é opcional.

#### Cenário 02 – Aluno inexistente ou login em uso

**Dado que** o id não existe ou o login pertence a outro aluno\
**Quando** envio a requisição\
**Então** recebo 404 com ALUNO\_NAO\_ENCONTRADO, ou 409 com LOGIN\_JA\_CADASTRADO

**Comportamento esperado:** nenhum dado é alterado.

**Critérios de aceite:**

1. Reenviar o próprio login atual não gera conflito.
2. Dados inválidos respondem 400, como na US021.

#### Cenário 03 – Senha redefinida

**Dado que** o aluno esqueceu a senha\
**Quando** um professor ou administrador envia uma nova senha\
**Então** o aluno passa a se autenticar com ela

**Comportamento esperado:** a senha antiga e os tokens anteriores deixam de valer (RN011).

**Critérios de aceite:**

1. Quem altera a senha é identificado no log; a senha não.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN006, RN007, RN008, RN011, RN019

### US024 – Excluir aluno

Eu como professor ou administrador quero excluir um aluno para remover cadastros que não são mais necessários.

#### Cenário 01 – Aluno excluído

**Dado que** o aluno existe\
**Quando** envio DELETE /alunos/:id\
**Então** recebo 204 e o aluno perde o acesso

**Comportamento esperado:** o registro é removido e os tokens desse aluno deixam de ser aceitos.

**Critérios de aceite:**

1. O aluno não aparece mais na listagem.
2. A operação é registrada em log com o id e o perfil de quem a executou.

#### Cenário 02 – Aluno inexistente

**Dado que** o id não corresponde a um aluno\
**Quando** envio a requisição\
**Então** recebo 404 com o código ALUNO\_NAO\_ENCONTRADO

**Comportamento esperado:** nenhum registro é alterado.

**Critérios de aceite:**

1. Um id em formato inválido responde 400.

**Requisitos não funcionais:** RNF006, RNF009, RNF010

**Regras de negócio:** RN008, RN011

## Épico EP007 – Telas de gestão de usuários (opcional)

Como administrador ou professor, quero gerenciar usuários pela interface para não depender de ferramentas de API.

O enunciado não exige estas telas (D13). Elas usam as rotas dos épicos EP002, EP005 e EP006. A gestão de administradores continua somente na API.

### US027 – Entrar como administrador pela interface

Eu como administrador quero entrar pela tela de login para gerenciar professores e alunos.

#### Cenário 01 – Login com o perfil administrador

**Dado que** tenho cadastro de administrador\
**Quando** seleciono o perfil Administrador, informo login e senha corretos e aciono “Entrar”\
**Então** acesso a página Professores com a sessão iniciada

**Comportamento esperado:** a interface envia POST /administradores/autenticacao. Com o perfil Professor selecionado, ela envia POST /professores/autenticacao.

**Critérios de aceite:**

1. A tela oferece os perfis Aluno, Professor e Administrador. O perfil Professor vem selecionado por padrão; ao entrar por “Entre para comentar”, vem Aluno; após a sessão expirar, vem o último perfil usado.
2. O menu do administrador exibe Posts, Professores e Alunos.
3. O menu do professor exibe Posts, Administração, Novo post e Alunos.

#### Cenário 02 – Perfil incorreto

**Dado que** tenho cadastro de administrador\
**Quando** tento entrar com o perfil Professor selecionado\
**Então** vejo “Login ou senha inválidos.”

**Comportamento esperado:** a mensagem não informa que o login existe em outro perfil (RN015).

**Critérios de aceite:**

1. O perfil selecionado e o login digitado são mantidos.
2. Valem também os cenários de tentativas excedidas e de falha de comunicação da US005.

#### Cenário 03 – Página de outro perfil

**Dado que** estou autenticado como administrador\
**Quando** digito o endereço da administração de posts\
**Então** vejo “Seu perfil não tem acesso a esta página.” e um link para a minha página inicial

**Comportamento esperado:** a sessão é mantida. O mesmo ocorre com o professor que acessa a página Professores.

**Critérios de aceite:**

1. Nenhum dado da página restrita é consultado nem exibido.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008

**Regras de negócio:** RN002, RN009, RN011, RN015, RN018

### US028 – Consultar professores e alunos

Eu como administrador ou professor quero ver e filtrar os usuários cadastrados para localizar um cadastro.

#### Cenário 01 – Lista exibida

**Dado que** existem usuários cadastrados\
**Quando** acesso a página Professores ou a página Alunos\
**Então** vejo nome e login de cada usuário, com os botões “Editar” e “Excluir”

**Comportamento esperado:** as páginas consultam GET /professores e GET /alunos. Somente o administrador acessa Professores; administrador e professor acessam Alunos.

**Critérios de aceite:**

1. A lista é paginada e informa o total de cadastros.
2. O filtro por login aceita parte do texto e retorna à página 1.
3. Em telas pequenas, os botões continuam visíveis, sem rolagem horizontal.

#### Cenário 02 – Nenhum resultado

**Dado que** não há cadastros ou nenhum login contém o texto informado\
**Quando** a consulta termina\
**Então** vejo “Nenhum professor cadastrado.” ou “Nenhum professor encontrado com o login” seguido do texto

**Comportamento esperado:** a página Alunos usa as mesmas mensagens com a palavra “aluno”.

**Critérios de aceite:**

1. Com filtro aplicado, a página oferece a ação “Limpar filtro”.

#### Cenário 03 – Falha ou sessão expirada

**Dado que** a API está indisponível ou minha sessão expirou\
**Quando** acesso a página\
**Então** vejo a mensagem de erro com “Tentar novamente”, ou sou levado à página de login

**Comportamento esperado:** após o novo login, volto à mesma página se o meu perfil tiver acesso a ela.

**Critérios de aceite:**

1. Uma falha de rede não encerra a sessão.

**Requisitos não funcionais:** RNF001, RNF002, RNF008

**Regras de negócio:** RN007, RN008, RN009, RN012

### US029 – Cadastrar professor ou aluno pela interface

Eu como administrador ou professor quero preencher um formulário para cadastrar um usuário.

#### Cenário 01 – Cadastro concluído

**Dado que** acionei “Novo professor” ou “Novo aluno”\
**Quando** preencho nome, login e senha e aciono “Cadastrar”\
**Então** o usuário aparece na lista e vejo a mensagem de confirmação

**Comportamento esperado:** o formulário abre em uma janela sobre a lista e envia POST /professores ou POST /alunos.

**Critérios de aceite:**

1. O formulário informa os requisitos da senha (RN007).
2. A opção “Mostrar senha” permite conferir o que foi digitado.
3. O novo usuário já consegue se autenticar.
4. O botão fica desabilitado durante o envio.

#### Cenário 02 – Dados inválidos ou login em uso

**Dado que** há campo inválido ou o login já pertence a outro usuário do mesmo perfil\
**Quando** aciono “Cadastrar”\
**Então** vejo a mensagem junto ao campo correspondente

**Comportamento esperado:** para a resposta 409, o campo login exibe “Este login já está em uso.”

**Critérios de aceite:**

1. A janela permanece aberta com os dados digitados.
2. O foco vai para o primeiro campo inválido.

#### Cenário 03 – Cadastro cancelado ou com falha

**Dado que** o formulário está aberto\
**Quando** aciono “Cancelar” ou a tecla Esc, ou a API não responde ao envio\
**Então** a janela fecha sem cadastrar, ou exibe “Não foi possível salvar. Tente novamente.”

**Comportamento esperado:** o cancelamento descarta os dados sem pedir confirmação. A falha mantém a janela aberta e preenchida.

**Critérios de aceite:**

1. Nenhum usuário é criado.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008

**Regras de negócio:** RN006, RN007, RN008, RN009, RN019

### US030 – Editar professor ou aluno pela interface

Eu como administrador ou professor quero alterar um cadastro para corrigir dados ou redefinir a senha.

#### Cenário 01 – Cadastro alterado

**Dado que** acionei “Editar” em um usuário da lista\
**Quando** altero nome ou login e aciono “Salvar alterações”\
**Então** a lista exibe os novos dados e vejo “Alterações salvas.”

**Comportamento esperado:** a janela é preenchida com os dados da própria lista, porque não há rota de consulta de usuário por id. O envio usa PUT /professores/:id ou PUT /alunos/:id.

**Critérios de aceite:**

1. A senha atual nunca é exibida.
2. Com o campo de nova senha vazio, a interface não envia a senha.

#### Cenário 02 – Senha redefinida

**Dado que** o usuário esqueceu a senha\
**Quando** informo uma nova senha e salvo\
**Então** ele passa a entrar com a nova senha

**Comportamento esperado:** o formulário avisa que o usuário precisará entrar novamente (RN011).

**Critérios de aceite:**

1. A sessão de quem fez a alteração não é afetada.

#### Cenário 03 – Cadastro inexistente ou login em uso

**Dado que** o usuário foi excluído por outra pessoa ou o novo login já está em uso\
**Quando** aciono “Salvar alterações”\
**Então** vejo “Este cadastro não existe mais.” ou “Este login já está em uso.”

**Comportamento esperado:** a janela permanece aberta e nenhum dado é alterado.

**Critérios de aceite:**

1. Valem as demais validações da US029.

**Requisitos não funcionais:** RNF001, RNF002, RNF006, RNF008

**Regras de negócio:** RN006, RN007, RN008, RN009, RN011, RN014, RN019

### US031 – Excluir professor ou aluno pela interface

Eu como administrador ou professor quero excluir um cadastro para encerrar o acesso do usuário.

#### Cenário 01 – Cadastro excluído

**Dado que** acionei “Excluir” em um usuário da lista\
**Quando** confirmo a exclusão\
**Então** ele sai da lista e vejo a mensagem de confirmação

**Comportamento esperado:** a interface envia DELETE /professores/:id ou DELETE /alunos/:id.

**Critérios de aceite:**

1. A confirmação mostra o nome do usuário e informa que a ação não pode ser desfeita.
2. Para professor, a confirmação informa que os posts publicados continuam disponíveis (RN014).

#### Cenário 02 – Exclusão cancelada

**Dado que** a confirmação está aberta\
**Quando** aciono “Cancelar” ou a tecla Esc\
**Então** o cadastro é mantido

**Comportamento esperado:** nenhuma requisição é enviada.

**Critérios de aceite:**

1. O foco retorna ao botão “Excluir” do usuário.

#### Cenário 03 – Cadastro já excluído ou falha

**Dado que** o cadastro já foi excluído ou a API está indisponível\
**Quando** confirmo a exclusão\
**Então** vejo “Este cadastro já havia sido excluído.” ou “Não foi possível excluir. Tente novamente.”

**Comportamento esperado:** no primeiro caso, a lista é atualizada; no segundo, o usuário continua nela.

**Critérios de aceite:**

1. O usuário só sai da lista após a resposta da API.

**Requisitos não funcionais:** RNF002, RNF008, RNF010

**Regras de negócio:** RN008, RN009, RN011, RN014

## Regras de negócio

As regras valem para todo o sistema e são garantidas pela API, independentemente da interface.

| ID | Regra | Origem |
| --- | --- | --- |
| RN001 | A lista, a busca e a leitura de posts são públicas e não exigem autenticação | Decisão |
| RN002 | Somente professor autenticado cria, edita e exclui posts | Páginas restritas a autenticados: enunciado; restrição ao perfil professor: decisão D05 |
| RN003 | Qualquer professor autenticado edita e exclui qualquer post, inclusive de outros autores | Decisão D05 |
| RN004 | Todo post tem título (até 150 caracteres), conteúdo (até 20.000) e autor (até 150). Nenhum deles pode ser vazio | Campos do enunciado; limites: decisão do projeto |
| RN005 | A breve descrição corresponde aos primeiros 160 caracteres do conteúdo, cortados no fim de uma palavra | Decisão D07 |
| RN006 | O login é único dentro de cada perfil, sem distinção entre maiúsculas e minúsculas | Decisão |
| RN007 | A senha tem de 8 a 72 caracteres, com ao menos uma letra e um número. É armazenada como hash e nunca é devolvida pela API | Decisão |
| RN008 | Somente professores e administradores cadastram, consultam, editam e excluem alunos | Cadastro: enunciado; demais: decisão D03 |
| RN009 | Somente administradores gerenciam professores e administradores | Decisão D03 |
| RN010 | A plataforma mantém sempre ao menos um administrador. O primeiro é criado na instalação; os demais, por outro administrador | Decisão D02 |
| RN011 | O token identifica usuário e perfil e vale 8 horas. É recusado o token expirado, adulterado, de usuário excluído ou emitido antes da última troca de senha | Decisão |
| RN012 | Toda listagem de usuários e de posts é paginada; a de comentários não é. Padrão: página 1, limite 20; o limite máximo é 100 | Paginação de usuários: enunciado; posts e valores: decisão do projeto |
| RN013 | A exclusão de post é definitiva e remove também os comentários. A interface sempre pede confirmação | Decisão |
| RN014 | A exclusão ou a edição de um professor não altera os posts publicados nem o nome do autor | Decisão D08 |
| RN015 | A falha de autenticação não informa se o erro está no login ou na senha | Decisão |
| RN016 | Comentário exige aluno ou professor autenticado e texto de até 1.000 caracteres. Nome e perfil do autor vêm da conta; administrador não comenta | Decisão D09 |
| RN017 | Em edições simultâneas do mesmo registro, prevalece a última gravação | Decisão D11 |
| RN018 | Após cinco falhas de autenticação em 15 minutos, para o mesmo login e origem, novas tentativas são recusadas por 15 minutos | Decisão D12 |
| RN019 | O login tem de 3 a 50 caracteres: letras sem acento, números, ponto, hífen e sublinhado. O nome tem até 150. Espaços no início e no fim dos textos são removidos, exceto na senha | Decisão |
| RN020 | Datas são geradas pela API em UTC, no formato ISO 8601, e exibidas no horário de Brasília. Datas e ids enviados no corpo são ignorados | Decisão |

## Requisitos não funcionais

O enunciado exige React, responsividade, acessibilidade, Docker, CI/CD e documentação. As metas numéricas são decisões do projeto.

| ID | Categoria | Requisito | Como verificar |
| --- | --- | --- | --- |
| RNF001 | Responsividade | Todas as telas funcionam de 360 px a 1.920 px de largura, sem rolagem horizontal | Teste em 360, 768 e 1.440 px |
| RNF002 | Acessibilidade | As telas atendem à WCAG 2.1 nível AA: contraste, rótulos, foco visível e uso completo por teclado | Auditoria com axe ou Lighthouse e navegação por teclado |
| RNF003 | Tecnologia | A interface usa React com componentes funcionais e hooks | Revisão de código |
| RNF004 | Estilização | A interface usa Styled Components, com cores e espaçamentos definidos em um tema único | Revisão de código |
| RNF005 | Estado | A sessão do usuário é compartilhada por Context API | Revisão de código |
| RNF006 | Segurança | Senhas com hash, autorização por perfil na API, conteúdo tratado como texto e segredos em variáveis de ambiente | Testes de API e varredura de segredos |
| RNF007 | Desempenho | Lista, busca e leitura respondem em até 2 segundos com 1.000 posts | Teste de carga em ambiente local |
| RNF008 | Usabilidade | Toda consulta ou envio exibe estados de carregamento, sucesso, vazio e erro | Teste funcional das telas |
| RNF009 | Padrão de API | Erros seguem o formato código, mensagem e detalhes; as rotas são documentadas com OpenAPI | Testes de contrato |
| RNF010 | Auditoria | Autenticações, escritas e exclusões são registradas em log, sem senha nem token | Inspeção dos logs |
| RNF011 | Implantação | Front-end e back-end têm Dockerfile e sobem juntos. O CI/CD executa lint, testes e build | Execução a partir de um clone limpo |
| RNF012 | Documentação | O README traz setup, arquitetura, guia de uso e a separação entre o que já existia e o que é novo | Revisão por integrante que não o escreveu |
| RNF013 | Integração | A API aceita chamadas do navegador somente da origem configurada do front-end (CORS), inclusive com o cabeçalho Authorization | Publicar um post pelo navegador, com front-end e API em portas diferentes |
| RNF014 | Navegação | O servidor do front-end devolve a aplicação para qualquer rota da interface, sem responder 404 | Recarregar a página de leitura e a de edição no ambiente Docker |
| RNF015 | Inicialização | A partida segue a ordem banco, migrações, administrador inicial, API e front-end. GET /saude responde 200 somente com o banco acessível. Os dados persistem após reiniciar | Subir do zero com um único comando, reiniciar e conferir os posts |
| RNF016 | Configuração | Toda configuração vem de variáveis de ambiente, com um arquivo .env.example. A API não inicia sem uma variável obrigatória | Remover uma variável e conferir a mensagem de partida |
| RNF017 | Testes | Cada cenário de API tem ao menos um teste automatizado, executado no CI contra um banco real | Relatório do CI com a US e o cenário no nome do teste |

## Contrato da API

O enunciado define 13 rotas de usuários. As rotas de posts, de comentários, de saúde e de cadastro e autenticação de administrador complementam o enunciado (D01, D02 e D09).

| Método e rota | Entrada | Sucesso | Acesso | US |
| --- | --- | --- | --- | --- |
| GET /administradores | Query: pagina, limite | 200 | Administrador | US014 |
| PUT /administradores/:id | Corpo: nome, login, senha (opcional) | 200 | Administrador | US015 |
| DELETE /administradores/:id | Rota: id | 204 | Administrador | US016 |
| POST /administradores/autenticacao (complementar) | Corpo: login, senha | 200 | Público | US009 |
| POST /professores | Corpo: nome, login, senha | 201 | Administrador | US017 |
| GET /professores | Query: pagina, limite, login | 200 | Administrador | US018 |
| PUT /professores/:id | Corpo: nome, login, senha (opcional) | 200 | Administrador | US019 |
| DELETE /professores/:id | Rota: id | 204 | Administrador | US020 |
| POST /professores/autenticacao | Corpo: login, senha | 200 | Público | US005 |
| POST /alunos | Corpo: nome, login, senha | 201 | Professor, administrador | US021 |
| GET /alunos | Query: pagina, limite, login | 200 | Professor, administrador | US022 |
| PUT /alunos/:id | Corpo: nome, login, senha (opcional) | 200 | Professor, administrador | US023 |
| DELETE /alunos/:id | Rota: id | 204 | Professor, administrador | US024 |
| POST /alunos/autenticacao | Corpo: login, senha | 200 | Público | US008 |
| GET /posts (complementar) | Query: pagina, limite, busca | 200 | Público | US001, US002, US010 |
| GET /posts/:id (complementar) | Rota: id | 200 | Público | US003, US012 |
| POST /posts (complementar) | Corpo: titulo, conteudo, autor | 201 | Professor | US011 |
| PUT /posts/:id (complementar) | Corpo: titulo, conteudo, autor | 200 | Professor | US012 |
| DELETE /posts/:id (complementar) | Rota: id | 204 | Professor | US013 |
| GET /posts/:id/comentarios (opcional) | Rota: id | 200 | Público | US004 |
| POST /posts/:id/comentarios (opcional) | Corpo: texto | 201 | Aluno, professor | US004 |
| POST /administradores (complementar) | Corpo: nome, login, senha | 201 | Administrador | US025 |
| GET /saude (complementar) | Nenhuma | 200 | Público | RNF015 |

### Formatos de resposta

Autenticação, igual para os três perfis:

```json
{
  "token": "eyJhbGciOi...",
  "expiraEm": "2026-12-17T07:00:00.000Z",
  "usuario": { "id": "8d2f...", "nome": "Ana Souza", "login": "ana.souza", "perfil": "PROFESSOR" }
}
```

Listagem paginada. Em GET /posts, cada item traz descricao no lugar de conteudo:

```json
{
  "itens": [
    { "id": "41c0...", "titulo": "Frações equivalentes", "descricao": "Dobre uma folha ao meio...", "autor": "Beatriz Lima", "criadoEm": "2026-12-03T13:20:00.000Z", "atualizadoEm": null }
  ],
  "total": 1,
  "pagina": 1,
  "limite": 20,
  "totalPaginas": 1
}
```

Post completo, em GET /posts/:id e nas respostas de criação e edição:

```json
{
  "id": "41c0...",
  "titulo": "Frações equivalentes",
  "conteudo": "Dobre uma folha ao meio e pinte uma das partes...",
  "autor": "Beatriz Lima",
  "criadoEm": "2026-12-03T13:20:00.000Z",
  "atualizadoEm": null
}
```

Erro:

```json
{
  "codigo": "DADOS_INVALIDOS",
  "mensagem": "Existem campos inválidos.",
  "detalhes": [{ "campo": "titulo", "mensagem": "Informe o título." }]
}
```

### Comportamento comum a todas as rotas

1. A API verifica, nesta ordem: autenticação, perfil, formato dos dados, existência do registro e regra de negócio. A primeira falha define a resposta.
2. O token é enviado no cabeçalho Authorization, no formato Bearer.
3. Campos desconhecidos no corpo são ignorados. O perfil nunca é aceito como entrada.
4. Um corpo que não é JSON válido responde 400 com JSON\_INVALIDO; acima de 1 MB, responde 413.
5. Uma rota inexistente responde 404 com ROTA\_NAO\_ENCONTRADA.
6. Respostas 204 não têm corpo, e a interface não tenta lê-lo.

### Códigos de erro

| HTTP | Situação | Códigos |
| --- | --- | --- |
| 400 | Corpo, parâmetro ou id inválido | DADOS\_INVALIDOS, JSON\_INVALIDO |
| 401 | Token ausente, expirado ou de usuário excluído; credencial incorreta | NAO\_AUTENTICADO, CREDENCIAIS\_INVALIDAS |
| 403 | Perfil sem permissão | ACESSO\_NEGADO |
| 404 | Registro inexistente | POST\_NAO\_ENCONTRADO, ADMINISTRADOR\_NAO\_ENCONTRADO, PROFESSOR\_NAO\_ENCONTRADO, ALUNO\_NAO\_ENCONTRADO |
| 409 | Login em uso no mesmo perfil | LOGIN\_JA\_CADASTRADO |
| 422 | Exclusão do último administrador | ULTIMO\_ADMINISTRADOR |
| 500 | Falha inesperada, sem detalhes técnicos na resposta | ERRO\_INTERNO |
| 404 | Rota inexistente | ROTA\_NAO\_ENCONTRADA |
| 413 | Corpo acima de 1 MB | CORPO\_MUITO\_GRANDE |
| 429 | Excesso de falhas de autenticação | MUITAS\_TENTATIVAS |
| 503 | Banco de dados inacessível | SERVICO\_INDISPONIVEL |

## Modelo de dados

Cinco tabelas sustentam todas as histórias. Os ids são UUID gerados pela API.

| Tabela | Campos | Restrições |
| --- | --- | --- |
| administradores, professores e alunos (três tabelas iguais) | id, nome, login, senha\_hash, senha\_alterada\_em, criado\_em, atualizado\_em | Índice único no login em minúsculas; nome e login obrigatórios |
| posts | id, titulo, conteudo, autor, professor\_id, criado\_em, atualizado\_em | professor\_id aceita nulo e passa a nulo quando o professor é excluído; atualizado\_em é nulo até a primeira edição |
| comentarios | id, post\_id, autor\_id, autor\_perfil, nome, texto, criado\_em | post\_id, autor\_id e autor\_perfil (ALUNO ou PROFESSOR) obrigatórios; nome copiado da conta no envio; excluídos junto com o post |

1. O texto do campo autor fica gravado no post e não depende da tabela de professores (RN014).
2. A data senha\_alterada\_em é comparada com a emissão do token (RN011).
3. Se já houver posts da fase anterior, a migração os preserva com professor\_id nulo.
4. Listagens com a mesma data de criação usam o id como desempate, para que nenhum item se repita entre páginas.

## Funcionamento integrado

A plataforma depende de três serviços (banco, API e front-end) e das variáveis abaixo.

| Variável | Serviço | Uso | Se ausente |
| --- | --- | --- | --- |
| DATABASE\_URL | API | Conexão com o banco | API não inicia |
| JWT\_SECRET | API | Assinatura dos tokens, com 32 caracteres ou mais | API não inicia |
| CORS\_ORIGEM | API | Endereço do front-end autorizado | API não inicia |
| ADMIN\_LOGIN e ADMIN\_SENHA | API | Primeiro administrador (US026) | API não inicia se não houver administrador |
| PORT | API | Porta da API | Usa 3000 |
| API\_URL | Front-end | Endereço da API acessível pelo navegador | Build do front-end falha |

A API\_URL precisa ser o endereço que o navegador enxerga, e não o nome interno do serviço no Docker.

### Roteiro de validação de ponta a ponta

O sistema é considerado funcional quando os doze passos passam, em sequência, a partir de um clone limpo.

Os passos 2, 3 e 11 e os cadastros dos passos 10 e 12 usam o Swagger ou, se o EP007 for implementado, a interface.

1. Copiar o .env.example, preencher as variáveis e subir os serviços com um único comando. GET /saude responde 200.
2. Autenticar o administrador inicial e receber um token (US009, US026).
3. Cadastrar um professor e confirmar que ele aparece na listagem filtrada por login (US017, US018).
4. Abrir o front-end sem login e ver a mensagem de lista vazia (US001).
5. Digitar o endereço da página de criação e ser levado ao login (US006).
6. Entrar como professor e chegar à página de criação (US005).
7. Publicar um post, encontrá-lo na página principal e localizá-lo pela busca (US011, US001, US002).
8. Recarregar a página do post e publicar um comentário (US003, US004).
9. Editar o post e conferir a data de atualização (US012).
10. Cadastrar um aluno, entrar com ele pela interface e publicar um comentário; com o token dele, tentar criar um post e receber 403 (US021, US008, US032, US004, US006).
11. Excluir o professor pela API: o post continua visível e a sessão dele deixa de funcionar (US020).
12. Cadastrar e autenticar outro professor, excluir o post e reiniciar os serviços: o post não reaparece e os usuários permanecem (US013, RNF015).

## Checklist de entrega

O enunciado pede três entregáveis: código-fonte, apresentação gravada e documentação.

### Código-fonte

- [ ] Repositório no GitHub com front-end e back-end, acessível ao avaliador
- [ ] Dockerfile do front-end e da API, com um único comando para subir tudo
- [ ] CI/CD com lint, testes e build, com a última execução aprovada
- [ ] Arquivo .env.example sem segredos reais, e nenhum segredo no histórico
- [ ] Roteiro de validação de doze passos executado a partir de um clone limpo

### README

- [ ] O que já existia e o que foi desenvolvido nesta fase
- [ ] Setup inicial e como executar a solução integrada
- [ ] Arquitetura do front-end: pastas, componentes, rotas, contexto de sessão e chamadas à API
- [ ] Guia de uso por perfil, com capturas das telas
- [ ] Campos definidos pelo grupo em cada rota e link para a documentação OpenAPI

### Documento do projeto

- [ ] Arquitetura do sistema, com diagrama dos três serviços
- [ ] Uso da aplicação
- [ ] Relato de experiências e desafios, escrito pela equipe

### Apresentação gravada

- [ ] Subida do ambiente e primeiro acesso do administrador
- [ ] Cadastro de professor e de aluno
- [ ] Tentativa de abrir uma página protegida sem login
- [ ] Criação, busca, leitura, edição e exclusão de um post
- [ ] Mesma tela em desktop e em celular, e navegação por teclado
- [ ] Detalhes técnicos: hooks, Context API, Styled Components, autorização na API e CI/CD

## Rastreabilidade com o enunciado

Todos os itens do enunciado têm cobertura em história, requisito ou entregável.

| Item do enunciado | Página | Cobertura |
| --- | --- | --- |
| Rotas para administradores | 3 | US014, US015, US016 |
| Rotas para professores | 3 e 4 | US005, US017, US018, US019, US020 |
| Rotas para alunos | 4 e 5 | US008, US021, US022, US023, US024 |
| Página principal e busca | 6 | US001, US002 |
| Página de leitura e comentários | 6 | US003, US004, US032 |
| Página de criação | 6 | US011 |
| Página de edição | 6 | US012 |
| Página administrativa | 6 | US010, US013 |
| Login de professores e páginas protegidas | 6 | US005, US006, US007 |
| React, hooks e componentes funcionais | 7 | RNF003 |
| Estilização e responsividade | 7 | RNF001, RNF004 |
| Integração com endpoints REST e estado | 7 | US001 a US006, US010 a US013, RNF005 |
| Documentação técnica no README | 2 e 7 | RNF012 |
| Repositório com Dockerfiles e CI/CD | 7 | RNF011 |
| Vídeo de demonstração com detalhes técnicos | 7 | Entregável do grupo |
| Documento de arquitetura, uso e relato de experiências | 7 | RNF012; o relato é entregável do grupo |

US025 e US026 também não constam do enunciado. Elas decorrem da decisão D02: sem elas, não haveria como criar administradores e, portanto, professores.

US027 a US031 são telas que o enunciado declara não exigidas. Elas entram como diferencial, pela decisão D13, e não são pré-requisito das demais histórias.

US032 dá uso na interface à autenticação de alunos que o enunciado exige na API (decisão D15). Assim como os comentários, ela é diferencial.

US007 e US009 não constam do enunciado: a primeira completa o ciclo de login e a segunda decorre da decisão D02.
