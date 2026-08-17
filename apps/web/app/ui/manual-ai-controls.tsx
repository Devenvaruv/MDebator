"use client";

import { useState } from "react";
import { MessageSquare, Mic, Square, Vote } from "lucide-react";
import type { AgentId, GameSession, SlotNumber } from "@mdebator/shared";
import { availableSlots } from "../lib/api";

export function ManualAIControls({
  session,
  busy,
  onAgentMessage,
  onSpeaking,
  onDraftDecision,
  onSelectDebater,
  onAIWinnerProposal,
  onAIWinnerResponse,
  onAIMessage
}: {
  session: GameSession;
  busy: boolean;
  onAgentMessage: (agentId: AgentId, text: string) => void;
  onSpeaking: (agentId: AgentId | null) => void;
  onDraftDecision: (action: "keep" | "pass", slot?: SlotNumber) => void;
  onSelectDebater: (agentId: AgentId) => void;
  onAIWinnerProposal: (winner: "human" | "ai") => void;
  onAIWinnerResponse: (accepted: boolean) => void;
  onAIMessage: (text: string) => void;
}) {
  const [agentId, setAgentId] = useState<AgentId>("atlas");
  const [message, setMessage] = useState("");
  const [debateText, setDebateText] = useState("");
  const aiSlots = availableSlots(session, "ai");
  const activeRound = session.activeRoundIndex === null ? null : session.debateRounds[session.activeRoundIndex] ?? null;

  function submitMessage() {
    if (!message.trim()) return;
    onAgentMessage(agentId, message.trim());
    setMessage("");
  }

  function submitDebateMessage() {
    if (!debateText.trim()) return;
    onAIMessage(debateText.trim());
    setDebateText("");
  }

  return (
    <section className="dev-console">
      <header>
        <span>Manual AI Controller</span>
        <strong>DEV</strong>
      </header>
      <div className="control-grid">
        <label>
          Agent
          <select value={agentId} onChange={(event) => setAgentId(event.target.value as AgentId)}>
            {session.aiTeam.agents.map((agent) => (
              <option key={agent.id} value={agent.id}>{agent.name}</option>
            ))}
          </select>
        </label>
        <button onClick={() => onSpeaking(agentId)} disabled={busy}>
          <Mic size={16} />
          Speaking
        </button>
        <button onClick={() => onSpeaking(null)} disabled={busy}>
          <Square size={16} />
          Stop
        </button>
      </div>
      <div className="inline-form">
        <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Add agent deliberation message" />
        <button onClick={submitMessage} disabled={busy || !message.trim()}>
          <MessageSquare size={16} />
          Add
        </button>
      </div>
      {session.phase === "ai_deliberation" || session.phase === "ai_decision" ? (
        <div className="decision-bank">
          <button onClick={() => onDraftDecision("pass")} disabled={busy || session.teams.ai.passesRemaining === 0}>
            <Vote size={16} />
            AI Pass
          </button>
          {aiSlots.map((slot) => (
            <button key={slot} onClick={() => onDraftDecision("keep", slot)} disabled={busy} aria-label={`AI keep slot ${slot}`}>
              AI Keep #{slot}
            </button>
          ))}
        </div>
      ) : null}
      {session.phase === "debater_selection" ? (
        <div className="decision-bank">
          {session.aiTeam.agents.map((agent) => (
            <button key={agent.id} onClick={() => onSelectDebater(agent.id)} disabled={busy}>
              Select {agent.name}
            </button>
          ))}
        </div>
      ) : null}
      {(session.phase === "debate" || session.phase === "winner_negotiation") && activeRound?.selectedAgentId ? (
        <>
          <div className="inline-form">
            <input value={debateText} onChange={(event) => setDebateText(event.target.value)} placeholder="Selected AI debater says..." />
            <button onClick={submitDebateMessage} disabled={busy || !debateText.trim()}>
              <MessageSquare size={16} />
              Send
            </button>
          </div>
          <div className="decision-bank">
            <button onClick={() => onAIWinnerProposal("human")} disabled={busy}>AI Proposes Human</button>
            <button onClick={() => onAIWinnerProposal("ai")} disabled={busy}>AI Proposes AI</button>
            {activeRound.pendingProposal?.proposedBy === "human" ? (
              <>
                <button onClick={() => onAIWinnerResponse(true)} disabled={busy}>AI Agrees</button>
                <button onClick={() => onAIWinnerResponse(false)} disabled={busy}>AI Disagrees</button>
              </>
            ) : null}
          </div>
        </>
      ) : null}
    </section>
  );
}
