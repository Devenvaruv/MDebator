import type { AgentId, DebateMessage, DebateRound, GameSession, Matchup, Side, SlotNumber, WinnerProposal } from "@mdebator/shared";
import { slotNumbers } from "@mdebator/shared";
import { GameRuleError, invariant } from "./errors";
import { getActiveRound, getSlotCharacter } from "./selectors";
import { historyEvent, touch } from "./session";

function requireActiveRound(session: GameSession): DebateRound {
  const round = getActiveRound(session);
  if (!round) {
    throw new GameRuleError("No active round.");
  }
  return round;
}

function buildMatchups(session: GameSession): DebateRound[] {
  return slotNumbers.map((slot) => {
    const matchup: Matchup = {
      roundNumber: slot,
      human: getSlotCharacter(session, "human", slot),
      ai: getSlotCharacter(session, "ai", slot)
    };
    return {
      roundNumber: slot,
      matchup,
      selectedAgentId: null,
      messages: [],
      pendingProposal: null,
      winner: null,
      status: slot === 1 ? "selecting_debater" : "pending"
    };
  });
}

export function startBattle(session: GameSession): GameSession {
  invariant(session.phase === "draft_complete" || session.phase === "battle_intro", `Cannot start battle during ${session.phase}.`);
  return touch({
    ...session,
    phase: "debater_selection",
    debateRounds: buildMatchups(session),
    activeRoundIndex: 0,
    history: [...session.history, historyEvent("battle.started", "Battle phase started.")]
  });
}

export function selectAIDebater(session: GameSession, agentId: AgentId): GameSession {
  invariant(session.phase === "debater_selection", `Cannot select a debater during ${session.phase}.`);
  invariant(session.aiTeam.agents.some((agent) => agent.id === agentId), `Unknown AI agent: ${agentId}.`);
  const round = requireActiveRound(session);
  invariant(round.status === "selecting_debater", "Active round is not selecting a debater.");

  const nextRound: DebateRound = {
    ...round,
    selectedAgentId: agentId,
    status: "debating"
  };
  const nextRounds = [...session.debateRounds];
  nextRounds[session.activeRoundIndex as number] = nextRound;
  const agent = session.aiTeam.agents.find((candidate) => candidate.id === agentId);

  return touch({
    ...session,
    phase: "debate",
    debateRounds: nextRounds,
    aiEvents: [
      ...session.aiEvents,
      { id: crypto.randomUUID(), type: "agent.selectedForDebate", at: new Date().toISOString(), agentId, roundNumber: nextRound.roundNumber }
    ],
    history: [
      ...session.history,
      historyEvent("battle.debaterSelected", `${agent?.name ?? agentId} will represent the AI in round ${nextRound.roundNumber}.`, {
        agentId,
        roundNumber: nextRound.roundNumber
      })
    ]
  });
}

export function appendDebateMessage(session: GameSession, message: Omit<DebateMessage, "id" | "createdAt">): GameSession {
  invariant(session.phase === "debate" || session.phase === "winner_negotiation", `Cannot append debate message during ${session.phase}.`);
  const round = requireActiveRound(session);
  invariant(round.status === "debating" || round.status === "winner_negotiation", "Active round is not debating.");
  if (message.side === "ai") {
    invariant(Boolean(round.selectedAgentId), "AI debater has not been selected.");
    invariant(message.agentId === round.selectedAgentId, "Only the selected AI debater can speak for this matchup.");
  }

  const debateMessage: DebateMessage = {
    ...message,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString()
  };
  const nextRound: DebateRound = {
    ...round,
    messages: [...round.messages, debateMessage]
  };
  const nextRounds = [...session.debateRounds];
  nextRounds[session.activeRoundIndex as number] = nextRound;

  return touch({
    ...session,
    debateRounds: nextRounds,
    history: [
      ...session.history,
      historyEvent("debate.message", `${message.side === "human" ? "You" : message.agentId}: "${message.text}"`, {
        roundNumber: round.roundNumber,
        side: message.side
      })
    ]
  });
}

export function submitWinnerProposal(session: GameSession, proposal: WinnerProposal): GameSession {
  invariant(session.phase === "debate" || session.phase === "winner_negotiation", `Cannot submit winner proposal during ${session.phase}.`);
  const round = requireActiveRound(session);
  invariant(round.status === "debating" || round.status === "winner_negotiation", "Active round is not accepting winner proposals.");
  invariant(!round.winner, "Round is already complete.");

  const nextRound: DebateRound = {
    ...round,
    pendingProposal: proposal,
    status: "winner_negotiation"
  };
  const nextRounds = [...session.debateRounds];
  nextRounds[session.activeRoundIndex as number] = nextRound;

  return touch({
    ...session,
    phase: "winner_negotiation",
    debateRounds: nextRounds,
    aiEvents: [...session.aiEvents, { id: crypto.randomUUID(), type: "winner.proposal", at: new Date().toISOString(), proposal }],
    history: [
      ...session.history,
      historyEvent("debate.winnerProposed", `${proposal.proposedBy === "human" ? "Human" : "AI"} proposed ${proposal.winner.toUpperCase()} as winner.`, { ...proposal })
    ]
  });
}

export function respondToWinnerProposal(session: GameSession, accepted: boolean): GameSession {
  invariant(session.phase === "winner_negotiation", `Cannot respond to a winner proposal during ${session.phase}.`);
  const round = requireActiveRound(session);
  invariant(round.status === "winner_negotiation", "Active round is not negotiating a winner.");
  invariant(Boolean(round.pendingProposal), "No pending winner proposal.");
  const proposal = round.pendingProposal;
  invariant(proposal !== null, "No pending winner proposal.");

  if (!accepted) {
    const nextRound: DebateRound = {
      ...round,
      pendingProposal: null,
      status: "debating"
    };
    const nextRounds = [...session.debateRounds];
    nextRounds[session.activeRoundIndex as number] = nextRound;
    return touch({
      ...session,
      phase: "debate",
      debateRounds: nextRounds,
      aiEvents: [
        ...session.aiEvents,
        { id: crypto.randomUUID(), type: "winner.disagreement", at: new Date().toISOString(), proposedBy: proposal.proposedBy }
      ],
      history: [...session.history, historyEvent("debate.winnerRejected", "No agreement. Debate continues.")]
    });
  }

  const winner = proposal.winner;
  const nextRound: DebateRound = {
    ...round,
    winner,
    pendingProposal: null,
    status: "complete"
  };
  const nextRounds = [...session.debateRounds];
  nextRounds[session.activeRoundIndex as number] = nextRound;
  const nextScore = {
    ...session.score,
    [winner]: session.score[winner] + 1
  };
  const allRoundsComplete = nextRounds.every((candidate) => candidate.status === "complete");

  return touch({
    ...session,
    phase: allRoundsComplete ? "game_complete" : "round_complete",
    score: nextScore,
    debateRounds: nextRounds,
    aiEvents: [
      ...session.aiEvents,
      { id: crypto.randomUUID(), type: "winner.agreement", at: new Date().toISOString(), agreement: { accepted: true, winner } }
    ],
    history: [
      ...session.history,
      historyEvent("debate.winnerAgreed", `Round ${round.roundNumber} awarded to ${winner.toUpperCase()}.`, {
        roundNumber: round.roundNumber,
        winner
      })
    ]
  });
}

export function advanceRound(session: GameSession): GameSession {
  invariant(session.phase === "round_complete", `Cannot advance round during ${session.phase}.`);
  invariant(session.activeRoundIndex !== null, "No active round.");
  const round = session.debateRounds[session.activeRoundIndex];
  invariant(round?.status === "complete", "Current round is not complete.");

  const nextIndex = session.activeRoundIndex + 1;
  if (nextIndex >= 5) {
    throw new GameRuleError("All rounds are already complete.");
  }

  const nextRounds = [...session.debateRounds];
  const nextRound = nextRounds[nextIndex];
  if (!nextRound) {
    throw new GameRuleError("Next round does not exist.");
  }
  nextRounds[nextIndex] = {
    ...nextRound,
    status: "selecting_debater"
  };

  return touch({
    ...session,
    phase: "debater_selection",
    activeRoundIndex: nextIndex,
    debateRounds: nextRounds,
    history: [...session.history, historyEvent("round.advanced", `Round ${nextIndex + 1} is ready.`)]
  });
}
