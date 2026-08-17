import type { GameSession } from "@mdebator/shared";

export interface GameRepository {
  create(session: GameSession): Promise<GameSession>;
  get(id: string): Promise<GameSession | null>;
  save(session: GameSession): Promise<GameSession>;
  delete(id: string): Promise<void>;
}
