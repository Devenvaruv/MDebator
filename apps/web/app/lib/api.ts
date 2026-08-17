import type { AgentEvent, AgentId, DraftDecision, GameSession, Side, SlotNumber, WinnerProposal } from "@mdebator/shared";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? API_URL.replace(/^http/, "ws");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Request failed with ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  createGame: () => request<GameSession>("/games", { method: "POST" }),
  getGame: (id: string) => request<GameSession>(`/games/${id}`),
  draw: (id: string, side: Side) => request<GameSession>(`/games/${id}/draw`, { method: "POST", body: JSON.stringify({ side }) }),
  draftDecision: (id: string, decision: DraftDecision) => request<GameSession>(`/games/${id}/draft-decision`, { method: "POST", body: JSON.stringify(decision) }),
  aiEvent: (id: string, event: AgentEvent) => request<GameSession>(`/games/${id}/ai-events`, { method: "POST", body: JSON.stringify(event) }),
  startBattle: (id: string) => request<GameSession>(`/games/${id}/start-battle`, { method: "POST" }),
  selectDebater: (id: string, agentId: AgentId) => request<GameSession>(`/games/${id}/select-debater`, { method: "POST", body: JSON.stringify({ agentId }) }),
  debateMessage: (id: string, payload: { side: Side; agentId?: AgentId; text: string; partial?: boolean }) =>
    request<GameSession>(`/games/${id}/debate-message`, { method: "POST", body: JSON.stringify(payload) }),
  winnerProposal: (id: string, proposal: WinnerProposal) =>
    request<GameSession>(`/games/${id}/winner-proposal`, { method: "POST", body: JSON.stringify(proposal) }),
  winnerResponse: (id: string, accepted: boolean) =>
    request<GameSession>(`/games/${id}/winner-response`, { method: "POST", body: JSON.stringify({ accepted }) }),
  advanceRound: (id: string) => request<GameSession>(`/games/${id}/advance-round`, { method: "POST" }),
  restart: (id: string) => request<GameSession>(`/games/${id}/restart`, { method: "POST" })
};

export function availableSlots(session: GameSession, side: Side): SlotNumber[] {
  return [1, 2, 3, 4, 5].filter((slot): slot is SlotNumber => session.teams[side].slots[slot as SlotNumber] === null);
}

export function activeRound(session: GameSession) {
  return session.activeRoundIndex === null ? null : session.debateRounds[session.activeRoundIndex] ?? null;
}

type AgentEventInput = AgentEvent extends infer Event ? Event extends AgentEvent ? Omit<Event, "id" | "at"> : never : never;

export function makeAgentEvent(event: AgentEventInput): AgentEvent {
  return {
    ...event,
    id: crypto.randomUUID(),
    at: new Date().toISOString()
  } as AgentEvent;
}
