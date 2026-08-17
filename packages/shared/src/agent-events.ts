import type { AgentId, Side, SlotNumber, WinnerAgreement, WinnerProposal } from "./domain";

export type AgentEvent =
  | { id: string; type: "agent.thinking.started"; at: string; agentId: AgentId }
  | { id: string; type: "agent.thinking.finished"; at: string; agentId: AgentId }
  | { id: string; type: "agent.speech.started"; at: string; agentId: AgentId }
  | { id: string; type: "agent.speech.partial"; at: string; agentId: AgentId; text: string }
  | { id: string; type: "agent.speech.completed"; at: string; agentId: AgentId; text: string }
  | { id: string; type: "agent.audio.chunk"; at: string; agentId: AgentId; mimeType: string; data: string }
  | { id: string; type: "agent.speech.ended"; at: string; agentId: AgentId }
  | { id: string; type: "agent.draft.proposal"; at: string; agentId: AgentId; action: "keep" | "pass"; slot?: SlotNumber }
  | { id: string; type: "agent.vote"; at: string; agentId: AgentId; vote: "keep" | "pass"; slot?: SlotNumber }
  | { id: string; type: "agent.teamDecision"; at: string; action: "keep" | "pass"; slot?: SlotNumber }
  | { id: string; type: "agent.selectedForDebate"; at: string; agentId: AgentId; roundNumber: SlotNumber }
  | { id: string; type: "winner.proposal"; at: string; proposal: WinnerProposal }
  | { id: string; type: "winner.agreement"; at: string; agreement: WinnerAgreement }
  | { id: string; type: "winner.disagreement"; at: string; proposedBy: Side };

export type AgentEventHandlers = {
  [K in AgentEvent["type"]]?: (event: Extract<AgentEvent, { type: K }>) => void;
} & {
  event?: (event: AgentEvent) => void;
};
