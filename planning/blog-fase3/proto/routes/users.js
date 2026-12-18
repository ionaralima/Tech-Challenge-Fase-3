// US028 Consultar · US029 Cadastrar · US030 Editar · US031 Excluir professores e alunos
import { html } from "htm/preact";
import { useEffect, useState } from "preact/hooks";
import { Button } from "htm-ui/button.js";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "htm-ui/dialog.js";
import { Field, FieldDescription, FieldError, FieldLabel } from "htm-ui/field.js";
import { Icon } from "htm-ui/icon.js";
import { Input } from "htm-ui/input.js";
import { toast } from "htm-ui/sonner.js";
import { Spinner } from "htm-ui/spinner.js";
import { atualizarUsuario, criarUsuario, excluirUsuario, listarUsuarios, validarUsuario } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { Carregando, Confirmar, ErroCarregar, Paginacao, Vazio, useDebounced, useNativeDialog } from "../lib/ui.js";

const LIMITE = 8;
const TXT = {
  professores: { titulo: "Professores", um: "professor", novo: "Novo professor", icone: "lucide:users", desc: "Quem pode publicar e editar posts." },
  alunos: { titulo: "Alunos", um: "aluno", novo: "Novo aluno", icone: "lucide:graduation-cap", desc: "Alunos identificados na plataforma." },
};

export function UsersPage({ tipo }) {
  const t = TXT[tipo];
  const { token, expirou } = useSession();
  const [filtro, setFiltro] = useState("");
  const termo = useDebounced(filtro.trim(), 300);
  const [pagina, setPagina] = useState(1);
  const [estado, setEstado] = useState({ status: "carregando" });
  const [tentativa, setTentativa] = useState(0);
  const [editando, setEditando] = useState(null); // null | {} (novo) | usuário
  const [alvo, setAlvo] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => setPagina(1), [termo]);
  useEffect(() => {
    setEstado((e) => ({ ...e, status: "carregando" }));
    listarUsuarios(token(), tipo, { pagina, limite: LIMITE, login: termo })
      .then((res) => {
        if (res.total > 0 && pagina > res.totalPaginas) return setPagina(res.totalPaginas);
        setEstado({ status: "ok", res, termo });
      })
      .catch((err) => (err.status === 401 ? expirou() : setEstado({ status: "erro" })));
  }, [tipo, termo, pagina, tentativa]);

  const recarregar = () => setTentativa((x) => x + 1);

  const confirmarExclusao = async () => {
    setExcluindo(true);
    try {
      await excluirUsuario(token(), tipo, alvo.id);
      toast.success(`${alvo.nome} foi excluído.`);
      setAlvo(null);
      recarregar();
    } catch (err) {
      if (err.status === 401) return expirou();
      if (err.status === 404) {
        toast.warning("Este cadastro já havia sido excluído.");
        setAlvo(null);
        recarregar();
      } else toast.error("Não foi possível excluir. Tente novamente.");
    } finally {
      setExcluindo(false);
    }
  };

  const { status, res } = estado;
  const novoBtn = html`
    <${Button} onClick=${() => setEditando({})}>
      <${Icon} icon="lucide:user-plus" />
      ${t.novo}
    <//>
  `;

  return html`
    <main class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-1">
          <h1 class="text-3xl font-semibold tracking-tight">${t.titulo}</h1>
          <p class="text-muted-foreground">${t.desc}</p>
        </div>
        ${novoBtn}
      </div>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative w-full sm:w-80">
          <label for="filtro" class="sr-only">Filtrar por login</label>
          <${Icon} icon="lucide:search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <${Input} id="filtro" type="search" placeholder="Filtrar por login" className="pl-9" value=${filtro} onInput=${(e) => setFiltro(e.target.value)} />
        </div>
        <p class="text-sm text-muted-foreground" aria-live="polite">
          ${status === "ok" && res.total > 0 && `${res.total} ${res.total === 1 ? "cadastro" : "cadastros"}`}
        </p>
      </div>

      ${status === "carregando" && html`<${Carregando} />`}
      ${status === "erro" && html`<${ErroCarregar} mensagem=${`Não foi possível carregar os ${tipo}.`} onRetry=${recarregar} />`}
      ${status === "ok" && res.total === 0 && !estado.termo && html`<${Vazio} icone=${t.icone} titulo=${`Nenhum ${t.um} cadastrado.`}>${novoBtn}<//>`}
      ${status === "ok" &&
      res.total === 0 &&
      estado.termo &&
      html`
        <${Vazio} icone="lucide:search-x" titulo=${`Nenhum ${t.um} encontrado com o login “${estado.termo}”`}>
          <${Button} variant="outline" onClick=${() => setFiltro("")}>
            Limpar filtro
          <//>
        <//>
      `}

      ${status === "ok" &&
      res.total > 0 &&
      html`
        <ul class="divide-y overflow-hidden rounded-xl border">
          ${res.itens.map(
            (u) => html`
              <li key=${u.id} class="flex items-center gap-3 px-4 py-3">
                <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-medium" aria-hidden="true">
                  ${u.nome.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                </span>
                <div class="min-w-0 flex-1">
                  <p class="truncate font-medium">${u.nome}</p>
                  <p class="truncate text-sm text-muted-foreground">${u.login}</p>
                </div>
                <div class="flex shrink-0 gap-1">
                  <${Button} variant="outline" size="sm" onClick=${() => setEditando(u)} aria-label=${`Editar ${u.nome}`}>
                    <${Icon} icon="lucide:pencil" />
                    <span class="hidden sm:inline">Editar</span>
                  <//>
                  <${Button} variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick=${() => setAlvo(u)} aria-label=${`Excluir ${u.nome}`}>
                    <${Icon} icon="lucide:trash-2" />
                    <span class="hidden sm:inline">Excluir</span>
                  <//>
                </div>
              </li>
            `,
          )}
        </ul>
        <${Paginacao} pagina=${res.pagina} totalPaginas=${res.totalPaginas} onChange=${setPagina} />
      `}

      <${UsuarioDialog}
        tipo=${tipo}
        usuario=${editando}
        onClose=${() => setEditando(null)}
        onSaved=${() => { setEditando(null); recarregar(); }}
      />
      <${Confirmar}
        id="confirmar-exclusao-usuario"
        open=${!!alvo}
        titulo=${`Excluir ${t.um}?`}
        descricao=${alvo &&
        html`
          <strong class="text-foreground">${alvo.nome}</strong> perderá o acesso à plataforma. Esta ação não pode ser desfeita.
          ${tipo === "professores" && html`<span class="mt-2 block">Os posts publicados por este professor continuarão disponíveis.</span>`}
        `}
        confirmar="Excluir"
        destrutivo
        ocupado=${excluindo}
        onConfirm=${confirmarExclusao}
        onCancel=${() => !excluindo && setAlvo(null)}
      />
    </main>
  `;
}

function UsuarioDialog({ tipo, usuario, onClose, onSaved }) {
  const t = TXT[tipo];
  const aberto = !!usuario;
  const edicao = !!usuario?.id;
  const { token, expirou } = useSession();
  const [form, setForm] = useState({ nome: "", login: "", senha: "" });
  const [erros, setErros] = useState({});
  const [verSenha, setVerSenha] = useState(false);
  const [envio, setEnvio] = useState({ status: "parado" });
  useNativeDialog("dlg-usuario", aberto, onClose);

  useEffect(() => {
    if (!aberto) return;
    // Edição usa os dados da própria lista: não há rota de consulta por id.
    setForm({ nome: usuario.nome || "", login: usuario.login || "", senha: "" });
    setErros({});
    setVerSenha(false);
    setEnvio({ status: "parado" });
  }, [usuario]);

  const set = (campo) => (e) => {
    setForm({ ...form, [campo]: e.target.value });
    if (erros[campo]) setErros({ ...erros, [campo]: undefined });
  };

  const enviar = async (e) => {
    e.preventDefault();
    const novos = validarUsuario(form, { senhaOpcional: edicao });
    setErros(novos);
    const primeiro = ["nome", "login", "senha"].find((k) => novos[k]);
    if (primeiro) return document.getElementById(`u-${primeiro}`)?.focus();
    setEnvio({ status: "enviando" });
    try {
      const dados = { nome: form.nome, login: form.login, ...(form.senha ? { senha: form.senha } : {}) };
      if (edicao) await atualizarUsuario(token(), tipo, usuario.id, dados);
      else await criarUsuario(token(), tipo, dados);
      toast.success(edicao ? "Alterações salvas." : `${t.um[0].toUpperCase() + t.um.slice(1)} cadastrado.`);
      onSaved();
    } catch (err) {
      if (err.status === 401) return expirou();
      setEnvio({ status: "parado" });
      if (err.status === 409) {
        setErros({ login: "Este login já está em uso." });
        document.getElementById("u-login")?.focus();
      } else if (err.status === 400) setErros(err.detalhes || {});
      else if (err.status === 404) setEnvio({ status: "erro", msg: "Este cadastro não existe mais." });
      else setEnvio({ status: "erro", msg: "Não foi possível salvar. Tente novamente." });
    }
  };

  const aria = (campo) => ({ "aria-invalid": !!erros[campo], "aria-describedby": erros[campo] ? `u-${campo}-erro` : campo === "senha" ? "u-senha-desc" : undefined });

  return html`
    <${Dialog} id="dlg-usuario" aria-labelledby="dlg-usuario-t">
      <${DialogContent} className="m-4 max-w-lg">
        <form class="grid gap-5" onSubmit=${enviar} noValidate>
          <${DialogHeader}>
            <${DialogTitle} id="dlg-usuario-t">
              ${edicao ? `Editar ${t.um}` : t.novo}
            <//>
            <${DialogDescription}>
              ${edicao ? "Altere os dados e salve. A senha atual nunca é exibida." : `Preencha os dados de acesso do ${t.um}.`}
            <//>
          <//>
          <${Field}>
            <${FieldLabel} for="u-nome">
              Nome
            <//>
            <${Input} id="u-nome" maxlength="150" value=${form.nome} onInput=${set("nome")} ...${aria("nome")} autofocus />
            ${erros.nome && html`<${FieldError} id="u-nome-erro">${erros.nome}<//>`}
          <//>
          <${Field}>
            <${FieldLabel} for="u-login">
              Login
            <//>
            <${Input} id="u-login" maxlength="50" autocomplete="off" value=${form.login} onInput=${set("login")} ...${aria("login")} />
            ${erros.login && html`<${FieldError} id="u-login-erro">${erros.login}<//>`}
          <//>
          <${Field}>
            <${FieldLabel} for="u-senha">
              ${edicao ? "Nova senha (opcional)" : "Senha"}
            <//>
            <div class="relative">
              <${Input} id="u-senha" type=${verSenha ? "text" : "password"} autocomplete="new-password" className="pr-10" value=${form.senha} onInput=${set("senha")} ...${aria("senha")} />
              <${Button} type="button" variant="ghost" size="icon-sm" className="absolute right-0.5 top-1/2 -translate-y-1/2" aria-label=${verSenha ? "Ocultar senha" : "Mostrar senha"} aria-pressed=${verSenha} onClick=${() => setVerSenha(!verSenha)}>
                <${Icon} icon=${verSenha ? "lucide:eye-off" : "lucide:eye"} />
              <//>
            </div>
            ${erros.senha
              ? html`<${FieldError} id="u-senha-erro">${erros.senha}<//>`
              : html`
                  <${FieldDescription} id="u-senha-desc">
                    De 8 a 72 caracteres, com ao menos uma letra e um número.
                    ${edicao && " Ao trocar a senha, o usuário precisará entrar novamente."}
                  <//>
                `}
          <//>
          <p aria-live="assertive" class="min-h-0 text-sm font-medium text-destructive empty:hidden">${envio.status === "erro" && envio.msg}</p>
          <${DialogFooter}>
            <${Button} type="button" variant="outline" onClick=${onClose}>
              Cancelar
            <//>
            <${Button} type="submit" disabled=${envio.status === "enviando"}>
              ${envio.status === "enviando" && html`<${Spinner} />`}
              ${edicao ? "Salvar alterações" : "Cadastrar"}
            <//>
          <//>
        </form>
      <//>
    <//>
  `;
}
