import { html, render } from "htm/preact";
import { createPortal } from "preact/compat";
import { useEffect, useState } from "preact/hooks";
import { LocationProvider, Route, Router, useLocation } from "preact-iso";
import { Button } from "htm-ui/button.js";
import { Icon } from "htm-ui/icon.js";
import { Toaster } from "htm-ui/sonner.js";
import { onSimChange, restaurarDados, setSim, sim } from "./lib/api.js";
import { HOME_DO_PERFIL, SessionProvider, useSession } from "./lib/session.js";
import { Confirmar } from "./lib/ui.js";
import { HomePage } from "./routes/home.js";
import { PostPage } from "./routes/post.js";
import { LoginPage } from "./routes/login.js";
import { AdminPostsPage } from "./routes/admin-posts.js";
import { PostFormPage } from "./routes/post-form.js";
import { UsersPage } from "./routes/users.js";

// Cenas do produto — uma por arquivo em routes/. `path` é o padrão da rota;
// `href` é um endereço concreto usado pelo seletor de cenas e por ?route=<id>.
const SCENES = [
  { id: "home", path: "/", href: "/", label: "US001/002 · Lista e busca", Component: HomePage },
  { id: "post", path: "/post/:id", href: "/post/post-019", label: "US003/004 · Leitura e comentários", Component: PostPage },
  { id: "login", path: "/login", href: "/login", label: "US005/027/032 · Login (aluno, professor, admin)", Component: LoginPage },
  { id: "admin", path: "/admin", href: "/admin", label: "US010/013 · Administração de posts", Component: AdminPostsPage, perfis: ["PROFESSOR"] },
  { id: "novo", path: "/admin/novo", href: "/admin/novo", label: "US011 · Novo post", Component: PostFormPage, perfis: ["PROFESSOR"] },
  { id: "editar", path: "/admin/editar/:id", href: "/admin/editar/post-019", label: "US012 · Editar post", Component: PostFormPage, perfis: ["PROFESSOR"] },
  { id: "professores", path: "/professores", href: "/professores", label: "US028–031 · Professores", Component: (p) => html`<${UsersPage} tipo="professores" ...${p} />`, perfis: ["ADMINISTRADOR"] },
  { id: "alunos", path: "/alunos", href: "/alunos", label: "US028–031 · Alunos", Component: (p) => html`<${UsersPage} tipo="alunos" ...${p} />`, perfis: ["ADMINISTRADOR", "PROFESSOR"] },
];

const headerEl = document.querySelector("z-proto-header");

function matchScene(path) {
  const clean = path.replace(/\/$/, "") || "/";
  return SCENES.find((s) => new RegExp("^" + s.path.replace(/:[^/]+/g, "[^/]+") + "$").test(clean)) || SCENES[0];
}

// ?route=<scene-id> (captura Figma) — preserva #figmacapture.
function CaptureRouteBridge() {
  const { route } = useLocation();
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("route");
    const scene = id && SCENES.find((s) => s.id === id);
    if (scene) route(scene.href + (location.hash.startsWith("#figmacapture") ? location.hash : ""), true);
  }, []);
  return null;
}

// ---------- Barra do protótipo (fora da superfície do produto) ----------
function ProtoBar() {
  const { path, route } = useLocation();
  const current = matchScene(path);
  const [s, setS] = useState({ ...sim });
  useEffect(() => onSimChange(setS), []);
  const idx = SCENES.indexOf(current);
  const go = (d) => route(SCENES[(idx + d + SCENES.length) % SCENES.length].href);
  return html`
    <div class="flex flex-wrap items-center gap-1 text-xs">
      <button type="button" onClick=${() => go(-1)} class="px-1.5 py-0.5 rounded text-muted-foreground hover:text-foreground" title="Cena anterior">←</button>
      <select class="zp-select" value=${current.id} onChange=${(e) => route(SCENES.find((x) => x.id === e.target.value).href)} aria-label="Cena">
        ${SCENES.map((x) => html`<option value=${x.id}>${x.label}</option>`)}
      </select>
      <button type="button" onClick=${() => go(1)} class="px-1.5 py-0.5 rounded text-muted-foreground hover:text-foreground" title="Próxima cena">→</button>
      <span class="mx-1 h-4 w-px bg-border"></span>
      <select class="zp-select" value=${s.modo} onChange=${(e) => setSim({ modo: e.target.value })} aria-label="Simular API" title="Simular resposta da API">
        <option value="normal">API: normal</option>
        <option value="lento">API: lenta</option>
        <option value="vazio">API: sem posts</option>
        <option value="offline">API: indisponível</option>
      </select>
      <button
        type="button"
        class=${`px-2 py-0.5 rounded border ${s.expirarSessao ? "bg-destructive text-white" : "text-muted-foreground hover:text-foreground"}`}
        onClick=${() => setSim({ expirarSessao: !s.expirarSessao })}
        title="A próxima ação protegida recebe 401 (sessão expirada)"
      >Expirar sessão</button>
      <button
        type="button"
        class="px-2 py-0.5 rounded border text-muted-foreground hover:text-foreground"
        onClick=${() => { restaurarDados(); location.reload(); }}
        title="Volta posts e usuários ao estado inicial"
      >Restaurar dados</button>
    </div>
  `;
}

// ---------- Shell do produto ----------
function Header({ navegar }) {
  const { sessao } = useSession();
  const { path } = useLocation();

  const perfil = sessao?.perfil;
  const links = [
    { href: "/", label: "Posts", icon: "lucide:newspaper" },
    ...(perfil === "PROFESSOR"
      ? [
          { href: "/admin", label: "Administração", icon: "lucide:layout-list" },
          { href: "/admin/novo", label: "Novo post", icon: "lucide:square-pen" },
          { href: "/alunos", label: "Alunos", icon: "lucide:graduation-cap" },
        ]
      : []),
    ...(perfil === "ADMINISTRADOR"
      ? [
          { href: "/professores", label: "Professores", icon: "lucide:users" },
          { href: "/alunos", label: "Alunos", icon: "lucide:graduation-cap" },
        ]
      : []),
  ];
  const ativo = (href) => (href === "/" ? path === "/" || path.startsWith("/post/") : path === href);
  const link = (l) => html`
    <a
      href=${l.href}
      aria-current=${ativo(l.href) ? "page" : undefined}
      class=${`flex h-12 flex-auto flex-col items-center justify-center gap-1 rounded-md px-1 text-[11px] font-medium whitespace-nowrap transition-colors @[52rem]:h-9 @[52rem]:flex-none @[52rem]:flex-row @[52rem]:gap-2 @[52rem]:px-3 @[52rem]:text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${ativo(l.href) ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
    >
      <${Icon} icon=${l.icon} />
      ${l.label}
    </a>
  `;

  return html`
    <header class="@container border-b bg-background">
      <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 @[52rem]:h-14 @[52rem]:flex-nowrap">
        <a href="/" class="my-3 flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md font-semibold focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          <span class="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <${Icon} icon="lucide:pin" size=${18} />
          </span>
          <span>Mural da Turma</span>
        </a>
        <nav aria-label="Principal" class="order-last flex w-full items-center gap-1 pb-2 @[52rem]:order-none @[52rem]:ml-1 @[52rem]:w-auto @[52rem]:pb-0">
          ${links.map(link)}
        </nav>
        <div class="ml-auto flex min-w-0 items-center gap-2">
          ${sessao
            ? html`
                <span class="hidden truncate text-sm text-muted-foreground @md:inline" title=${{ ADMINISTRADOR: "Administrador", PROFESSOR: "Professor", ALUNO: "Aluno" }[sessao.perfil]}>
                  ${sessao.usuario.nome}
                </span>
                <${Button} variant="outline" size="sm" onClick=${() => navegar("sair")}>
                  <${Icon} icon="lucide:log-out" />
                  Sair
                <//>
              `
            : path !== "/login" &&
              html`
                <${Button} size="sm" onClick=${() => navegar(path === "/" ? "/login" : `/login?next=${encodeURIComponent(path)}`)}>
                  <${Icon} icon="lucide:log-in" />
                  Entrar
                <//>
              `}
        </div>
      </div>
    </header>
  `;
}

function SemAcesso() {
  const { sessao } = useSession();
  return html`
    <div class="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
      <span class="flex size-12 items-center justify-center rounded-full bg-muted"><${Icon} icon="lucide:shield-x" size=${22} /></span>
      <h1 class="text-xl font-semibold">Seu perfil não tem acesso a esta página.</h1>
      <a href=${HOME_DO_PERFIL[sessao.perfil]} class="text-sm font-medium text-primary underline-offset-4 hover:underline">Ir para a minha página inicial</a>
    </div>
  `;
}

// Guarda de rota (US006): sem sessão, vai ao login sem exibir o conteúdo; perfil errado, aviso.
function Guarda({ scene, params }) {
  const { sessao } = useSession();
  const { route, path } = useLocation();
  const precisa = scene.perfis && !sessao;
  useEffect(() => {
    if (precisa) route(`/login?next=${encodeURIComponent(path)}`, true);
  }, [precisa, path]);
  if (precisa) return null;
  if (scene.perfis && !scene.perfis.includes(sessao.perfil)) return html`<${SemAcesso} />`;
  const C = scene.Component;
  return html`<${C} ...${params} />`;
}

function Redirect({ to }) {
  const { route } = useLocation();
  useEffect(() => route(to, true), []);
  return null;
}

function Shell() {
  const { route } = useLocation();
  const session = useSession();
  const [pendente, setPendente] = useState(null);
  // Ao trocar a simulação da API, a cena aberta consulta de novo (sem perder texto em edição).
  const [versao, setVersao] = useState(0);
  useEffect(() => onSimChange(() => !session.dirty.current && setVersao((v) => v + 1)), []);

  const executar = (destino) => {
    session.dirty.current = false;
    if (destino === "sair") {
      session.limpar();
      route("/", true);
    } else route(destino);
  };
  const navegar = (destino) => (session.dirty.current ? setPendente(destino) : executar(destino));

  useEffect(() => {
    const h = (e) => { if (session.dirty.current) e.preventDefault(); };
    addEventListener("beforeunload", h);
    // Com alterações pendentes, qualquer link interno passa pela confirmação
    // (em captura, antes de o preact-iso trocar a rota).
    const clique = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!session.dirty.current || !a || a.origin !== location.origin || e.button || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      setPendente(a.pathname + a.search);
    };
    addEventListener("click", clique, true);
    return () => {
      removeEventListener("beforeunload", h);
      removeEventListener("click", clique, true);
    };
  }, []);

  // Ao trocar de página: volta ao topo e restaura o título.
  const { path } = useLocation();
  useEffect(() => {
    document.getElementById("scroll")?.scrollTo({ top: 0 });
    document.title = "Mural da Turma — protótipo";
  }, [path]);

  return html`
    <div class="flex h-full w-full flex-col">
      <${Header} navegar=${navegar} />
      <div id="scroll" key=${versao} class="flex-1 overflow-y-auto">
        <${Router}>
          ${SCENES.map((scene) => html`<${Route} key=${scene.id} path=${scene.path} component=${(params) => html`<${Guarda} scene=${scene} params=${params} />`} />`)}
          <${Route} default component=${() => html`<${Redirect} to="/" />`} />
        <//>
      </div>
      <${Confirmar}
        id="confirmar-saida"
        open=${!!pendente}
        titulo="Descartar alterações?"
        descricao="Você tem alterações não salvas neste post. Se continuar, elas serão perdidas."
        confirmar="Descartar e continuar"
        destrutivo
        onConfirm=${() => { const d = pendente; setPendente(null); executar(d); }}
        onCancel=${() => setPendente(null)}
      />
      <${Toaster} position="bottom-right" />
    </div>
  `;
}

function App() {
  return html`
    <${LocationProvider}>
      <${CaptureRouteBridge} />
      ${headerEl && createPortal(html`<${ProtoBar} />`, headerEl)}
      <${SessionProvider}>
        <${Shell} />
      <//>
    <//>
  `;
}

render(html`<${App} />`, document.getElementById("app"));

// Recalcula o viewport do z-proto depois do primeiro render.
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    const presetSelect = document.querySelector("z-proto [data-ref='preset']");
    if (presetSelect && presetSelect.value === "desktop") presetSelect.dispatchEvent(new Event("change", { bubbles: true }));
  });
});
