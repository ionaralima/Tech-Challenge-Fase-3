// US010 Administrar postagens · US013 Excluir postagem
import { html } from "htm/preact";
import { useEffect, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { Button } from "htm-ui/button.js";
import { Icon } from "htm-ui/icon.js";
import { toast } from "htm-ui/sonner.js";
import { excluirPost, listarPosts } from "../lib/api.js";
import { useSession } from "../lib/session.js";
import { Carregando, Confirmar, ErroCarregar, Paginacao, Vazio, data } from "../lib/ui.js";

const LIMITE = 8;

export function AdminPostsPage() {
  const { route } = useLocation();
  const { token, expirou } = useSession();
  const [pagina, setPagina] = useState(1);
  const [estado, setEstado] = useState({ status: "carregando" });
  const [tentativa, setTentativa] = useState(0);
  const [alvo, setAlvo] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    setEstado((e) => ({ ...e, status: "carregando" }));
    listarPosts({ pagina, limite: LIMITE })
      .then((res) => {
        if (res.total > 0 && pagina > res.totalPaginas) return setPagina(res.totalPaginas); // US010 C04
        setEstado({ status: "ok", res });
      })
      .catch(() => setEstado({ status: "erro" }));
  }, [pagina, tentativa]);

  const confirmarExclusao = async () => {
    setExcluindo(true);
    try {
      await excluirPost(token(), alvo.id);
      toast.success("Post excluído.");
      setAlvo(null);
      setTentativa((t) => t + 1);
    } catch (err) {
      if (err.status === 401) return expirou();
      if (err.status === 404) {
        toast.warning("Este post já havia sido excluído.");
        setAlvo(null);
        setTentativa((t) => t + 1);
      } else toast.error("Não foi possível excluir o post. Tente novamente.");
    } finally {
      setExcluindo(false);
    }
  };

  const novo = html`
    <${Button} onClick=${() => route("/admin/novo")}>
      <${Icon} icon="lucide:plus" />
      Novo post
    <//>
  `;
  const { status, res } = estado;

  return html`
    <main class="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-1">
          <h1 class="text-3xl font-semibold tracking-tight">Administração de posts</h1>
          <p class="text-muted-foreground">
            ${status === "ok" && res.total > 0 ? `${res.total} ${res.total === 1 ? "postagem publicada" : "postagens publicadas"} por todos os professores.` : "Todas as postagens publicadas pelos professores."}
          </p>
        </div>
        ${novo}
      </div>

      ${status === "carregando" && html`<${Carregando} texto="Carregando posts…" />`}
      ${status === "erro" && html`<${ErroCarregar} mensagem="Não foi possível carregar os posts." onRetry=${() => setTentativa((t) => t + 1)} />`}
      ${status === "ok" && res.total === 0 && html`<${Vazio} icone="lucide:file-plus" titulo="Nenhuma postagem criada.">${novo}<//>`}

      ${status === "ok" &&
      res.total > 0 &&
      html`
        <div class="overflow-hidden rounded-xl border">
          <table class="w-full text-sm">
            <thead class="hidden bg-muted/50 text-left text-muted-foreground md:table-header-group">
              <tr>
                <th scope="col" class="px-4 py-3 font-medium">Título</th>
                <th scope="col" class="px-4 py-3 font-medium">Autor</th>
                <th scope="col" class="px-4 py-3 font-medium">Publicado em</th>
                <th scope="col" class="px-4 py-3 text-right font-medium"><span class="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody class="divide-y">
              ${res.itens.map(
                (p) => html`
                  <tr key=${p.id} class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 px-4 py-3 md:table-row md:p-0">
                    <td class="font-medium md:px-4 md:py-3">
                      <a href=${`/post/${p.id}`} class="hover:underline underline-offset-4">${p.titulo}</a>
                    </td>
                    <td class="col-start-1 text-muted-foreground md:px-4 md:py-3">
                      <span class="md:hidden">${p.autor} · ${data(p.criadoEm)}</span>
                      <span class="hidden md:inline">${p.autor}</span>
                    </td>
                    <td class="hidden whitespace-nowrap text-muted-foreground md:table-cell md:px-4 md:py-3">${data(p.criadoEm)}</td>
                    <td class="col-start-2 row-span-2 row-start-1 self-center md:px-4 md:py-3">
                      <div class="flex justify-end gap-1">
                        <${Button} variant="outline" size="sm" onClick=${() => route(`/admin/editar/${p.id}`)} aria-label=${`Editar “${p.titulo}”`}>
                          <${Icon} icon="lucide:pencil" />
                          <span class="hidden sm:inline">Editar</span>
                        <//>
                        <${Button} variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick=${() => setAlvo(p)} aria-label=${`Excluir “${p.titulo}”`}>
                          <${Icon} icon="lucide:trash-2" />
                          <span class="hidden sm:inline">Excluir</span>
                        <//>
                      </div>
                    </td>
                  </tr>
                `,
              )}
            </tbody>
          </table>
        </div>
        <${Paginacao} pagina=${res.pagina} totalPaginas=${res.totalPaginas} onChange=${setPagina} />
      `}

      <${Confirmar}
        id="confirmar-exclusao"
        open=${!!alvo}
        titulo="Excluir post?"
        descricao=${alvo && html`O post <strong class="text-foreground">“${alvo.titulo}”</strong> e os comentários dele serão excluídos. Esta ação não pode ser desfeita.`}
        confirmar="Excluir"
        destrutivo
        ocupado=${excluindo}
        onConfirm=${confirmarExclusao}
        onCancel=${() => !excluindo && setAlvo(null)}
      />
    </main>
  `;
}
