import type { Character, GameResult, GameSession, Side, SlotNumber, Team } from "@mdebator/shared";
import { slotNumbers } from "@mdebator/shared";

export function occupiedCount(team: Team): number {
  return slotNumbers.filter((slot) => team.slots[slot] !== null).length;
}

export function isTeamComplete(team: Team): boolean {
  return occupiedCount(team) === slotNumbers.length;
}

export function availableSlots(team: Team): SlotNumber[] {
  return slotNumbers.filter((slot) => team.slots[slot] === null);
}

export function otherSide(side: Side): Side {
  return side === "human" ? "ai" : "human";
}

export function getSlotCharacter(session: GameSession, side: Side, slot: SlotNumber): Character {
  const character = session.teams[side].slots[slot];
  if (!character) {
    throw new Error(`${side} slot ${slot} is empty.`);
  }
  return character;
}

export function getActiveRound(session: GameSession) {
  if (session.activeRoundIndex === null) {
    return null;
  }
  return session.debateRounds[session.activeRoundIndex] ?? null;
}

export function getGameResult(session: GameSession): GameResult | null {
  const completeRounds = session.debateRounds.filter((round) => round.status === "complete" && round.winner);
  if (completeRounds.length !== 5) {
    return null;
  }

  return {
    score: session.score,
    winner: session.score.human === session.score.ai ? "tie" : session.score.human > session.score.ai ? "human" : "ai",
    rounds: completeRounds.map((round) => ({
      roundNumber: round.roundNumber,
      human: round.matchup.human,
      ai: round.matchup.ai,
      winner: round.winner as Side
    }))
  };
}
