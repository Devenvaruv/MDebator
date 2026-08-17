import type { Character, CharacterProvider } from "@mdebator/shared";
import { seedCharacters } from "./seed-characters";

export class LocalCharacterProvider implements CharacterProvider {
  constructor(private readonly characters: Character[] = seedCharacters) {}

  async getRandomCharacter(excludeIds: string[]): Promise<Character> {
    const excluded = new Set(excludeIds);
    const candidates = this.characters.filter((character) => !excluded.has(character.id));
    if (candidates.length === 0) {
      throw new Error("No unique development characters remain.");
    }
    const index = Math.floor(Math.random() * candidates.length);
    const selected = candidates[index];
    if (!selected) {
      throw new Error("Character provider failed to select a character.");
    }
    return selected;
  }

  async getCharacter(id: string): Promise<Character | null> {
    return this.characters.find((character) => character.id === id) ?? null;
  }

  get poolSize(): number {
    return this.characters.length;
  }
}
