// US011 Criar postagem · US012 Editar postagem
import { html } from "htm/preact";
import { useEffect, useState } from "preact/hooks";
import { useLocation, useRoute } from "preact-iso";
import { Alert, AlertDescription, AlertTitle } from "htm-ui/alert.js";
import { Button } from "htm-ui/button.js";
import { Field, FieldDescription, FieldError, FieldLabel } from "htm-ui/field.js";
import { Icon } from "htm-ui/icon.js";
import { Input } from "htm-ui/input.js";
import { toast } from "htm-ui/sonner.js";
import { Spinner } from "htm-ui/spinner.js";
import { Textarea } from "htm-ui/textarea.js";
import { atualizarPost, criarPost, obterPost, validarPost } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { Carregando, Confirmar, ErroCarregar, dataHora } from "../lib/ui.js";

const LIMITES = { titulo: 150, conteudo: 20000, autor: 150 };
const ORDEM = ["titulo", "conteudo", "autor"];

export function PostFormPage() {
  const { params } = useRoute();
  const edicao = !!params.id;
  const { route } = useLocation();
  const session = useSession();
  const { sessao, token, expirou, dirty } = session;
  const chaveRascunho = `blog-proto:rascunho:${sessao.usuario.id}:${params.id || "novo"}`;

  const [carga, setCarga] = useState({ status: edicao ? "carregando" : "ok" });
  const [tentativa, setTentativa] = useState(0);
  const [original, setOriginal] = useState({ titulo: "", conteudo: "", autor: sessao.usuario.nome });
  const [form, setForm] = useState(original);
  const [erros, setErros] = useState({});
  const [envio, setEnvio] = useState({ status: "parado" });
  const [recuperado, setRecuperado] = useState(false);
  const [sair, setSair] = useState(false);

  // Carrega o post (edição) e o rascunho salvo quando a sessão expirou (US011 C05).
  useEffect(() => {
    const aplicarRascunho = (base) => {
      try {
        const r = JSON.parse(sessionStorage.getItem(chaveRascunho));
        if (r) {
          sessionStorage.removeItem(chaveRascunho);
          setForm(r);
          setRecuperado(true);
          return;
        }
      } catch {}
      setForm(base);
    };
    if (!edicao) return aplicarRascunho(original);
    setCarga({ status: "carregando" });
    obterPost(params.id)
      .then((p) => {
        const base = { titulo: p.titulo, conteudo: p.conteudo, autor: p.autor };
        setOriginal(base);
        aplicarRascunho(base);
        setCarga({ status: "ok", post: p });
      })
      .catch((err) => setCarga({ status: err.status === 404 ? "naoEncontrado" : "erro" }));
  }, [params.id, tentativa]);

  const alterado = ORDEM.some((k) => form[k] !== original[k]);
  useEffect(() => {
    dirty.current = alterado;
    return () => (dirty.current = false);
  }, [alterado]);

  const set = (campo) => (e) => {
    setForm({ ...form, [campo]: e.target.value });
    if (erros[campo]) setErros({ ...erros, [campo]: undefined });
  };

  const enviar = async (e) => {
    e.preventDefault();
    const novos = validarPost(form);
    setErros(novos);
    const primeiro = ORDEM.find((k) => novos[k]);
    if (primeiro) return document.getElementById(`f-${primeiro}`)?.focus();
    setEnvio({ status: "enviando" });
    try {
      if (edicao) await atualizarPost(token(), params.id, form);
      else await criarPost(token(), form);
      dirty.current = false;
      toast.success(edicao ? "Alterações salvas." : "Post publicado.");
      route("/admin");
    } catch (err) {
      if (err.status === 401) {
        try { sessionStorage.setItem(chaveRascunho, JSON.stringify(form)); } catch {}
        dirty.current = false;
        return expirou();
      }
      if (err.status === 400) {
        setErros(err.detalhes || {});
        return setEnvio({ status: "parado" });
      }
      if (err.status === 404) return setEnvio({ status: "removido" });
      setEnvio({ status: "erro", msg: edicao ? "Não foi possível salvar as alterações. Tente novamente." : "Não foi possível publicar o post. Tente novamente." });
    }
  };

  const cancelar = () => (alterado ? setSair(true) : route("/admin"));

  if (carga.status === "carregando") return html`<main class="mx-auto w-full max-w-3xl px-4 py-8"><${Carregando} texto="Carregando post…" /></main>`;
  if (carga.status === "erro")
    return html`<main class="mx-auto w-full max-w-3xl px-4 py-8"><${ErroCarregar} mensagem="Não foi possível carregar o post." onRetry=${() => setTentativa((t) => t + 1)} /></main>`;
  if (carga.status === "naoEncontrado")
    return html`
      <main class="mx-auto flex w-full max-w-3xl flex-col items-start gap-2 px-4 py-12">
        <h1 class="text-2xl font-semibold">Post não encontrado.</h1>
        <a href="/admin" class="text-sm font-medium text-primary underline-offset-4 hover:underline">Voltar à administração</a>
      </main>
    `;

  const contador = (campo) => html`<span class="ml-auto shrink-0 text-xs tabular-nums text-muted-foreground">${form[campo].length.toLocaleString("pt-BR")}/${LIMITES[campo].toLocaleString("pt-BR")}</span>`;
  const erro = (campo) => erros[campo] && html`<${FieldError} id=${`f-${campo}-erro`}>${erros[campo]}<//>`;
  const aria = (campo) => ({ "aria-invalid": !!erros[campo], "aria-describedby": erros[campo] ? `f-${campo}-erro` : undefined });

  return html`
    <main class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <div class="flex flex-col gap-1">
        <a href="/admin" onClick=${(e) => { e.preventDefault(); cancelar(); }} class="mb-2 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
          <${Icon} icon="lucide:arrow-left" />
          Administração
        </a>
        <h1 class="text-3xl font-semibold tracking-tight">${edicao ? "Editar post" : "Novo post"}</h1>
        ${edicao &&
        carga.post &&
        html`
          <p class="text-sm text-muted-foreground">
            Publicado em ${dataHora(carga.post.criadoEm)}${carga.post.atualizadoEm && ` · atualizado em ${dataHora(carga.post.atualizadoEm)}`}
          </p>
        `}
      </div>

      ${recuperado &&
      html`
        <${Alert}>
          <${Icon} icon="lucide:history" />
          <${AlertTitle}>
            Recuperamos o texto que você estava escrevendo.
          <//>
          <${AlertDescription}>
            ${edicao ? "Confira e acione “Salvar alterações” para gravar." : "Confira e acione “Publicar” para enviar."}
          <//>
        <//>
      `}
      ${envio.status === "removido" &&
      html`
        <${Alert} variant="destructive">
          <${Icon} icon="lucide:file-x" />
          <${AlertTitle}>
            Este post não existe mais.
          <//>
          <${AlertDescription}>
            Outro professor o excluiu. O texto continua abaixo para você copiar.
          <//>
        <//>
      `}

      <form class="flex flex-col gap-6" onSubmit=${enviar} noValidate>
        <${Field}>
          <div class="flex items-end gap-2">
            <${FieldLabel} for="f-titulo">
              Título
            <//>
            ${contador("titulo")}
          </div>
          <${Input} id="f-titulo" value=${form.titulo} onInput=${set("titulo")} ...${aria("titulo")} placeholder="Ex.: Revisão para a prova de frações" />
          ${erro("titulo")}
        <//>
        <${Field}>
          <div class="flex items-end gap-2">
            <${FieldLabel} for="f-conteudo">
              Conteúdo
            <//>
            ${contador("conteudo")}
          </div>
          <${Textarea} id="f-conteudo" rows="12" className="min-h-64 leading-relaxed" value=${form.conteudo} onInput=${set("conteudo")} ...${aria("conteudo")} placeholder="Escreva o conteúdo da aula. Deixe uma linha em branco entre os parágrafos." />
          ${erro("conteudo")}
        <//>
        <${Field}>
          <div class="flex items-end gap-2">
            <${FieldLabel} for="f-autor">
              Autor
            <//>
            ${contador("autor")}
          </div>
          <${Input} id="f-autor" value=${form.autor} onInput=${set("autor")} ...${aria("autor")} />
          ${erros.autor ? erro("autor") : html`<${FieldDescription}>Nome exibido no post.<//>`}
        <//>

        <p aria-live="assertive" class="min-h-5 text-sm font-medium text-destructive">${envio.status === "erro" && envio.msg}</p>

        <div class="flex flex-col-reverse gap-2 border-t pt-6 sm:flex-row sm:justify-end">
          <${Button} type="button" variant="outline" onClick=${cancelar}>
            Cancelar
          <//>
          <${Button} type="submit" disabled=${envio.status === "enviando" || envio.status === "removido"}>
            ${envio.status === "enviando" ? html`<${Spinner} />` : html`<${Icon} icon=${edicao ? "lucide:save" : "lucide:send"} />`}
            ${edicao ? "Salvar alterações" : "Publicar"}
          <//>
        </div>
      </form>

      <${Confirmar}
        id="confirmar-cancelar"
        open=${sair}
        titulo="Descartar alterações?"
        descricao=${edicao ? "As alterações não salvas serão perdidas e o post continuará como estava." : "O texto deste novo post será perdido."}
        confirmar="Descartar"
        destrutivo
        onConfirm=${() => { dirty.current = false; setSair(false); route("/admin"); }}
        onCancel=${() => setSair(false)}
      />
    </main>
  `;
}
