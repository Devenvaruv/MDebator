export type Side = "human" | "ai";
export type SlotNumber = 1 | 2 | 3 | 4 | 5;
export type DraftAction = "keep" | "pass";
export type AgentId = "atlas" | "nova" | "echo" | "cipher";

export const slotNumbers = [1, 2, 3, 4, 5] as const satisfies readonly SlotNumber[];

export interface Character {
  id: string;
  name: string;
  source?: string;
  universe?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
}

export type TeamSlots = Record<SlotNumber, Character | null>;

export interface Team {
  side: Side;
  label: string;
  slots: TeamSlots;
  passesRemaining: number;
}

export interface AIAgent {
  id: AgentId;
  name: string;
  voiceLabel: string;
  color: string;
}

export interface AITeam {
  agents: AIAgent[];
}

export type GamePhase =
  | "setup"
  | "human_draw"
  | "human_decision"
  | "ai_draw"
  | "ai_deliberation"
  | "ai_decision"
  | "draft_complete"
  | "battle_intro"
  | "debater_selection"
  | "debate"
  | "winner_negotiation"
  | "round_complete"
  | "game_complete";

export type DraftDecision =
  | { side: Side; action: "pass" }
  | { side: Side; action: "keep"; slot: SlotNumber };

export interface DraftState {
  activeSide: Side | null;
  currentDraw: Character | null;
  drawnCharacterIds: string[];
}

export interface Matchup {
  roundNumber: SlotNumber;
  human: Character;
  ai: Character;
}

export interface DebateMessage {
  id: string;
  side: Side;
  agentId?: AgentId;
  text: string;
  createdAt: string;
  partial?: boolean;
}

export interface WinnerProposal {
  proposedBy: Side;
  winner: Side;
}

export interface WinnerAgreement {
  accepted: boolean;
  winner?: Side;
}

export interface DebateRound {
  roundNumber: SlotNumber;
  matchup: Matchup;
  selectedAgentId: AgentId | null;
  messages: DebateMessage[];
  pendingProposal: WinnerProposal | null;
  winner: Side | null;
  status: "pending" | "selecting_debater" | "debating" | "winner_negotiation" | "complete";
}

export interface Score {
  human: number;
  ai: number;
}

export interface GameResult {
  score: Score;
  winner: Side | "tie";
  rounds: Array<{
    roundNumber: SlotNumber;
    human: Character;
    ai: Character;
    winner: Side;
  }>;
}

export interface GameHistoryEvent {
  id: string;
  type: string;
  at: string;
  summary: string;
  payload: Record<string, unknown>;
}

export interface GameSession {
  id: string;
  createdAt: string;
  updatedAt: string;
  phase: GamePhase;
  teams: Record<Side, Team>;
  draft: DraftState;
  aiTeam: AITeam;
  aiEvents: AgentEvent[];
  debateRounds: DebateRound[];
  activeRoundIndex: number | null;
  score: Score;
  history: GameHistoryEvent[];
}

import type { AgentEvent } from "./agent-events";
