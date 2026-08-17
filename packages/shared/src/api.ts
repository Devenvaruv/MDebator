import { z } from "zod";

export const sideSchema = z.enum(["human", "ai"]);
export const slotSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
export const agentIdSchema = z.enum(["atlas", "nova", "echo", "cipher"]);

export const draftDecisionSchema = z.discriminatedUnion("action", [
  z.object({ side: sideSchema, action: z.literal("pass") }),
  z.object({ side: sideSchema, action: z.literal("keep"), slot: slotSchema })
]);

export const drawSchema = z.object({ side: sideSchema });
export const selectDebaterSchema = z.object({ agentId: agentIdSchema });
export const debateMessageSchema = z.object({
  side: sideSchema,
  agentId: agentIdSchema.optional(),
  text: z.string().trim().min(1).max(1200),
  partial: z.boolean().optional()
});
export const winnerProposalSchema = z.object({
  proposedBy: sideSchema,
  winner: sideSchema
});
export const winnerResponseSchema = z.object({
  accepted: z.boolean()
});

export type RealtimeEventName =
  | "game.updated"
  | "draft.characterDrawn"
  | "draft.characterPassed"
  | "draft.characterLocked"
  | "turn.changed"
  | "agent.thinking"
  | "agent.speech.started"
  | "agent.speech.partial"
  | "agent.speech.completed"
  | "agent.speech.ended"
  | "agent.teamDecision"
  | "battle.started"
  | "battle.debaterSelected"
  | "debate.message"
  | "debate.winnerProposed"
  | "debate.winnerRejected"
  | "debate.winnerAgreed"
  | "round.completed"
  | "game.completed";

export interface RealtimeEnvelope<T = unknown> {
  type: RealtimeEventName;
  sessionId: string;
  at: string;
  payload: T;
}
