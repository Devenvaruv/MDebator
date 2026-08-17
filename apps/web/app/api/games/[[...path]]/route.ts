import { NextResponse, type NextRequest } from "next/server";
import {
  advanceRound,
  appendAIDeliberationEvent,
  appendDebateMessage,
  assertProviderCanDraw,
  createGameSession,
  drawCharacter,
  respondToWinnerProposal,
  selectAIDebater,
  startBattle,
  submitDraftDecision,
  submitWinnerProposal
} from "@mdebator/game-engine";
import {
  debateMessageSchema,
  draftDecisionSchema,
  drawSchema,
  seedCharacters,
  selectDebaterSchema,
  winnerProposalSchema,
  winnerResponseSchema,
  type AgentEvent,
  type Character,
  type DebateMessage,
  type GameSession
} from "@mdebator/shared";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path?: string[] }> };

const gameState = globalThis as typeof globalThis & { __mdebatorSession?: GameSession };

function getGame(id: string): GameSession {
  const session = gameState.__mdebatorSession;
  if (!session || session.id !== id) {
    const error = new Error("Game not found.");
    error.name = "NotFound";
    throw error;
  }
  return session;
}

function saveGame(session: GameSession): GameSession {
  gameState.__mdebatorSession = session;
  return session;
}

async function randomCharacter(excludeIds: string[]): Promise<Character> {
  const excluded = new Set(excludeIds);
  const candidates = seedCharacters.filter((character) => !excluded.has(character.id));
  if (candidates.length === 0) {
    throw new Error("No unique development characters remain.");
  }
  const selected = candidates[Math.floor(Math.random() * candidates.length)];
  if (!selected) {
    throw new Error("Character provider failed to select a character.");
  }
  return selected;
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

function errorResponse(error: unknown) {
  const status = error instanceof z.ZodError ? 400 : error instanceof Error && error.name === "GameRuleError" ? 409 : error instanceof Error && error.name === "NotFound" ? 404 : 500;
  return json({ error: error instanceof Error ? error.message : "Unknown server error" }, status);
}

async function routePath(context: RouteContext) {
  return (await context.params).path ?? [];
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const [id, action] = await routePath(context);
    if (!id || action) {
      return json({ error: "Not found." }, 404);
    }
    return json(getGame(id));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const [id, action] = await routePath(context);

    if (!id) {
      const session = createGameSession();
      return json(saveGame(session), 201);
    }

    if (!action) {
      return json({ error: "Not found." }, 404);
    }

    if (action === "restart") {
      return json(saveGame(createGameSession()), 201);
    }

    const session = getGame(id);

    if (action === "draw") {
      const body = drawSchema.parse(await request.json());
      assertProviderCanDraw(session, seedCharacters.length);
      return json(saveGame(drawCharacter(session, body.side, await randomCharacter(session.draft.drawnCharacterIds))));
    }

    if (action === "draft-decision") {
      const decision = draftDecisionSchema.parse(await request.json());
      return json(saveGame(submitDraftDecision(session, decision)));
    }

    if (action === "ai-events") {
      const event = await request.json() as AgentEvent;
      if (!event || typeof event !== "object" || !("type" in event)) {
        return json({ error: "Invalid agent event." }, 400);
      }
      return json(saveGame(appendAIDeliberationEvent(session, event)));
    }

    if (action === "start-battle") {
      return json(saveGame(startBattle(session)));
    }

    if (action === "select-debater") {
      const body = selectDebaterSchema.parse(await request.json());
      return json(saveGame(selectAIDebater(session, body.agentId)));
    }

    if (action === "debate-message") {
      const body = debateMessageSchema.parse(await request.json());
      const message: Omit<DebateMessage, "id" | "createdAt"> = {
        side: body.side,
        text: body.text,
        ...(body.agentId ? { agentId: body.agentId } : {}),
        ...(body.partial !== undefined ? { partial: body.partial } : {})
      };
      return json(saveGame(appendDebateMessage(session, message)));
    }

    if (action === "winner-proposal") {
      const body = winnerProposalSchema.parse(await request.json());
      return json(saveGame(submitWinnerProposal(session, body)));
    }

    if (action === "winner-response") {
      const body = winnerResponseSchema.parse(await request.json());
      return json(saveGame(respondToWinnerProposal(session, body.accepted)));
    }

    if (action === "advance-round") {
      return json(saveGame(advanceRound(session)));
    }

    return json({ error: "Not found." }, 404);
  } catch (error) {
    return errorResponse(error);
  }
}
