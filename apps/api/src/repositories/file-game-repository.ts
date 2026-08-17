import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { GameSession } from "@mdebator/shared";
import type { GameRepository } from "./game-repository";

type Store = Record<string, GameSession>;

export class FileGameRepository implements GameRepository {
  private cache: Store | null = null;

  constructor(private readonly filePath: string) {}

  async create(session: GameSession): Promise<GameSession> {
    const store = await this.load();
    store[session.id] = session;
    await this.flush(store);
    return session;
  }

  async get(id: string): Promise<GameSession | null> {
    const store = await this.load();
    return store[id] ?? null;
  }

  async save(session: GameSession): Promise<GameSession> {
    const store = await this.load();
    store[session.id] = session;
    await this.flush(store);
    return session;
  }

  async delete(id: string): Promise<void> {
    const store = await this.load();
    delete store[id];
    await this.flush(store);
  }

  private async load(): Promise<Store> {
    if (this.cache) {
      return this.cache;
    }

    try {
      const raw = await readFile(this.filePath, "utf8");
      this.cache = JSON.parse(raw) as Store;
    } catch {
      this.cache = {};
    }
    return this.cache;
  }

  private async flush(store: Store): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(store, null, 2), "utf8");
  }
}
