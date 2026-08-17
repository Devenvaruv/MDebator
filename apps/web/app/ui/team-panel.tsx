"use client";

import type { Side, Team } from "@mdebator/shared";
import { slotNumbers } from "@mdebator/shared";
import { AI_DRAFT_PROMPT } from "../lib/ai-prompts";
import { CopyPromptText } from "./copy-prompt-text";

export function TeamPanel({ team, side, active }: { team: Team; side: Side; active: boolean }) {
  const label = side === "human" ? "Human Team" : "AI Team";

  return (
    <section className={`team-panel ${side} ${active ? "active" : ""}`} aria-label={`${label} roster`}>
      <header className="team-panel-header">
        <div>
          {side === "ai" ? (
            <CopyPromptText prompt={AI_DRAFT_PROMPT} label="Copy AI draft prompt">
              {label}
            </CopyPromptText>
          ) : (
            <span>{label}</span>
          )}
          <strong>{active ? "On the clock" : "Bench"}</strong>
        </div>
        <PassPips remaining={team.passesRemaining} />
      </header>
      <div className="slot-list">
        {slotNumbers.map((slot) => {
          const character = team.slots[slot];
          return (
            <div className={`team-slot ${character ? "locked" : ""}`} key={slot}>
              <b>{String(slot).padStart(2, "0")}</b>
              <div className="slot-portrait" aria-hidden="true">
                {character ? (
                  character.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={character.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{initials(character.name)}</span>
                  )
                ) : (
                  <span />
                )}
              </div>
              <div className="slot-copy">
                <span>{character ? character.name : "Empty"}</span>
                <small>{character ? "Locked" : "Open"}</small>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function PassPips({ remaining }: { remaining: number }) {
  return (
    <div className="pass-pips" aria-label={`${remaining} passes remaining`} title={`${remaining} passes remaining`}>
      {[0, 1].map((index) => (
        <span className={index < remaining ? "filled" : "spent"} key={index} />
      ))}
    </div>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
