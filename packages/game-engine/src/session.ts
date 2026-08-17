import type { AIAgent, GameHistoryEvent, GameSession, Side, Team, TeamSlots } from "@mdebator/shared";

const now = () => new Date().toISOString();

export const defaultAgents: AIAgent[] = [
  { id: "atlas", name: "Claude", voiceLabel: "Structured analyst", color: "#e94b5f" },
  { id: "nova", name: "ChatGPT", voiceLabel: "Balanced strategist", color: "#28c6d7" },
  { id: "echo", name: "Grok", voiceLabel: "Contrarian tactician", color: "#f5b946" },
  { id: "cipher", name: "OpenSource", voiceLabel: "Open model specialist", color: "#9ad66f" }
];

export function createEmptySlots(): TeamSlots {
  return {
    1: null,
    2: null,
    3: null,
    4: null,
    5: null
  };
}

export function createTeam(side: Side): Team {
  return {
    side,
    label: side === "human" ? "Human Team" : "AI Team",
    slots: createEmptySlots(),
    passesRemaining: 2
  };
}

export function historyEvent(type: string, summary: string, payload: Record<string, unknown> = {}): GameHistoryEvent {
  return {
    id: crypto.randomUUID(),
    type,
    at: now(),
    summary,
    payload
  };
}

export function touch(session: GameSession): GameSession {
  return {
    ...session,
    updatedAt: now()
  };
}

export function createGameSession(id: string = crypto.randomUUID()): GameSession {
  const createdAt = now();

  return {
    id,
    createdAt,
    updatedAt: createdAt,
    phase: "human_draw",
    teams: {
      human: createTeam("human"),
      ai: createTeam("ai")
    },
    draft: {
      activeSide: "human",
      currentDraw: null,
      drawnCharacterIds: []
    },
    aiTeam: {
      agents: defaultAgents
    },
    aiEvents: [],
    debateRounds: [],
    activeRoundIndex: null,
    score: {
      human: 0,
      ai: 0
    },
    history: [historyEvent("game.created", "New game created.")]
  };
}
