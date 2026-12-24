"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui";
import { formatNumberPtBr } from "@/lib/dashboard/format";
import { LOCAL_STORAGE_ITEMS } from "@/lib/privacy/retention";
import { getQuizLevelInfo, type QuizLevel } from "@/lib/quiz/scoring";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export interface QuizUserSnapshot {
  isAuthenticated: boolean;
  nickname: string;
  rankingOptIn?: boolean;
  nivel: QuizLevel;
  pontosTotais: number;
  melhorSequencia: number;
  rodadasConcluidas: number;
}

export interface QuizAuthPanelProps {
  supabaseEnabled: boolean;
  user: QuizUserSnapshot | null;
  hasPendingGuestResult: boolean;
  onProfileUpdated: (nextNickname: string) => void;
  onSignedOut: () => void;
}

export function QuizAuthPanel({
  supabaseEnabled,
  user,
  hasPendingGuestResult,
  onProfileUpdated,
  onSignedOut,
}: QuizAuthPanelProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sendingLink, setSendingLink] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [nicknameInput, setNicknameInput] = useState(user?.nickname ?? "");
  const [rankingOptIn, setRankingOptIn] = useState(Boolean(user?.rankingOptIn));
  const [savingNick, setSavingNick] = useState(false);
  const [nickMessage, setNickMessage] = useState<string | null>(null);
  const [nickError, setNickError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingData, setDeletingData] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteMessage, setDeleteMessage] = useState<string | null>(null);

  async function handleMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    setAuthMessage(null);

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setAuthError("Informe um endereço de e-mail válido.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthError("Autenticação indisponível neste ambiente.");
      return;
    }

    setSendingLink(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/quiz`;
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: redirectTo },
      });
      if (error) {
        setAuthError(
          "Não foi possível enviar o link mágico agora. Tente novamente em instantes."
        );
        return;
      }
      setAuthMessage(
        `Link de acesso enviado para ${trimmed}. Abra o e-mail para entrar e salvar seu progresso.`
      );
      setEmail("");
    } finally {
      setSendingLink(false);
    }
  }

  async function handleGoogleLogin() {
    setAuthError(null);
    setAuthMessage(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthError("Autenticação indisponível neste ambiente.");
      return;
    }

    setGoogleLoading(true);
    try {
      const redirectTo = `${window.location.origin}/auth/callback?next=/quiz`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) {
        setAuthError(
          "Login com Google ainda não está habilitado no projeto Supabase. Use o link mágico por e-mail."
        );
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  async function handleUpdateNickname(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNickError(null);
    setNickMessage(null);
    setSavingNick(true);

    try {
      const response = await fetch("/api/quiz/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: nicknameInput,
          rankingOptIn,
        }),
      });
      const payload = (await response.json()) as {
        ok: boolean;
        nickname?: string;
        rankingOptIn?: boolean;
        error?: string;
      };
      if (!payload.ok || !payload.nickname) {
        setNickError(payload.error ?? "Não foi possível atualizar o perfil.");
        return;
      }
      setNicknameInput(payload.nickname);
      if (typeof payload.rankingOptIn === "boolean") {
        setRankingOptIn(payload.rankingOptIn);
      }
      setNickMessage(
        payload.rankingOptIn
          ? "Apelido salvo e visível no ranking público (opt-in ativo)."
          : "Apelido salvo. Perfil oculto do ranking público."
      );
      onProfileUpdated(payload.nickname);
    } catch {
      setNickError("Erro de conexão ao atualizar apelido.");
    } finally {
      setSavingNick(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/signout", { method: "POST" });
      onSignedOut();
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  async function handleDeleteMyData() {
    setDeleteError(null);
    setDeleteMessage(null);
    setDeletingData(true);
    try {
      const response = await fetch("/api/account/data", { method: "DELETE" });
      const payload = (await response.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        setDeleteError(
          payload.error ?? "Não foi possível apagar seus dados agora."
        );
        return;
      }
      try {
        for (const item of LOCAL_STORAGE_ITEMS) {
          window.localStorage.removeItem(item.key);
        }
      } catch {
        // localStorage indisponível
      }
      setConfirmDelete(false);
      setDeleteMessage(
        payload.message ?? "Seus dados foram apagados com sucesso."
      );
      onSignedOut();
      router.refresh();
    } catch {
      setDeleteError("Falha de rede ao solicitar exclusão dos dados.");
    } finally {
      setDeletingData(false);
    }
  }

  if (!supabaseEnabled) {
    return (
      <div className="cosmos-glass rounded-card p-6">
        <p className="font-mono text-[11px] text-cosmos-text-muted">
          Conta e progresso
        </p>
        <p className="mt-2 text-sm text-cosmos-text-muted">
          Modo visitante ativo. Configure as variáveis do Supabase para salvar
          progresso e participar do ranking.
        </p>
      </div>
    );
  }

  if (user?.isAuthenticated) {
    const levelInfo = getQuizLevelInfo(user.pontosTotais);

    return (
      <div className="cosmos-glass flex flex-col gap-5 rounded-card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] text-cosmos-text-muted">
              Conta conectada
            </p>
            <p className="mt-1 font-mono text-base font-medium text-cosmos-text">
              {user.nickname}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? "Saindo..." : "Sair"}
          </Button>
        </div>

        <dl className="grid grid-cols-2 gap-4 rounded-control border border-cosmos-border bg-cosmos-bg/50 p-4 font-mono text-xs sm:grid-cols-4">
          <div>
            <dt className="text-[10px] text-cosmos-text-subtle">NÍVEL</dt>
            <dd className="mt-0.5 text-cosmos-accent">{user.nivel}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-cosmos-text-subtle">
              PONTOS TOTAIS
            </dt>
            <dd className="mt-0.5 text-cosmos-text">
              {formatNumberPtBr(user.pontosTotais)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] text-cosmos-text-subtle">
              MELHOR SEQUÊNCIA
            </dt>
            <dd className="mt-0.5 text-cosmos-text">{user.melhorSequencia}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-cosmos-text-subtle">RODADAS</dt>
            <dd className="mt-0.5 text-cosmos-text">
              {user.rodadasConcluidas}
            </dd>
          </div>
        </dl>

        {levelInfo.nextLevel && (
          <p className="font-mono text-[11px] text-cosmos-text-subtle">
            Faltam {formatNumberPtBr(levelInfo.pointsToNextLevel)} pontos para o
            nível {levelInfo.nextLevel}.
          </p>
        )}

        <form
          onSubmit={handleUpdateNickname}
          className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="quiz-nickname-input"
              className="block font-mono text-[11px] text-cosmos-text-subtle"
            >
              APELIDO PÚBLICO NO RANKING
            </label>
            <input
              id="quiz-nickname-input"
              type="text"
              minLength={2}
              maxLength={24}
              value={nicknameInput}
              onChange={(event) => setNicknameInput(event.target.value)}
              className="mt-1.5 h-10 w-full rounded-control border border-cosmos-border-strong bg-cosmos-bg/80 px-3 font-mono text-xs text-cosmos-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            disabled={savingNick}
          >
            {savingNick ? "Salvando..." : "Salvar preferências"}
          </Button>
        </form>

        <label className="flex items-start gap-2.5 rounded-control border border-cosmos-border bg-cosmos-bg/40 p-3 text-xs text-cosmos-text-muted">
          <input
            type="checkbox"
            checked={rankingOptIn}
            onChange={(event) => setRankingOptIn(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-cosmos-gold"
          />
          <span>
            <strong className="text-cosmos-text">
              Aparecer no ranking público (opt-in)
            </strong>{" "}
            — desligado por padrão. Exibe apenas apelido, nível e pontuação.
            Você pode desmarcar a qualquer momento.
          </span>
        </label>

        {nickMessage && (
          <p role="status" className="font-mono text-xs text-cosmos-success">
            {nickMessage}
          </p>
        )}
        {nickError && (
          <p role="alert" className="font-mono text-xs text-cosmos-danger">
            {nickError}
          </p>
        )}

        <div className="border-t border-cosmos-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-cosmos-text-subtle">
              <Link href="/privacidade" className="underline text-cosmos-cold">
                Privacidade
              </Link>
              <Link href="/termos" className="underline text-cosmos-cold">
                Termos
              </Link>
              <Link href="/responsaveis" className="underline text-cosmos-cold">
                Responsáveis
              </Link>
            </div>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="font-mono text-[11px] font-bold text-cosmos-danger underline underline-offset-4 hover:opacity-80"
              >
                Apagar meus dados
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] text-cosmos-danger">
                  Confirmar exclusão permanente?
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                  disabled={deletingData}
                >
                  Cancelar
                </Button>
                <button
                  type="button"
                  onClick={() => void handleDeleteMyData()}
                  disabled={deletingData}
                  className="rounded-control border border-cosmos-danger bg-cosmos-danger/15 px-3 py-1.5 font-mono text-xs font-bold text-cosmos-danger hover:bg-cosmos-danger/25 disabled:opacity-60"
                >
                  {deletingData ? "Apagando..." : "Sim, apagar tudo"}
                </button>
              </div>
            )}
          </div>
          {deleteMessage && (
            <p
              role="status"
              className="mt-2 font-mono text-xs text-cosmos-success"
            >
              {deleteMessage}
            </p>
          )}
          {deleteError && (
            <p
              role="alert"
              className="mt-2 font-mono text-xs text-cosmos-danger"
            >
              {deleteError}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      id="quiz-auth-panel"
      className="cosmos-glass flex flex-col gap-4 rounded-card p-6"
    >
      <div>
        <p className="font-mono text-[11px] text-cosmos-text-muted">
          Entrar para salvar progresso
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-cosmos-text-muted">
          {hasPendingGuestResult
            ? "Você concluiu uma rodada como visitante. Entre agora para validar e salvar essa pontuação no ranking."
            : "Você pode jogar sem conta; entre por link mágico ou Google quando quiser acumular pontos, subir de nível e aparecer no ranking apenas com seu apelido."}
        </p>
      </div>

      <form
        onSubmit={handleMagicLink}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="quiz-email-input"
            className="block font-mono text-[11px] text-cosmos-text-subtle"
          >
            E-MAIL (LINK MÁGICO SEM SENHA)
          </label>
          <input
            id="quiz-email-input"
            type="email"
            autoComplete="email"
            required
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-control border border-cosmos-border-strong bg-cosmos-bg/80 px-3 text-sm text-cosmos-text placeholder:text-cosmos-text-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cosmos-accent"
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={sendingLink}
        >
          {sendingLink ? "Enviando..." : "Enviar link mágico"}
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
        >
          {googleLoading ? "Redirecionando..." : "Continuar com Google"}
        </Button>
        <span className="font-mono text-[11px] text-cosmos-text-subtle">
          Seu e-mail nunca é exibido no ranking público.
        </span>
      </div>

      {authMessage && (
        <p
          role="status"
          className="border-l-2 border-cosmos-success py-1 pl-3 text-xs leading-relaxed text-cosmos-text"
        >
          {authMessage}
        </p>
      )}
      {authError && (
        <p
          role="alert"
          className="border-l-2 border-cosmos-danger py-1 pl-3 text-xs leading-relaxed text-cosmos-danger"
        >
          {authError}
        </p>
      )}
      <p className="font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
        Ao entrar, você concorda com os rascunhos de{" "}
        <Link href="/privacidade" className="underline text-cosmos-cold">
          Privacidade
        </Link>{" "}
        e{" "}
        <Link href="/termos" className="underline text-cosmos-cold">
          Termos
        </Link>
        . Pais e responsáveis:{" "}
        <Link href="/responsaveis" className="underline text-cosmos-cold">
          leia o guia
        </Link>
        .
      </p>
    </div>
  );
}
