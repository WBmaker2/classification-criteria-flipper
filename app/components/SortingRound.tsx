import { BUTTONS } from "../content/classification-data";
import type { CriterionDefinition, Placement } from "../domain/types";
import { ButtonToken } from "./ButtonToken";

interface SortingRoundProps {
  roundLabel: string;
  criterion: CriterionDefinition;
  placements: readonly Placement[];
  selectedObjectId: string | null;
  onSelect: (objectId: string) => void;
  onPlace: (groupId: string) => void;
  onSubmit: () => void;
}

export function SortingRound({
  roundLabel,
  criterion,
  placements,
  selectedObjectId,
  onSelect,
  onPlace,
  onSubmit,
}: SortingRoundProps) {
  const placedByObject = new Map(placements.map((item) => [item.objectId, item.groupId]));
  const complete = placements.length === BUTTONS.length;
  return (
    <section className="sorting-stage" aria-labelledby="sorting-heading">
      <div className="lens-heading">
        <p>{roundLabel}</p>
        <h2 id="sorting-heading">지금은 {criterion.label}을 보고 나눠요.</h2>
        <span>{criterion.question}</span>
      </div>
      <div className="object-shelf" aria-label="같은 단추 여섯 개">
        {BUTTONS.map((button) => (
          <ButtonToken
            key={button.id}
            button={button}
            selected={selectedObjectId === button.id}
            placed={placedByObject.has(button.id)}
            onClick={() => onSelect(button.id)}
          />
        ))}
      </div>
      <div className="group-mat">
        {criterion.groups.map((group) => (
          <div className="group-tray" key={group.id}>
            <strong>{group.label} 무리</strong>
            <div className="tray-buttons" aria-label={`${group.label} 무리에 놓인 단추`}>
              {placements
                .filter((placement) => placement.groupId === group.id)
                .map((placement) => {
                  const button = BUTTONS.find((item) => item.id === placement.objectId)!;
                  return <ButtonToken key={button.id} button={button} compact />;
                })}
            </div>
            <button
              type="button"
              className="group-action"
              disabled={!selectedObjectId}
              aria-label={`${group.label} 무리에 놓기`}
              onClick={() => onPlace(group.id)}
            >
              여기에 놓기
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="primary-action" disabled={!complete} onClick={onSubmit}>
        {complete ? "개수 세기" : `${BUTTONS.length - placements.length}개 더 나누기`}
      </button>
    </section>
  );
}
