// Peças de produto compostas com primitivos HTM UI (sem catálogo copiado).
import { html } from "htm/preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { Alert, AlertDescription, AlertTitle } from "htm-ui/alert.js";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "htm-ui/alert-dialog.js";
import { Button } from "htm-ui/button.js";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "htm-ui/empty.js";
import { Icon } from "htm-ui/icon.js";
import { Spinner } from "htm-ui/spinner.js";

const fmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" });
const fmtHora = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const data = (iso) => fmt.format(new Date(iso));
export const dataHora = (iso) => fmtHora.format(new Date(iso)).replace(",", " às");

export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

// Controla um <dialog> nativo pelo estado `open`, mantendo o estado em sincronia com Esc/backdrop.
export function useNativeDialog(id, open, onClose) {
  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    const handle = () => onClose?.();
    el.addEventListener("close", handle);
    return () => el.removeEventListener("close", handle);
  }, [id, open]);
}

export function ErroCarregar({ mensagem, onRetry }) {
  return html`
    <${Alert} variant="destructive" className="items-center">
      <${Icon} icon="lucide:wifi-off" />
      <${AlertTitle}>
        ${mensagem}
      <//>
      <${AlertDescription}>
        <${Button} variant="outline" size="sm" className="mt-2" onClick=${onRetry}>
          <${Icon} icon="lucide:rotate-cw" />
          Tentar novamente
        <//>
      <//>
    <//>
  `;
}

export function Vazio({ icone = "lucide:file-text", titulo, descricao, children }) {
  return html`
    <${Empty} className="flex-none">
      <${EmptyHeader}>
        <${EmptyMedia} variant="icon">
          <${Icon} icon=${icone} size=${20} />
        <//>
        <${EmptyTitle}>
          ${titulo}
        <//>
        ${descricao && html`<${EmptyDescription}>${descricao}<//>`}
      <//>
      ${children && html`<${EmptyContent}>${children}<//>`}
    <//>
  `;
}

export function Carregando({ texto = "Carregando…" }) {
  return html`
    <div class="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground" role="status">
      <${Spinner} />
      ${texto}
    </div>
  `;
}

export function Paginacao({ pagina, totalPaginas, onChange }) {
  if (totalPaginas <= 1) return null;
  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);
  return html`
    <nav aria-label="Paginação" class="flex flex-wrap items-center justify-center gap-1">
      <${Button} variant="ghost" size="sm" disabled=${pagina <= 1} onClick=${() => onChange(pagina - 1)} aria-label="Página anterior">
        <${Icon} icon="lucide:chevron-left" />
        <span class="hidden sm:inline">Anterior</span>
      <//>
      ${paginas.map(
        (p) => html`
          <${Button}
            key=${p}
            variant=${p === pagina ? "outline" : "ghost"}
            size="icon-sm"
            aria-current=${p === pagina ? "page" : undefined}
            aria-label=${`Página ${p}`}
            onClick=${() => onChange(p)}
          >
            ${p}
          <//>
        `,
      )}
      <${Button} variant="ghost" size="sm" disabled=${pagina >= totalPaginas} onClick=${() => onChange(pagina + 1)} aria-label="Próxima página">
        <span class="hidden sm:inline">Próxima</span>
        <${Icon} icon="lucide:chevron-right" />
      <//>
    </nav>
  `;
}

// Confirmação reutilizável (exclusão, descarte de alterações).
export function Confirmar({ id, open, titulo, descricao, confirmar = "Confirmar", destrutivo = false, ocupado = false, onConfirm, onCancel }) {
  useNativeDialog(id, open, onCancel);
  return html`
    <${AlertDialog} id=${id} aria-labelledby=${`${id}-t`} aria-describedby=${`${id}-d`}>
      <${AlertDialogContent} className="m-4">
        <${AlertDialogHeader}>
          <${AlertDialogTitle} id=${`${id}-t`}>
            ${titulo}
          <//>
          <${AlertDialogDescription} id=${`${id}-d`}>
            ${descricao}
          <//>
        <//>
        <${AlertDialogFooter}>
          <${Button} variant="outline" onClick=${onCancel} disabled=${ocupado} autofocus>
            Cancelar
          <//>
          <${Button} variant=${destrutivo ? "destructive" : "default"} onClick=${onConfirm} disabled=${ocupado}>
            ${ocupado && html`<${Spinner} />`}
            ${confirmar}
          <//>
        <//>
      <//>
    <//>
  `;
}
