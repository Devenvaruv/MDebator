"use client";

import type { AgentId, GameSession, Side } from "@mdebator/shared";
import { AI_BATTLE_PROMPT } from "../lib/ai-prompts";
import { activeRound } from "../lib/api";
import { CharacterCard } from "./character-card";
import { CopyPromptText } from "./copy-prompt-text";

export function BattleArena({
  session,
  busy,
  onSelectDebater,
  onResolveWinner,
  onAdvanceRound,
  onNewGame
}: {
  session: GameSession;
  busy: boolean;
  onSelectDebater: (agentId: AgentId) => void;
  onResolveWinner: (winner: Side) => void;
  onAdvanceRound: () => void;
  onNewGame: () => void;
}) {
  const round = activeRound(session);

  if (session.phase === "draft_complete") {
    return null;
  }

  if (session.phase === "game_complete") {
    const winner = session.score.human === session.score.ai ? "TIE" : session.score.human > session.score.ai ? "HUMAN WINS" : "AI WINS";
    return (
      <section className="final-screen battle-final" data-testid="phase-game_complete">
        <h2>Final Score</h2>
        <div className="scoreboard huge">
          <span>Human {session.score.human}</span>
          <strong>{winner}</strong>
          <span>AI {session.score.ai}</span>
        </div>
        <div className="result-list">
          {session.debateRounds.map((item) => (
            <p key={item.roundNumber}>
              <b>{item.roundNumber}</b>
              <span>{item.matchup.human.name}</span>
              <strong>{item.winner === "human" ? "WIN" : "LOSS"}</strong>
              <span>{item.matchup.ai.name}</span>
            </p>
          ))}
        </div>
        <button className="primary-action" onClick={onNewGame} disabled={busy}>New Game</button>
      </section>
    );
  }

  if (!round) {
    return null;
  }

  const selectedAgent = session.aiTeam.agents.find((agent) => agent.id === round.selectedAgentId);

  if (session.phase === "debater_selection") {
    return (
      <section className="battle-screen debater-screen" data-testid="phase-debater_selection">
        <RoundHeader session={session} />
        <div className="vs-board">
          <div className="combatant human">
            <span>Human Combatant</span>
            <CharacterCard character={round.matchup.human} variant="battle" />
          </div>
          <div className="versus">VS</div>
          <div className="combatant ai">
            <CopyPromptText prompt={AI_BATTLE_PROMPT} label="Copy AI battle prompt from AI combatant">
              AI Combatant
            </CopyPromptText>
            <CharacterCard character={round.matchup.ai} variant="battle" />
          </div>
        </div>
        <div className="debater-selection">
          <CopyPromptText prompt={AI_BATTLE_PROMPT} label="Copy AI battle prompt">
            AI Team Selecting Debater
          </CopyPromptText>
          <div>
            {session.aiTeam.agents.map((agent) => (
              <button className="agent-badge" key={agent.id} onClick={() => onSelectDebater(agent.id)} disabled={busy} style={{ "--agent-color": agent.color } as React.CSSProperties}>
                Select {agent.name}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (session.phase === "round_complete") {
    return (
      <section className="round-complete battle-summary" data-testid="phase-round_complete">
        <RoundHeader session={session} />
        <div className="round-result">
          <span>Round Complete</span>
          <h2>{round.winner === "human" ? round.matchup.human.name : round.matchup.ai.name}</h2>
          <p>takes the point.</p>
        </div>
        <div className="scoreboard">
          <span>Human {session.score.human}</span>
          <span>AI {session.score.ai}</span>
        </div>
        <button className="primary-action" onClick={onAdvanceRound} disabled={busy}>Next Round</button>
      </section>
    );
  }

  return (
    <section className={`battle-screen battle-${session.phase}`} data-testid={`phase-${session.phase}`}>
      <RoundHeader session={session} />
      <div className="vs-board">
        <div className="combatant human">
          <span>Human Combatant</span>
          <CharacterCard character={round.matchup.human} variant="battle" />
        </div>
        <div className="versus">VS</div>
        <div className="combatant ai">
          <CopyPromptText prompt={AI_BATTLE_PROMPT} label="Copy AI battle prompt from AI combatant">
            AI Combatant
          </CopyPromptText>
          <CharacterCard character={round.matchup.ai} variant="battle" />
        </div>
      </div>
      <div className="representative">
        <span>AI Representative</span>
        <strong>{selectedAgent?.name ?? "Pending"}</strong>
      </div>
      <div className="winner-choice">
        <button className="winner-button human-win" onClick={() => onResolveWinner("human")} disabled={busy}>
          {round.matchup.human.name} won
        </button>
        <button className="winner-button ai-win" onClick={() => onResolveWinner("ai")} disabled={busy}>
          {round.matchup.ai.name} won
        </button>
      </div>
    </section>
  );
}

function RoundHeader({ session }: { session: GameSession }) {
  const round = activeRound(session);
  return (
    <header className="battle-header">
      <span>Battle Phase</span>
      <strong>Round {round?.roundNumber ?? 1} of 5</strong>
      <div className="scoreboard">
        <span>Human {session.score.human}</span>
        <span>AI {session.score.ai}</span>
      </div>
    </header>
  );
}
