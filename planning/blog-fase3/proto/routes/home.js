// US001 Listar posts · US002 Buscar posts por palavra-chave
import { html } from "htm/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { Button } from "htm-ui/button.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "htm-ui/card.js";
import { Icon } from "htm-ui/icon.js";
import { Input } from "htm-ui/input.js";
import { Skeleton } from "htm-ui/skeleton.js";
import { listarPosts } from "../lib/api.js";
import { ErroCarregar, Paginacao, Vazio, data, useDebounced } from "../lib/ui.js";

const LIMITE = 6;

export function HomePage() {
  const { query, route } = useLocation();
  const [busca, setBusca] = useState(query.busca || "");
  const [pagina, setPagina] = useState(Number(query.pagina) || 1);
  const termo = useDebounced(busca, 300);
  const [estado, setEstado] = useState({ status: "carregando" });
  const [tentativa, setTentativa] = useState(0);
  const ultimaReq = useRef(0);
  const primeiro = useRef(true);

  // Nova busca sempre volta à página 1.
  useEffect(() => {
    if (primeiro.current) { primeiro.current = false; return; }
    setPagina(1);
  }, [termo]);

  useEffect(() => {
    const req = ++ultimaReq.current;
    setEstado((e) => ({ ...e, status: "carregando" }));
    const qs = new URLSearchParams();
    if (termo.trim()) qs.set("busca", termo.trim());
    if (pagina > 1) qs.set("pagina", pagina);
    const url = "/" + (qs.toString() ? `?${qs}` : "");
    history.replaceState(history.state, "", url);
    sessionStorage.setItem("blog-proto:lista", url);
    listarPosts({ pagina, limite: LIMITE, busca: termo })
      .then((res) => {
        if (req !== ultimaReq.current) return; // resposta atrasada é descartada
        if (res.total > 0 && pagina > res.totalPaginas) return setPagina(res.totalPaginas); // US001 C04
        setEstado({ status: "ok", res, termo: termo.trim() });
      })
      .catch((err) => {
        if (req !== ultimaReq.current) return;
        setEstado({ status: err.status === 400 ? "invalido" : "erro" });
      });
  }, [termo, pagina, tentativa]);

  const { status, res } = estado;
  const termoAplicado = estado.termo;

  return html`
    <main class="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <section class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="flex flex-col gap-1">
          <h1 class="text-3xl font-semibold tracking-tight">Posts das aulas</h1>
          <p class="text-muted-foreground">Conteúdos, atividades e avisos publicados pelos professores.</p>
        </div>
        <form role="search" class="relative w-full md:w-96" onSubmit=${(e) => e.preventDefault()}>
          <label for="busca" class="sr-only">Buscar posts</label>
          <${Icon} icon="lucide:search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <${Input}
            id="busca"
            type="search"
            maxlength="100"
            placeholder="Buscar por título, conteúdo ou autor"
            className="pl-9"
            value=${busca}
            onInput=${(e) => setBusca(e.target.value)}
          />
        </form>
      </section>

      <div aria-live="polite" class="min-h-5 text-sm text-muted-foreground">
        ${status === "ok" && termoAplicado && res.total > 0 && html`${res.total} ${res.total === 1 ? "post encontrado" : "posts encontrados"} para “${termoAplicado}”`}
        ${status === "carregando" && html`<span class="sr-only">Carregando posts…</span>`}
      </div>

      ${status === "carregando" &&
      html`
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          ${Array.from({ length: LIMITE }, () => html`<div class="flex flex-col gap-3 rounded-xl border p-6"><${Skeleton} className="h-5 w-4/5" /><${Skeleton} className="h-4 w-1/3" /><${Skeleton} className="h-16 w-full" /></div>`)}
        </div>
      `}

      ${status === "erro" && html`<${ErroCarregar} mensagem="Não foi possível carregar os posts." onRetry=${() => setTentativa((t) => t + 1)} />`}

      ${status === "invalido" && html`<p class="text-sm text-destructive">Use no máximo 100 caracteres na busca.</p>`}

      ${status === "ok" && res.total === 0 && !termoAplicado && html`<${Vazio} icone="lucide:notebook" titulo="Ainda não há posts publicados." descricao="Quando os professores publicarem, os posts aparecerão aqui." />`}

      ${status === "ok" &&
      res.total === 0 &&
      termoAplicado &&
      html`
        <${Vazio} icone="lucide:search-x" titulo=${`Nenhum post encontrado para “${termoAplicado}”`} descricao="Confira a grafia ou tente outras palavras.">
          <${Button} variant="outline" onClick=${() => { setBusca(""); document.getElementById("busca")?.focus(); }}>
            Limpar busca
          <//>
        <//>
      `}

      ${status === "ok" &&
      res.total > 0 &&
      html`
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${res.itens.map(
            (p) => html`
              <li key=${p.id}>
                <a href=${`/post/${p.id}`} class="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  <${Card} className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-accent/40">
                    <${CardHeader}>
                      <${CardTitle} className="text-lg leading-snug">
                        ${p.titulo}
                      <//>
                      <${CardDescription} className="flex items-center gap-1.5">
                        <${Icon} icon="lucide:user-round" size=${14} />
                        ${p.autor}
                        <span aria-hidden="true">·</span>
                        <time datetime=${p.criadoEm}>${data(p.criadoEm)}</time>
                      <//>
                    <//>
                    <${CardContent}>
                      <p class="text-sm leading-relaxed text-muted-foreground">${p.descricao}</p>
                    <//>
                  <//>
                </a>
              </li>
            `,
          )}
        </ul>
        <${Paginacao} pagina=${res.pagina} totalPaginas=${res.totalPaginas} onChange=${(p) => { setPagina(p); document.getElementById("scroll")?.scrollTo({ top: 0 }); }} />
      `}
    </main>
  `;
}
