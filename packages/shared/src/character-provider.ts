import type { Character } from "./domain";

export interface CharacterProvider {
  getRandomCharacter(excludeIds: string[]): Promise<Character>;
  getCharacter(id: string): Promise<Character | null>;
}
