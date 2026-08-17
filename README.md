# MDebator

MDebator is a 1v1 character drafting and debate game. The human drafts five locked characters against an AI team made of four future voice agents, then debates five slot-based matchups until both sides agree on each winner.

## Rules

- Human starts the draft.
- Each side drafts exactly five characters into slots `1` through `5`.
- Each side has exactly two passes.
- Kept characters must be assigned immediately to an empty slot.
- Assigned characters can never be moved.
- Passed and locked characters cannot be drawn again in the same game.
- The battle phase plays all five slot matchups, even if a side reaches three wins early.
- A round only resolves when the human and AI agree on the winner.

## Run

```bash
npm install
npm run dev
```

Open the web app printed by Next.js. New games use URLs like `/game/<id>`. The current game lives in memory while the Next.js server is running.

Useful commands:

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

## Manual AI mode

The real four-agent voice system is not integrated yet. Use `?dev=1` or `NEXT_PUBLIC_DEV_CONTROLS=1` to show manual AI controls:

- draw for the AI turn
- submit AI draft decisions
- select the AI debater
- resolve battle winners

## Architecture

```mermaid
flowchart LR
  Web[Next.js game UI] --> API[Next.js API route handlers]
  API --> Session[Single in-memory game session]
  API --> Characters[Shared character seed]
  API --> Engine[Pure game engine]
  API --> AI[AITeamController adapter boundary]
  Engine --> Shared[Shared domain types]
```

- `packages/shared`: domain contracts, API schemas, character seed data, AI controller interfaces, agent events, voice/audio adapter interfaces.
- `packages/game-engine`: pure TypeScript game rules and transition validation.
- `apps/web`: Next.js UI plus authoritative API route handlers, a single in-memory game session, manual AI controls, drafting, battle resolution, and final score screens.

## Future integration points

- `AITeamController` in `packages/shared/src/ai-controller.ts` is where voice/LLM orchestration plugs in.
- `AgentEvent` in `packages/shared/src/agent-events.ts` is the realtime event contract consumed by the UI.
- `CharacterProvider` in `packages/shared/src/character-provider.ts` can be replaced by a large external character dataset/API.
- `AgentAudioPlayer` and `HumanVoiceInput` in `packages/shared/src/voice.ts` isolate future TTS/STT/audio streaming.
