// US005 Entrar como professor · US027 Entrar como administrador · US006 C03 sessão expirada
import { html } from "htm/preact";
import { useEffect, useState } from "preact/hooks";
import { useLocation } from "preact-iso";
import { Alert, AlertTitle } from "htm-ui/alert.js";
import { Button } from "htm-ui/button.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "htm-ui/card.js";
import { Field, FieldError, FieldLabel } from "htm-ui/field.js";
import { Icon } from "htm-ui/icon.js";
import { Input } from "htm-ui/input.js";
import { Spinner } from "htm-ui/spinner.js";
import { DEMO, autenticar } from "../lib/api.js";
import { HOME_DO_PERFIL, useSession } from "../lib/session.js";

const PERFIS = [
  { valor: "ALUNO", label: "Aluno", icon: "lucide:graduation-cap" },
  { valor: "PROFESSOR", label: "Professor", icon: "lucide:presentation" },
  { valor: "ADMINISTRADOR", label: "Administrador", icon: "lucide:shield-check" },
];

export function LoginPage() {
  const { query, route } = useLocation();
  const { sessao, entrar, ultimoPerfil } = useSession();
  // Vindo de "Entre para comentar", o perfil Aluno já vem selecionado.
  const perfilInicial = query.motivo === "expirou" ? ultimoPerfil() : query.next?.startsWith("/post/") ? "ALUNO" : "PROFESSOR";
  const demo = (p) => ({ ADMINISTRADOR: DEMO.administrador, ALUNO: DEMO.aluno }[p] || DEMO.professor);
  const [perfil, setPerfil] = useState(perfilInicial);
  const [login, setLogin] = useState(demo(perfilInicial).login);
  const [senha, setSenha] = useState(demo(perfilInicial).senha);
  const [verSenha, setVerSenha] = useState(false);
  const [erros, setErros] = useState({});
  const [falha, setFalha] = useState(null);
  const [enviando, setEnviando] = useState(false);

  // Já autenticado: não mostra o formulário (US005 C06).
  useEffect(() => {
    if (sessao) route(HOME_DO_PERFIL[sessao.perfil], true);
  }, [sessao]);
  if (sessao) return null;

  const trocarPerfil = (p) => {
    setPerfil(p);
    setLogin(demo(p).login);
    setSenha(demo(p).senha);
    setErros({});
    setFalha(null);
  };

  const enviar = async (e) => {
    e.preventDefault();
    const novos = {};
    if (!login.trim()) novos.login = "Informe o login.";
    if (!senha) novos.senha = "Informe a senha.";
    setErros(novos);
    setFalha(null);
    if (novos.login) return document.getElementById("login")?.focus();
    if (novos.senha) return document.getElementById("senha")?.focus();
    setEnviando(true);
    try {
      const auth = await autenticar(perfil, login.trim(), senha);
      entrar(auth);
      const next = query.next && query.next.startsWith("/") && !query.next.startsWith("//") ? query.next : HOME_DO_PERFIL[perfil];
      route(next, true);
    } catch (err) {
      setEnviando(false);
      if (err.status === 401) {
        setFalha("Login ou senha inválidos.");
        setSenha("");
        document.getElementById("senha")?.focus();
      } else if (err.status === 429) setFalha("Muitas tentativas. Aguarde 15 minutos e tente novamente.");
      else setFalha("Não foi possível entrar. Tente novamente.");
    }
  };

  return html`
    <main class="flex min-h-full items-start justify-center px-4 py-10 sm:items-center">
      <${Card} className="w-full max-w-md">
        <${CardHeader}>
          <${CardTitle} className="text-2xl">
            Entrar
          <//>
          <${CardDescription}>
            Alunos, professores e coordenação entram com o login fornecido pela escola.
          <//>
        <//>
        <${CardContent}>
          <form class="flex flex-col gap-5" onSubmit=${enviar} noValidate>
            ${query.motivo === "expirou" &&
            html`
              <${Alert}>
                <${Icon} icon="lucide:clock-alert" />
                <${AlertTitle}>
                  Sua sessão expirou. Entre novamente.
                <//>
              <//>
            `}
            <fieldset class="flex flex-col gap-2">
              <legend class="mb-2 text-sm font-medium">Perfil</legend>
              <div class="grid grid-cols-3 gap-2" role="radiogroup">
                ${PERFIS.map(
                  (p) => html`
                    <label
                      class=${`flex h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-1 text-xs sm:h-11 sm:flex-row sm:gap-1.5 sm:text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 ${perfil === p.valor ? "border-primary bg-primary/5 text-foreground" : "text-muted-foreground hover:bg-accent"}`}
                    >
                      <input type="radio" name="perfil" aria-label=${p.label} value=${p.valor} checked=${perfil === p.valor} onChange=${() => trocarPerfil(p.valor)} class="sr-only" />
                      <${Icon} icon=${p.icon} />
                      ${p.label}
                    </label>
                  `,
                )}
              </div>
            </fieldset>
            <${Field}>
              <${FieldLabel} for="login">
                Login
              <//>
              <${Input} id="login" autocomplete="username" value=${login} aria-invalid=${!!erros.login} aria-describedby=${erros.login ? "login-erro" : undefined} onInput=${(e) => setLogin(e.target.value)} />
              ${erros.login && html`<${FieldError} id="login-erro">${erros.login}<//>`}
            <//>
            <${Field}>
              <${FieldLabel} for="senha">
                Senha
              <//>
              <div class="relative">
                <${Input} id="senha" type=${verSenha ? "text" : "password"} autocomplete="current-password" className="pr-10" value=${senha} aria-invalid=${!!erros.senha} aria-describedby=${erros.senha ? "senha-erro" : undefined} onInput=${(e) => setSenha(e.target.value)} />
                <${Button} type="button" variant="ghost" size="icon-sm" className="absolute right-0.5 top-1/2 -translate-y-1/2" aria-label=${verSenha ? "Ocultar senha" : "Mostrar senha"} aria-pressed=${verSenha} onClick=${() => setVerSenha(!verSenha)}>
                  <${Icon} icon=${verSenha ? "lucide:eye-off" : "lucide:eye"} />
                <//>
              </div>
              ${erros.senha && html`<${FieldError} id="senha-erro">${erros.senha}<//>`}
            <//>
            <p aria-live="assertive" class="min-h-5 text-sm font-medium text-destructive">${falha}</p>
            <${Button} type="submit" size="lg" disabled=${enviando}>
              ${enviando && html`<${Spinner} />`}
              Entrar
            <//>
          </form>
        <//>
      <//>
    </main>
  `;
}
