import type { Side, Team } from "@mdebator/shared";
import { slotNumbers } from "@mdebator/shared";

export function TeamPanel({ team, side, active }: { team: Team; side: Side; active: boolean }) {
  return (
    <section className={`team-panel ${side} ${active ? "active" : ""}`}>
      <header>
        <span>{side === "human" ? "Human Team" : "AI Team"}</span>
        <PassPips remaining={team.passesRemaining} />
      </header>
      <div className="slot-list">
        {slotNumbers.map((slot) => {
          const character = team.slots[slot];
          return (
            <div className={`team-slot ${character ? "locked" : ""}`} key={slot}>
              <b>#{slot}</b>
              <span>{character ? character.name : "EMPTY"}</span>
              {character ? <small>LOCKED</small> : <small>OPEN</small>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function PassPips({ remaining }: { remaining: number }) {
  return (
    <div className="pass-pips" aria-label={`${remaining} passes remaining`}>
      {[0, 1].map((index) => (
        <span className={index < remaining ? "filled" : ""} key={index} />
      ))}
    </div>
  );
}
