"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { AgentId, GameSession, Side, SlotNumber } from "@mdebator/shared";
import { api, makeAgentEvent, WS_URL, activeRound } from "../lib/api";
import { BattleArena } from "./battle-arena";
import { DraftArena } from "./draft-arena";

export function GameClient({ gameId }: { gameId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [session, setSession] = useState<GameSession | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const devMode = searchParams.get("dev") === "1" || process.env.NEXT_PUBLIC_DEV_CONTROLS === "1" || process.env.NODE_ENV === "development";

  useEffect(() => {
    let cancelled = false;
    api.getGame(gameId)
      .then((game) => {
        if (!cancelled) setSession(game);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load game.");
      });
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  useEffect(() => {
    const socket = new WebSocket(WS_URL);
    socket.onclose = () => {
      api.getGame(gameId).then(setSession).catch(() => undefined);
    };
    socket.onmessage = (message) => {
      const envelope = JSON.parse(message.data as string) as { type?: string; sessionId?: string; payload?: GameSession };
      if (envelope.type === "game.updated" && envelope.sessionId === gameId && envelope.payload) {
        setSession(envelope.payload);
      }
    };
    return () => socket.close();
  }, [gameId]);

  async function run(action: () => Promise<GameSession>) {
    setBusy(true);
    setError(null);
    try {
      const next = await action();
      setSession(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  function handleDraw(side: Side) {
    void run(() => api.draw(gameId, side));
  }

  function handleDraftDecision(side: Side, action: "keep" | "pass", slot?: SlotNumber) {
    if (action === "keep" && slot === undefined) {
      setError("Choose an open slot before keeping.");
      return;
    }
    void run(async () => {
      if (side === "ai") {
        if (action === "keep") {
          const lockedSlot = slot as SlotNumber;
          await api.aiEvent(gameId, makeAgentEvent({ type: "agent.teamDecision", action: "keep", slot: lockedSlot }));
          return api.draftDecision(gameId, { side, action: "keep", slot: lockedSlot });
        }
        await api.aiEvent(gameId, makeAgentEvent({ type: "agent.teamDecision", action: "pass" }));
        return api.draftDecision(gameId, { side, action: "pass" });
      }
      if (action === "keep") {
        return api.draftDecision(gameId, { side, action: "keep", slot: slot as SlotNumber });
      }
      return api.draftDecision(gameId, { side, action: "pass" });
    });
  }

  function handleStartBattle() {
    void run(() => api.startBattle(gameId));
  }

  function handleSelectDebater(agentId: AgentId) {
    void run(() => api.selectDebater(gameId, agentId));
  }

  function handleResolveWinner(winner: Side) {
    const round = session ? activeRound(session) : null;
    void run(async () => {
      if (round?.pendingProposal) {
        if (round.pendingProposal.winner === winner) {
          return api.winnerResponse(gameId, true);
        }
        await api.winnerResponse(gameId, false);
      }
      await api.winnerProposal(gameId, { proposedBy: "human", winner });
      return api.winnerResponse(gameId, true);
    });
  }

  function handleAdvanceRound() {
    void run(() => api.advanceRound(gameId));
  }

  function handleNewGame() {
    void run(async () => {
      const next = await api.restart(gameId);
      router.push(`/game/${next.id}?dev=1`);
      return next;
    });
  }

  if (!session && !error) {
    return <main className="loading-screen">Loading game session...</main>;
  }

  if (!session) {
    return <main className="loading-screen error-text">{error}</main>;
  }

  return (
    <main className="app-shell">
      {error ? <div className="error-banner">{error}</div> : null}

      <DraftArena
        session={session}
        busy={busy}
        devMode={devMode}
        onDraw={handleDraw}
        onDraftDecision={handleDraftDecision}
        onStartBattle={handleStartBattle}
      />

      <BattleArena
        session={session}
        busy={busy}
        onSelectDebater={handleSelectDebater}
        onResolveWinner={handleResolveWinner}
        onAdvanceRound={handleAdvanceRound}
        onNewGame={handleNewGame}
      />
    </main>
  );
}
