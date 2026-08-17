import type { GameHistoryEvent } from "@mdebator/shared";

export function ActivityFeed({ history }: { history: GameHistoryEvent[] }) {
  return (
    <aside className="activity-feed">
      <h2>Activity</h2>
      <div>
        {history.slice(-14).reverse().map((event) => (
          <p key={event.id}>
            <time>{new Date(event.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time>
            {event.summary}
          </p>
        ))}
      </div>
    </aside>
  );
}
