// Sessão compartilhada por Context API (RNF005). Guardada no localStorage para
// sobreviver ao recarregar e ser compartilhada entre abas (US006, US007).
import { html } from "htm/preact";
import { createContext } from "preact";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { setSim } from "./api.js";

const KEY = "blog-proto:sessao";
const PERFIL_KEY = "blog-proto:ultimo-perfil";
const SessionContext = createContext(null);

function ler() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && new Date(s.expiraEm) > new Date()) return s;
  } catch {}
  return null;
}

export const HOME_DO_PERFIL = { PROFESSOR: "/admin", ADMINISTRADOR: "/professores", ALUNO: "/" };

export function SessionProvider({ children }) {
  const [sessao, setSessao] = useState(ler);
  const dirty = useRef(false); // há formulário com alterações não salvas?
  const { route } = useLocation();

  useEffect(() => {
    const onStorage = (e) => e.key === KEY && setSessao(ler());
    addEventListener("storage", onStorage);
    return () => removeEventListener("storage", onStorage);
  }, []);

  const entrar = useCallback((auth) => {
    localStorage.setItem(KEY, JSON.stringify(auth));
    localStorage.setItem(PERFIL_KEY, auth.perfil);
    setSim({ expirarSessao: false });
    setSessao(auth);
  }, []);

  const limpar = useCallback(() => {
    localStorage.removeItem(KEY);
    setSessao(null);
  }, []);

  // Chamado quando a API responde 401: encerra a sessão local e pede novo login.
  const expirou = useCallback(() => {
    limpar();
    const aqui = location.pathname + location.search;
    route(`/login?motivo=expirou&next=${encodeURIComponent(aqui)}`, true);
  }, [limpar, route]);

  // Lê sempre do localStorage: se outra aba saiu, a próxima ação protegida cai no login.
  const token = useCallback(() => ler()?.token ?? null, []);

  const value = useMemo(
    () => ({ sessao, entrar, limpar, expirou, token, dirty, ultimoPerfil: () => localStorage.getItem(PERFIL_KEY) || "PROFESSOR" }),
    [sessao, entrar, limpar, expirou, token],
  );

  return html`<${SessionContext.Provider} value=${value}>${children}<//>`;
}

export const useSession = () => useContext(SessionContext);
