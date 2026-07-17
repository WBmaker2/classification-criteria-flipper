import type { SortableButton } from "../domain/types";

interface ButtonTokenProps {
  button: SortableButton;
  selected?: boolean;
  placed?: boolean;
  numbered?: number;
  compact?: boolean;
  labelSuffix?: string;
  onClick?: () => void;
}

export function ButtonToken({
  button,
  selected = false,
  placed = false,
  numbered,
  compact = false,
  labelSuffix = "",
  onClick,
}: ButtonTokenProps) {
  const className = [
    "button-token",
    `button-token--${button.attributes.color}`,
    `button-token--${button.attributes.shape}`,
    button.attributes.pattern === "striped" ? "button-token--striped" : "",
    selected ? "is-selected" : "",
    placed ? "is-placed" : "",
    compact ? "is-compact" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const holes = Number(button.attributes.holes);
  const content = (
    <>
      <span className={className} aria-hidden="true">
        <span className={`holes holes--${holes}`}>
          {Array.from({ length: holes }, (_, index) => (
            <i key={index} />
          ))}
        </span>
      </span>
      {numbered ? <span className="button-number">{numbered}</span> : null}
      <span className="button-name">{button.label}</span>
    </>
  );

  if (!onClick) return <span className="button-token-wrap">{content}</span>;
  return (
    <button
      type="button"
      className="button-token-wrap button-token-action"
      aria-label={`${button.accessibleName}${labelSuffix}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
