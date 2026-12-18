// US003 Ler post completo · US004 Comentar em um post
import { html } from "htm/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { useRoute } from "preact-iso";
import { Badge } from "htm-ui/badge.js";
import { Button } from "htm-ui/button.js";
import { Field, FieldError, FieldLabel } from "htm-ui/field.js";
import { Icon } from "htm-ui/icon.js";
import { Separator } from "htm-ui/separator.js";
import { Skeleton } from "htm-ui/skeleton.js";
import { Spinner } from "htm-ui/spinner.js";
import { Textarea } from "htm-ui/textarea.js";
import { criarComentario, listarComentarios, obterPost } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { Carregando, ErroCarregar, dataHora } from "../lib/ui.js";

function voltarHref() {
  try { return sessionStorage.getItem("blog-proto:lista") || "/"; } catch { return "/"; }
}

export function PostPage() {
  const { params } = useRoute();
  const [estado, setEstado] = useState({ status: "carregando" });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    setEstado({ status: "carregando" });
    obterPost(params.id)
      .then((post) => {
        setEstado({ status: "ok", post });
        document.title = `${post.titulo} — Mural da Turma`;
      })
      .catch((err) => setEstado({ status: err.status === 404 ? "naoEncontrado" : "erro" }));
  }, [params.id, tentativa]);

  const voltar = html`
    <a href=${voltarHref()} class="inline-flex w-fit items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <${Icon} icon="lucide:arrow-left" />
      Voltar aos posts
    </a>
  `;

  return html`
    <main class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
      ${voltar}
      ${estado.status === "carregando" &&
      html`
        <div class="flex flex-col gap-4" aria-busy="true">
          <${Skeleton} className="h-9 w-4/5" />
          <${Skeleton} className="h-4 w-1/2" />
          <${Skeleton} className="h-40 w-full" />
        </div>
      `}
      ${estado.status === "erro" && html`<${ErroCarregar} mensagem="Não foi possível carregar o post." onRetry=${() => setTentativa((t) => t + 1)} />`}
      ${estado.status === "naoEncontrado" &&
      html`
        <div class="flex flex-col items-start gap-2 py-10">
          <h1 class="text-2xl font-semibold">Post não encontrado.</h1>
          <p class="text-muted-foreground">Ele pode ter sido excluído ou o endereço está incorreto.</p>
          <a href="/" class="text-sm font-medium text-primary underline-offset-4 hover:underline">Ir para a lista de posts</a>
        </div>
      `}
      ${estado.status === "ok" && html`<${Artigo} post=${estado.post} />`}
      ${estado.status === "ok" && html`<${Comentarios} postId=${estado.post.id} />`}
    </main>
  `;
}

function Artigo({ post }) {
  // O conteúdo é exibido como texto (nunca HTML) e preserva os parágrafos.
  const paragrafos = post.conteudo.split(/\n\s*\n/);
  return html`
    <article class="flex flex-col gap-6">
      <header class="flex flex-col gap-3">
        <h1 class="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">${post.titulo}</h1>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span class="inline-flex items-center gap-1.5"><${Icon} icon="lucide:user-round" size=${14} />${post.autor}</span>
          <span>Publicado em <time datetime=${post.criadoEm}>${dataHora(post.criadoEm)}</time></span>
          ${post.atualizadoEm && html`<span>Atualizado em <time datetime=${post.atualizadoEm}>${dataHora(post.atualizadoEm)}</time></span>`}
        </div>
      </header>
      <div class="flex flex-col gap-4 text-[17px] leading-relaxed">
        ${paragrafos.map((p) => html`<p class="whitespace-pre-line">${p}</p>`)}
      </div>
    </article>
  `;
}

const PERFIL_LABEL = { ALUNO: "Aluno", PROFESSOR: "Professor" };

function Comentarios({ postId }) {
  const { sessao, token, expirou } = useSession();
  const podeComentar = sessao && ["ALUNO", "PROFESSOR"].includes(sessao.perfil);
  const chaveRascunho = `blog-proto:comentario:${sessao?.usuario.id}:${postId}`;
  const [lista, setLista] = useState({ status: "carregando", itens: [] });
  const [tentativa, setTentativa] = useState(0);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState(null);
  const [envio, setEnvio] = useState({ status: "parado" });

  useEffect(() => {
    setLista((l) => ({ ...l, status: "carregando" }));
    listarComentarios(postId)
      .then((itens) => setLista({ status: "ok", itens }))
      .catch(() => setLista({ status: "erro", itens: [] }));
  }, [postId, tentativa]);

  // Texto guardado quando a sessão expirou durante o envio.
  useEffect(() => {
    if (!podeComentar) return;
    try {
      const r = sessionStorage.getItem(chaveRascunho);
      if (r) { setTexto(r); sessionStorage.removeItem(chaveRascunho); }
    } catch {}
  }, [podeComentar, chaveRascunho]);

  const enviar = async (e) => {
    e.preventDefault();
    const t = texto.trim();
    const msg = !t ? "Escreva o comentário." : t.length > 1000 ? "Use no máximo 1.000 caracteres." : null;
    setErro(msg);
    if (msg) return document.getElementById("c-texto")?.focus();
    setEnvio({ status: "enviando" });
    try {
      const c = await criarComentario(token(), postId, { texto });
      setLista((l) => ({ status: "ok", itens: [...l.itens, c] }));
      setTexto("");
      setEnvio({ status: "ok" });
    } catch (err) {
      if (err.status === 401) {
        try { sessionStorage.setItem(chaveRascunho, texto); } catch {}
        return expirou();
      }
      setEnvio({ status: "erro", msg: err.status === 404 ? "Este post não existe mais." : "Não foi possível publicar o comentário. Tente novamente." });
    }
  };

  const n = lista.itens.length;
  const entrarHref = `/login?next=${encodeURIComponent(`/post/${postId}`)}`;

  return html`
    <section aria-labelledby="titulo-comentarios" class="flex flex-col gap-5">
      <${Separator} />
      <h2 id="titulo-comentarios" class="text-xl font-semibold">
        Comentários ${lista.status === "ok" && n > 0 && html`<span class="text-muted-foreground font-normal">(${n})</span>`}
      </h2>

      ${lista.status === "carregando" && html`<${Carregando} texto="Carregando comentários…" />`}
      ${lista.status === "erro" && html`<${ErroCarregar} mensagem="Não foi possível carregar os comentários." onRetry=${() => setTentativa((t) => t + 1)} />`}
      ${lista.status === "ok" && n === 0 && html`<p class="text-sm text-muted-foreground">Nenhum comentário ainda.</p>`}
      ${lista.status === "ok" &&
      n > 0 &&
      html`
        <ol class="flex flex-col gap-3">
          ${lista.itens.map(
            (c) => html`
              <li key=${c.id} class="rounded-lg border bg-card p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="flex items-center gap-2">
                    <span class="font-medium">${c.nome}</span>
                    ${c.perfil && html`<${Badge} variant=${c.perfil === "PROFESSOR" ? "default" : "secondary"}>${PERFIL_LABEL[c.perfil]}<//>`}
                  </span>
                  <time class="text-xs text-muted-foreground" datetime=${c.criadoEm}>${dataHora(c.criadoEm)}</time>
                </div>
                <p class="mt-1 whitespace-pre-line text-sm leading-relaxed">${c.texto}</p>
              </li>
            `,
          )}
        </ol>
      `}

      ${!sessao &&
      html`
        <div class="flex flex-col items-start gap-3 rounded-xl border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p class="font-medium">Entre para comentar</p>
            <p class="text-sm text-muted-foreground">Alunos e professores comentam com a própria conta.</p>
          </div>
          <a href=${entrarHref} class="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <${Icon} icon="lucide:log-in" />
            Entrar
          </a>
        </div>
      `}

      ${sessao && !podeComentar && html`<p class="text-sm text-muted-foreground">Somente alunos e professores comentam nos posts.</p>`}

      ${podeComentar &&
      html`
        <form class="flex flex-col gap-4 rounded-xl border bg-muted/40 p-4 sm:p-5" onSubmit=${enviar} noValidate>
          <${Field}>
            <${FieldLabel} for="c-texto">
              Seu comentário
            <//>
            <p class="-mt-1 text-sm text-muted-foreground">
              Comentando como <span class="font-medium text-foreground">${sessao.usuario.nome}</span> · ${PERFIL_LABEL[sessao.perfil]}
            </p>
            <${Textarea}
              id="c-texto"
              rows="3"
              maxlength="1000"
              value=${texto}
              aria-invalid=${!!erro}
              aria-describedby=${erro ? "c-texto-erro" : undefined}
              onInput=${(e) => { setTexto(e.target.value); if (erro) setErro(null); }}
              className="bg-background"
            />
            <div class="flex justify-between gap-2 text-xs">
              ${erro ? html`<${FieldError} id="c-texto-erro">${erro}<//>` : html`<span></span>`}
              <span class="text-muted-foreground">${texto.length}/1.000</span>
            </div>
          <//>
          <div class="flex flex-wrap items-center gap-3">
            <${Button} type="submit" disabled=${envio.status === "enviando"}>
              ${envio.status === "enviando" ? html`<${Spinner} />` : html`<${Icon} icon="lucide:send" />`}
              Comentar
            <//>
            <p aria-live="polite" class=${`text-sm ${envio.status === "erro" ? "text-destructive" : "text-muted-foreground"}`}>
              ${envio.status === "erro" && envio.msg}
              ${envio.status === "ok" && "Comentário publicado."}
            </p>
          </div>
        </form>
      `}
    </section>
  `;
}
