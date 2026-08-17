import { createServer } from "node:http";
import path from "node:path";
import cors from "cors";
import express, { type Request, type Response } from "express";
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
  selectDebaterSchema,
  winnerProposalSchema,
  winnerResponseSchema,
  type AgentEvent
} from "@mdebator/shared";
import type { DebateMessage, GameSession } from "@mdebator/shared";
import { z } from "zod";
import { LocalCharacterProvider } from "./characters/local-character-provider";
import { FileGameRepository } from "./repositories/file-game-repository";
import { RealtimeBroadcaster } from "./realtime/broadcaster";

const app = express();
const server = createServer(app);
const realtime = new RealtimeBroadcaster(server);
const repository = new FileGameRepository(path.resolve(process.cwd(), "data", "games.json"));
const characterProvider = new LocalCharacterProvider();
const port = Number(process.env.API_PORT ?? 4000);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response) => {
    handler(req, res).catch((error) => {
      const status = error instanceof z.ZodError ? 400 : error?.name === "GameRuleError" ? 409 : error?.name === "NotFound" ? 404 : 500;
      res.status(status).json({
        error: error instanceof Error ? error.message : "Unknown server error"
      });
    });
  };
}

async function loadGame(id: string) {
  const game = await repository.get(id);
  if (!game) {
    const error = new Error("Game not found.");
    error.name = "NotFound";
    throw error;
  }
  return game;
}

function gameId(req: Request): string {
  const id = req.params.id;
  if (typeof id !== "string") {
    const error = new Error("Missing game id.");
    error.name = "NotFound";
    throw error;
  }
  return id;
}

async function saveAndPublish(session: GameSession, event: Parameters<RealtimeBroadcaster["publish"]>[0]) {
  const saved = await repository.save(session);
  realtime.publish(event, saved.id, saved);
  realtime.publish("game.updated", saved.id, saved);
  return saved;
}

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/games", asyncRoute(async (_req, res) => {
  const session = await repository.create(createGameSession());
  realtime.publish("game.updated", session.id, session);
  res.status(201).json(session);
}));

app.get("/games/:id", asyncRoute(async (req, res) => {
  res.json(await loadGame(gameId(req)));
}));

app.post("/games/:id/draw", asyncRoute(async (req, res) => {
  const body = drawSchema.parse(req.body);
  const session = await loadGame(gameId(req));
  assertProviderCanDraw(session, characterProvider.poolSize);
  const character = await characterProvider.getRandomCharacter(session.draft.drawnCharacterIds);
  const next = drawCharacter(session, body.side, character);
  res.json(await saveAndPublish(next, "draft.characterDrawn"));
}));

app.post("/games/:id/draft-decision", asyncRoute(async (req, res) => {
  const decision = draftDecisionSchema.parse(req.body);
  const session = await loadGame(gameId(req));
  const next = submitDraftDecision(session, decision);
  const event = decision.action === "pass" ? "draft.characterPassed" : "draft.characterLocked";
  realtime.publish("turn.changed", next.id, next);
  if (decision.side === "ai") {
    realtime.publish("agent.teamDecision", next.id, decision);
  }
  res.json(await saveAndPublish(next, event));
}));

app.post("/games/:id/ai-events", asyncRoute(async (req, res) => {
  const event = req.body as AgentEvent;
  if (!event || typeof event !== "object" || !("type" in event)) {
    res.status(400).json({ error: "Invalid agent event." });
    return;
  }
  const session = await loadGame(gameId(req));
  const next = appendAIDeliberationEvent(session, event);
  const realtimeType = event.type === "agent.speech.started" ? "agent.speech.started"
    : event.type === "agent.speech.partial" ? "agent.speech.partial"
      : event.type === "agent.speech.completed" ? "agent.speech.completed"
        : event.type === "agent.speech.ended" ? "agent.speech.ended"
          : event.type === "agent.teamDecision" ? "agent.teamDecision"
            : "agent.thinking";
  res.json(await saveAndPublish(next, realtimeType));
}));

app.post("/games/:id/start-battle", asyncRoute(async (req, res) => {
  const session = await loadGame(gameId(req));
  res.json(await saveAndPublish(startBattle(session), "battle.started"));
}));

app.post("/games/:id/select-debater", asyncRoute(async (req, res) => {
  const body = selectDebaterSchema.parse(req.body);
  const session = await loadGame(gameId(req));
  res.json(await saveAndPublish(selectAIDebater(session, body.agentId), "battle.debaterSelected"));
}));

app.post("/games/:id/debate-message", asyncRoute(async (req, res) => {
  const body = debateMessageSchema.parse(req.body);
  const session = await loadGame(gameId(req));
  const message: Omit<DebateMessage, "id" | "createdAt"> = {
    side: body.side,
    text: body.text,
    ...(body.agentId ? { agentId: body.agentId } : {}),
    ...(body.partial !== undefined ? { partial: body.partial } : {})
  };
  res.json(await saveAndPublish(appendDebateMessage(session, message), "debate.message"));
}));

app.post("/games/:id/winner-proposal", asyncRoute(async (req, res) => {
  const body = winnerProposalSchema.parse(req.body);
  const session = await loadGame(gameId(req));
  res.json(await saveAndPublish(submitWinnerProposal(session, body), "debate.winnerProposed"));
}));

app.post("/games/:id/winner-response", asyncRoute(async (req, res) => {
  const body = winnerResponseSchema.parse(req.body);
  const session = await loadGame(gameId(req));
  const next = respondToWinnerProposal(session, body.accepted);
  const event = body.accepted ? (next.phase === "game_complete" ? "game.completed" : "debate.winnerAgreed") : "debate.winnerRejected";
  if (body.accepted && next.phase === "round_complete") {
    realtime.publish("round.completed", next.id, next);
  }
  res.json(await saveAndPublish(next, event));
}));

app.post("/games/:id/advance-round", asyncRoute(async (req, res) => {
  const session = await loadGame(gameId(req));
  res.json(await saveAndPublish(advanceRound(session), "battle.started"));
}));

app.post("/games/:id/restart", asyncRoute(async (req, res) => {
  await repository.delete(gameId(req));
  const session = await repository.create(createGameSession());
  realtime.publish("game.updated", session.id, session);
  res.status(201).json(session);
}));

app.use((err: Error, _req: Request, res: Response, _next: unknown) => {
  const status = err.name === "NotFound" ? 404 : 500;
  res.status(status).json({ error: err.message });
});

server.listen(port, () => {
  console.log(`MDebator API listening on http://localhost:${port}`);
});
