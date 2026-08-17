import type { AgentEvent, AgentId, GameSession } from "@mdebator/shared";

export function AIDeliberationPanel({ session, speakingAgent }: { session: GameSession; speakingAgent: AgentId | null }) {
  const messages = session.aiEvents.filter((event): event is Extract<AgentEvent, { type: "agent.speech.completed" | "agent.speech.partial" }> =>
    event.type === "agent.speech.completed" || event.type === "agent.speech.partial"
  );
  const teamDecision = [...session.aiEvents].reverse().find((event) => event.type === "agent.teamDecision");

  return (
    <section className="ai-discussion">
      <header>
        <h2>AI Team Discussion</h2>
        <div className="agent-row">
          {session.aiTeam.agents.map((agent) => (
            <span className={speakingAgent === agent.id ? "agent-chip speaking" : "agent-chip"} key={agent.id} style={{ "--agent-color": agent.color } as React.CSSProperties}>
              <i />
              {agent.name}
            </span>
          ))}
        </div>
      </header>
      <div className="transcript-stack">
        {messages.length === 0 ? <p className="muted">The four agents are ready to deliberate.</p> : null}
        {messages.slice(-8).map((event) => {
          const agent = session.aiTeam.agents.find((candidate) => candidate.id === event.agentId);
          return (
            <blockquote key={event.id} className={event.type === "agent.speech.partial" ? "partial" : ""}>
              <b>{agent?.name ?? event.agentId}</b>
              <span>{event.text}</span>
            </blockquote>
          );
        })}
      </div>
      {teamDecision?.type === "agent.teamDecision" ? (
        <div className="team-decision">
          <span>Team Decision</span>
          <strong>{teamDecision.action === "keep" ? `KEEP -> SLOT ${teamDecision.slot}` : "PASS"}</strong>
        </div>
      ) : null}
    </section>
  );
}
