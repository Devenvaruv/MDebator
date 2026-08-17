export class GameRuleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GameRuleError";
  }
}

export function invariant(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new GameRuleError(message);
  }
}
