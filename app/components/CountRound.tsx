import { BUTTONS } from "../content/classification-data";
import type { CriterionDefinition, Placement } from "../domain/types";
import { ButtonToken } from "./ButtonToken";

interface CountRoundProps {
  criterion: CriterionDefinition;
  placements: readonly Placement[];
  groupIndex: number;
  attempts: number;
  onAnswer: (count: number) => void;
}

export function CountRound({
  criterion,
  placements,
  groupIndex,
  attempts,
  onAnswer,
}: CountRoundProps) {
  const group = criterion.groups[groupIndex];
  const buttons = placements
    .filter((placement) => placement.groupId === group.id)
    .map((placement) => BUTTONS.find((item) => item.id === placement.objectId)!);
  return (
    <section className="count-stage" aria-labelledby="count-heading">
      <div className="section-heading">
        <p>{criterion.label} 기준 개수 세기</p>
      <h2 id="count-heading" data-phase-heading tabIndex={-1}>{group.label} 무리는 몇 개인가요?</h2>
      <span>무리: 같은 기준으로 모아 놓은 단추들이에요. 단추를 하나씩 짚어 보세요.</span>
      </div>
      <div className="counting-tray" aria-label={`${group.label} 무리의 단추`}>
        {buttons.map((button, index) => (
          <ButtonToken
            key={button.id}
            button={button}
            numbered={attempts >= 2 ? index + 1 : undefined}
          />
        ))}
      </div>
      <div className="number-choices" aria-label="개수 고르기">
        {Array.from({ length: 7 }, (_, count) => (
          <button type="button" key={count} onClick={() => onAnswer(count)}>
            {count}개
          </button>
        ))}
      </div>
      <p className="count-progress">{groupIndex + 1} / {criterion.groups.length} 무리</p>
    </section>
  );
}
