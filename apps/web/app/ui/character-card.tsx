import type { Character } from "@mdebator/shared";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function CharacterCard({
  character,
  compact = false,
  variant = "standard"
}: {
  character: Character | null;
  compact?: boolean;
  variant?: "standard" | "stage" | "battle";
}) {
  const className = `character-card ${variant === "stage" ? "stage-card" : ""} ${variant === "battle" ? "battle-card" : ""} ${compact ? "compact" : ""}`.trim();

  if (!character) {
    return (
      <div className={`${className} empty`}>
        <div className="avatar-fallback">?</div>
        <strong>Awaiting draw</strong>
        <span>No character revealed</span>
      </div>
    );
  }

  return (
    <article className={className}>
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
