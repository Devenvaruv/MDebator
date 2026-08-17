import type { Character } from "@mdebator/shared";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function CharacterCard({ character, compact = false }: { character: Character | null; compact?: boolean }) {
  if (!character) {
    return (
      <div className={`character-card empty ${compact ? "compact" : ""}`}>
        <div className="avatar-fallback">?</div>
        <strong>Awaiting draw</strong>
        <span>No character revealed</span>
      </div>
    );
  }

  return (
    <article className={`character-card ${compact ? "compact" : ""}`}>
      {character.imageUrl ? (
        <div className="character-media">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={character.imageUrl} alt="" className="character-image" loading="lazy" referrerPolicy="no-referrer" />
        </div>
      ) : (
        <div className="character-media">
          <div className="avatar-fallback">{initials(character.name)}</div>
        </div>
      )}
      <div>
        <strong>{character.name}</strong>
        <span>{character.universe ?? character.source ?? "Unknown origin"}</span>
        {character.category ? <em>{character.category}</em> : null}
      </div>
      {!compact && character.description ? <p>{character.description}</p> : null}
    </article>
  );
}
