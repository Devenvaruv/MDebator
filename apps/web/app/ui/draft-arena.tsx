"use client";

import { useState } from "react";
import { Check, Dices, SkipForward } from "lucide-react";
import type { GameSession, Side, SlotNumber } from "@mdebator/shared";
import { activeRound, availableSlots } from "../lib/api";
import { CharacterCard } from "./character-card";
import { TeamPanel } from "./team-panel";

export function DraftArena({
  session,
  busy,
  devMode,
  onDraw,
  onDraftDecision,
  onStartBattle
}: {
  session: GameSession;
  busy: boolean;
  devMode: boolean;
  onDraw: (side: Side) => void;
  onDraftDecision: (side: Side, action: "keep" | "pass", slot?: SlotNumber) => void;
  onStartBattle: () => void;
}) {
  const [choosingSlot, setChoosingSlot] = useState(false);
  const active = session.draft.activeSide;
  const current = session.draft.currentDraw;
  const humanCanAct = session.phase === "human_decision" && active === "human" && current;
  const aiCanAct = (session.phase === "ai_deliberation" || session.phase === "ai_decision") && active === "ai" && current;
  const humanSlots = availableSlots(session, "human");
  const aiSlots = availableSlots(session, "ai");
  const canHumanPass = session.teams.human.passesRemaining > 0;
  const canAIPass = session.teams.ai.passesRemaining > 0;
  const round = activeRound(session);
  const activeLabel = active === "human" ? "Human" : active === "ai" ? "AI" : null;

  if (round) {
    return null;
  }

  return (
    <div className="game-grid" data-testid={`draft-${session.phase}`}>
      <div className={`round-strip ${active ?? "complete"}`}>
        <span>Draft Phase</span>
        <strong>{activeLabel ? `${activeLabel} on the clock` : "Draft complete"}</strong>
        <span>{session.draft.drawnCharacterIds.length} unique draws</span>
      </div>

      <TeamPanel team={session.teams.human} side="human" active={active === "human"} />

      <main className="draw-stage">
        <div className={`stage-shell ${current ? "revealed" : "waiting"}`}>
          <div className="stage-kicker">{activeLabel ? `${activeLabel} draw` : "Final roster"}</div>
          <CharacterCard character={current} variant="stage" />
        </div>
        <div className="draft-action-bay">
          {session.phase === "human_draw" ? (
            <button className="primary-action" onClick={() => onDraw("human")} disabled={busy}>
              <Dices size={18} />
              Draw Character
            </button>
          ) : null}
          {humanCanAct && !choosingSlot ? (
            <div className="action-row">
              <button className="keep-button" onClick={() => setChoosingSlot(true)} disabled={busy}>
                <Check size={18} />
                Keep Current Draw
              </button>
              <button className="pass-button" onClick={() => onDraftDecision("human", "pass")} disabled={busy || !canHumanPass}>
                <SkipForward size={18} />
                Pass
              </button>
            </div>
          ) : null}
          {humanCanAct && choosingSlot ? (
            <div className="slot-picker">
              <h2>Where should {current.name} go?</h2>
              <div>
                {humanSlots.map((slot) => (
                  <button key={slot} onClick={() => { setChoosingSlot(false); onDraftDecision("human", "keep", slot); }} disabled={busy} aria-label={`Lock into slot ${slot}`}>
                    #{slot}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {session.phase === "ai_draw" && devMode ? (
            <button className="primary-action ai-action" onClick={() => onDraw("ai")} disabled={busy}>
              <Dices size={18} />
              Draw for AI
            </button>
          ) : null}
          {devMode && aiCanAct ? (
            <section className="ai-decision-panel" aria-label="Manual AI draft decision">
              <div>
                <span>You control the AI decision for now</span>
                <strong>{current.name}</strong>
              </div>
              <button className="pass-button" onClick={() => onDraftDecision("ai", "pass")} disabled={busy || !canAIPass}>
                <SkipForward size={18} />
                Pass
              </button>
              <div className="ai-slot-bank">
                {aiSlots.map((slot) => (
                  <button className="keep-button" key={slot} onClick={() => onDraftDecision("ai", "keep", slot)} disabled={busy} aria-label={`Choose AI slot ${slot}`}>
                    <Check size={18} />
                    Keep #{slot}
                  </button>
                ))}
              </div>
            </section>
          ) : null}
          {session.phase === "draft_complete" ? (
            <button className="primary-action" onClick={onStartBattle} disabled={busy} data-testid="phase-draft_complete">
              Start Battle Phase
            </button>
          ) : null}
        </div>
      </main>

      <TeamPanel team={session.teams.ai} side="ai" active={active === "ai"} />
    </div>
  );
}
