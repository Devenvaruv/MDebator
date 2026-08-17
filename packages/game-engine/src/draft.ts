import type { Character, DraftDecision, GameSession, Side } from "@mdebator/shared";
import { availableSlots, isTeamComplete, otherSide } from "./selectors";
import { GameRuleError, invariant } from "./errors";
import { historyEvent, touch } from "./session";

function expectedDrawPhase(side: Side) {
  return side === "human" ? "human_draw" : "ai_draw";
}

function expectedDecisionPhases(side: Side) {
  return side === "human" ? ["human_decision"] : ["ai_deliberation", "ai_decision"];
}

function chooseNextSide(session: GameSession, previousSide: Side): Side | null {
  const candidate = otherSide(previousSide);
  if (!isTeamComplete(session.teams[candidate])) {
    return candidate;
  }
  if (!isTeamComplete(session.teams[previousSide])) {
    return previousSide;
  }
  return null;
}

export function drawCharacter(session: GameSession, side: Side, character: Character): GameSession {
  invariant(session.draft.activeSide === side, `It is not ${side}'s turn.`);
  invariant(session.phase === expectedDrawPhase(side), `Cannot draw during ${session.phase}.`);
  invariant(!session.draft.currentDraw, "A character is already drawn for this turn.");
  invariant(!isTeamComplete(session.teams[side]), `${side} team is already complete.`);
  invariant(!session.draft.drawnCharacterIds.includes(character.id), `${character.name} has already been drawn.`);

  const phase = side === "human" ? "human_decision" : "ai_deliberation";
  return touch({
    ...session,
    phase,
    draft: {
      ...session.draft,
      currentDraw: character,
      drawnCharacterIds: [...session.draft.drawnCharacterIds, character.id]
    },
    history: [
      ...session.history,
      historyEvent("draft.drawn", `${side === "human" ? "Human" : "AI"} drew ${character.name}.`, {
        side,
        characterId: character.id
      })
    ]
  });
}

export function appendAIDeliberationEvent(session: GameSession, event: GameSession["aiEvents"][number]): GameSession {
  invariant(session.phase === "ai_deliberation" || session.phase === "ai_decision" || session.phase === "debate" || session.phase === "winner_negotiation", "AI events are not accepted in this phase.");
  const summary = event.type === "agent.speech.completed" ? `${event.agentId}: "${event.text}"` : event.type;
  return touch({
    ...session,
    phase: session.phase === "ai_deliberation" ? "ai_decision" : session.phase,
    aiEvents: [...session.aiEvents, event],
    history: [...session.history, historyEvent(event.type, summary, { event })]
  });
}

export function submitDraftDecision(session: GameSession, decision: DraftDecision): GameSession {
  const side = decision.side;
  invariant(session.draft.activeSide === side, `It is not ${side}'s turn.`);
  invariant(expectedDecisionPhases(side).includes(session.phase), `Cannot submit ${side} draft decision during ${session.phase}.`);

  const character = session.draft.currentDraw;
  invariant(character !== null, "No character has been drawn for this turn.");

  const team = session.teams[side];
  let nextTeam = team;
  const nextHistory = [...session.history];

  if (decision.action === "pass") {
    invariant(team.passesRemaining > 0, `${side} has no passes remaining.`);
    nextTeam = {
      ...team,
      passesRemaining: team.passesRemaining - 1
    };
    nextHistory.push(
      historyEvent("draft.passed", `${side === "human" ? "Human" : "AI"} passed on ${character.name}.`, {
        side,
        characterId: character.id
      })
    );
  } else {
    const slot = decision.slot;
    invariant(availableSlots(team).includes(slot), `Slot ${slot} is not available.`);
    invariant(!isTeamComplete(team), `${side} team already has five characters.`);
    nextTeam = {
      ...team,
      slots: {
        ...team.slots,
        [slot]: character
      }
    };
    nextHistory.push(
      historyEvent("draft.locked", `${side === "human" ? "Human" : "AI"} locked ${character.name} into #${slot}.`, {
        side,
        slot,
        characterId: character.id
      })
    );
  }

  const withTeam: GameSession = {
    ...session,
    teams: {
      ...session.teams,
      [side]: nextTeam
    },
    draft: {
      ...session.draft,
      currentDraw: null
    },
    history: nextHistory
  };

  const nextSide = chooseNextSide(withTeam, side);
  if (!nextSide) {
    return touch({
      ...withTeam,
      phase: "draft_complete",
      draft: {
        ...withTeam.draft,
        activeSide: null
      },
      history: [...withTeam.history, historyEvent("draft.complete", "Both teams completed the draft.")]
    });
  }

  return touch({
    ...withTeam,
    phase: expectedDrawPhase(nextSide),
    draft: {
      ...withTeam.draft,
      activeSide: nextSide
    },
    history: [
      ...withTeam.history,
      historyEvent("turn.changed", `${nextSide === "human" ? "Human" : "AI"} is on the clock.`, { side: nextSide })
    ]
  });
}

export function assertProviderCanDraw(session: GameSession, poolSize: number): void {
  if (session.draft.drawnCharacterIds.length >= poolSize) {
    throw new GameRuleError("No unique characters remain to draw.");
  }
}
