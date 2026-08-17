import type {
  AgentId,
  Character,
  DraftDecision,
  GameSession,
  Side,
  SlotNumber,
  WinnerAgreement,
  WinnerProposal
} from "./domain";
import type { AgentEventHandlers } from "./agent-events";

export interface DraftContext {
  sessionId: string;
  activeSide: Side;
  character: Character;
  availableSlots: SlotNumber[];
  passesRemaining: number;
  game: GameSession;
}

export interface AIDraftDecision {
  action: DraftDecision["action"];
  slot?: SlotNumber;
}

export interface DebateContext {
  sessionId: string;
  roundNumber: SlotNumber;
  humanCharacter: Character;
  aiCharacter: Character;
  game: GameSession;
}

export interface AITeamController {
  evaluateDraft(context: DraftContext): Promise<AIDraftDecision>;
  startDraftDeliberation(context: DraftContext, handlers: AgentEventHandlers): Promise<AIDraftDecision>;
  selectDebater(context: DebateContext): Promise<AgentId>;
  participateInDebate(context: DebateContext, handlers: AgentEventHandlers): Promise<void>;
  evaluateWinnerProposal(proposal: WinnerProposal, context: DebateContext): Promise<WinnerAgreement>;
}
