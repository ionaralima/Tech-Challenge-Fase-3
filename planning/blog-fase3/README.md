# Protótipo — Plataforma de Blogging (Tech Challenge Fase 3)

Protótipo navegável, zero-build (Preact + htm + HTM UI + Tailwind v4 no navegador), com API simulada no próprio navegador. Fonte dos requisitos: `requisitos.txt` (cópia do documento "Tech Challenge Fase 3 – Requisitos da Plataforma de Blogging").

## Como rodar

```
node planning/blog-fase3/serve.mjs 5173
```

Abra http://localhost:5173. O servidor devolve `index.html` para qualquer rota (RNF014).

## Contas de demonstração (dados locais do protótipo)

| Perfil | Login | Senha |
|---|---|---|
| Aluno | bia.carvalho (e os demais da página Alunos) | Aula2026 |
| Professor | ana.souza (também bruno.lima, carla.mendes, diego.rocha) | Aula2026 |
| Administrador | admin | Admin2026 |

O login já vem preenchido conforme o perfil escolhido.

## Cenas (`?route=<id>`)

| id | Rota | Histórias |
|---|---|---|
| home | `/` | US001, US002 |
| post | `/post/:id` | US003, US004 (comentar exige aluno ou professor logado) |
| login | `/login` | US005, US006 C03, US027 e login de aluno |
| admin | `/admin` | US010, US013 |
| novo | `/admin/novo` | US011 |
| editar | `/admin/editar/:id` | US012 |
| professores | `/professores` | US028–US031 (admin) |
| alunos | `/alunos` | US028–US031 (admin e professor) |

## Comentários e login de aluno

O aluno entra pela interface (US032) e **comentar exige login de aluno ou professor** (D09, D15, RN016). O visitante lê e busca posts, mas não comenta. O nome do comentário vem da conta e aparece com o perfil (Aluno ou Professor). O administrador não comenta.

## Barra do protótipo (topo, fora do produto)

- **Cena**: pula entre as telas.
- **API**: normal · lenta (1,8 s) · sem posts · indisponível — exercita os estados de carregamento, vazio e erro (RNF008).
- **Expirar sessão**: a próxima ação protegida recebe 401 (US006 C03, US011 C05 — o texto em edição é recuperado após o novo login).
- **Restaurar dados**: volta posts e usuários ao estado inicial.

## Regras implementadas na API simulada (`proto/lib/api.js`)

Busca sem acento/maiúsculas com todas as palavras e termo literal (US002), descrição de 160 caracteres cortada em palavra (RN005), limites de campos (RN004, RN016, RN019), senha (RN007), login único por perfil sem diferenciar maiúsculas (RN006), bloqueio após 5 falhas em 15 min (RN018), token recusado após troca de senha ou exclusão (RN011), posts mantidos ao excluir professor (RN014), exclusão de post remove comentários (RN013), paginação com reposicionamento (US001 C04, US010 C04).

Os dados ficam no `localStorage` do navegador, então sobrevivem ao recarregar e são compartilhados entre abas (US007 C03).

## Fora do protótipo

Rotas só de API (EP004 administradores, US026 admin inicial), Docker, CI/CD e OpenAPI.
