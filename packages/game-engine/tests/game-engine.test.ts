import { describe, expect, it } from "vitest";
import type { Character, GameSession, Side, SlotNumber } from "@mdebator/shared";
import {
  advanceRound,
  appendDebateMessage,
  createGameSession,
  drawCharacter,
  selectAIDebater,
  startBattle,
  submitDraftDecision,
  submitWinnerProposal,
  respondToWinnerProposal
} from "../src";

const character = (index: number): Character => ({
  id: `c${index}`,
  name: `Character ${index}`,
  category: index % 2 === 0 ? "Fictional" : "Historical"
});

function draftKeep(session: GameSession, side: Side, id: number, slot: SlotNumber): GameSession {
  return submitDraftDecision(drawCharacter(session, side, character(id)), { side, action: "keep", slot });
}

function fullDraft(): GameSession {
  let session = createGameSession("test-game");
  session = draftKeep(session, "human", 1, 1);
  session = draftKeep(session, "ai", 2, 1);
  session = draftKeep(session, "human", 3, 2);
  session = draftKeep(session, "ai", 4, 2);
  session = draftKeep(session, "human", 5, 3);
  session = draftKeep(session, "ai", 6, 3);
  session = draftKeep(session, "human", 7, 4);
  session = draftKeep(session, "ai", 8, 4);
  session = draftKeep(session, "human", 9, 5);
  session = draftKeep(session, "ai", 10, 5);
  return session;
}

describe("drafting", () => {
  it("starts with the human and switches turns after a committed action", () => {
    let session = createGameSession();
    expect(session.phase).toBe("human_draw");
    expect(session.draft.activeSide).toBe("human");

    session = draftKeep(session, "human", 1, 3);
    expect(session.phase).toBe("ai_draw");
    expect(session.draft.activeSide).toBe("ai");
    expect(session.teams.human.slots[3]?.name).toBe("Character 1");
  });

  it("requires keep decisions to use an available slot", () => {
    let session = createGameSession();
    session = draftKeep(session, "human", 1, 1);
    session = draftKeep(session, "ai", 2, 1);
    session = drawCharacter(session, "human", character(3));

    expect(() => submitDraftDecision(session, { side: "human", action: "keep", slot: 1 })).toThrow(/not available/i);
  });

  it("does not expose any move operation and rejects occupied slot reassignment", () => {
    let session = createGameSession();
    session = draftKeep(session, "human", 1, 2);
    session = draftKeep(session, "ai", 2, 1);
    session = drawCharacter(session, "human", character(3));

    expect(session.teams.human.slots[2]?.id).toBe("c1");
    expect(() => submitDraftDecision(session, { side: "human", action: "keep", slot: 2 })).toThrow(/not available/i);
    expect(session.teams.human.slots[2]?.id).toBe("c1");
  });

  it("decrements passes and rejects passing at zero", () => {
    let session = createGameSession();
    session = submitDraftDecision(drawCharacter(session, "human", character(1)), { side: "human", action: "pass" });
    expect(session.teams.human.passesRemaining).toBe(1);
    session = draftKeep(session, "ai", 2, 1);
    session = submitDraftDecision(drawCharacter(session, "human", character(3)), { side: "human", action: "pass" });
    expect(session.teams.human.passesRemaining).toBe(0);
    session = draftKeep(session, "ai", 4, 2);
    session = drawCharacter(session, "human", character(5));

    expect(() => submitDraftDecision(session, { side: "human", action: "pass" })).toThrow(/no passes/i);
  });

  it("never allows discarded or locked characters to be drawn again", () => {
    let session = createGameSession();
    session = submitDraftDecision(drawCharacter(session, "human", character(1)), { side: "human", action: "pass" });
    expect(() => drawCharacter(session, "ai", character(1))).toThrow(/already been drawn/i);

    session = draftKeep(session, "ai", 2, 1);
    expect(() => drawCharacter(session, "human", character(2))).toThrow(/already been drawn/i);
  });

  it("does not allow a team to exceed five characters and ends draft only when both are complete", () => {
    const session = fullDraft();
    expect(session.phase).toBe("draft_complete");
    expect(() => drawCharacter(session, "human", character(11))).toThrow();
  });

  it("lets the unfinished side continue when the other side completes first", () => {
    let session = createGameSession();
    session = draftKeep(session, "human", 1, 1);
    session = submitDraftDecision(drawCharacter(session, "ai", character(2)), { side: "ai", action: "pass" });
    session = draftKeep(session, "human", 3, 2);
    session = submitDraftDecision(drawCharacter(session, "ai", character(4)), { side: "ai", action: "pass" });
    session = draftKeep(session, "human", 5, 3);
    session = draftKeep(session, "ai", 6, 1);
    session = draftKeep(session, "human", 7, 4);
    session = draftKeep(session, "ai", 8, 2);
    session = draftKeep(session, "human", 9, 5);
    expect(session.phase).toBe("ai_draw");
    expect(session.draft.activeSide).toBe("ai");
    session = draftKeep(session, "ai", 10, 3);
    expect(session.phase).toBe("ai_draw");
    session = draftKeep(session, "ai", 11, 4);
    session = draftKeep(session, "ai", 12, 5);
    expect(session.phase).toBe("draft_complete");
  });
});

describe("battles", () => {
  it("creates five matchups from matching slots", () => {
    const session = startBattle(fullDraft());
    expect(session.debateRounds).toHaveLength(5);
    expect(session.debateRounds[0]?.matchup.human.id).toBe("c1");
    expect(session.debateRounds[0]?.matchup.ai.id).toBe("c2");
    expect(session.debateRounds[1]?.matchup.human.id).toBe("c3");
    expect(session.debateRounds[1]?.matchup.ai.id).toBe("c4");
  });

  it("selects an AI debater and requires agreement before completing a round", () => {
    let session = selectAIDebater(startBattle(fullDraft()), "nova");
    expect(session.phase).toBe("debate");
    expect(session.debateRounds[0]?.selectedAgentId).toBe("nova");

    session = appendDebateMessage(session, { side: "human", text: "My slot one has the better argument." });
    session = submitWinnerProposal(session, { proposedBy: "human", winner: "human" });
    session = respondToWinnerProposal(session, false);
    expect(session.phase).toBe("debate");
    expect(session.debateRounds[0]?.winner).toBeNull();

    session = submitWinnerProposal(session, { proposedBy: "ai", winner: "ai" });
    session = respondToWinnerProposal(session, true);
    expect(session.phase).toBe("round_complete");
    expect(session.score.ai).toBe(1);
  });

  it("plays every battle even after a side reaches three wins and completes after exactly five", () => {
    let session = startBattle(fullDraft());
    const winners: Side[] = ["human", "human", "human", "ai", "ai"];

    winners.forEach((winner, index) => {
      session = selectAIDebater(session, index % 2 === 0 ? "atlas" : "cipher");
      session = submitWinnerProposal(session, { proposedBy: "human", winner });
      session = respondToWinnerProposal(session, true);
      if (index < 4) {
        expect(session.phase).toBe("round_complete");
        session = advanceRound(session);
        expect(session.phase).toBe("debater_selection");
      }
    });

    expect(session.phase).toBe("game_complete");
    expect(session.score).toEqual({ human: 3, ai: 2 });
    expect(session.debateRounds.filter((round) => round.status === "complete")).toHaveLength(5);
  });

  it("rejects invalid battle transitions", () => {
    const session = createGameSession();
    expect(() => startBattle(session)).toThrow(/Cannot start battle/i);

    let battle = startBattle(fullDraft());
    expect(() => submitWinnerProposal(battle, { proposedBy: "human", winner: "human" })).toThrow(/Cannot submit/i);
    battle = selectAIDebater(battle, "echo");
    battle = submitWinnerProposal(battle, { proposedBy: "human", winner: "human" });
    expect(() => advanceRound(battle)).toThrow(/Cannot advance/i);
  });
});
