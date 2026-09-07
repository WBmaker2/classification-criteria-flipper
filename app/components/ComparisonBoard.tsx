import { CRITERIA } from "../content/classification-data";
import {
  buildComparisonSummary,
  compareSnapshots,
} from "../domain/classification";
import type { ClassificationSnapshot } from "../domain/types";
import { BUTTONS } from "../content/classification-data";
import { ButtonToken } from "./ButtonToken";

interface ComparisonBoardProps {
  first: ClassificationSnapshot;
  second: ClassificationSnapshot;
  focusedObjectId: string | null;
  onFocusObject: (objectId: string) => void;
  onContinue?: () => void;
}

function SnapshotBoard({
  snapshot,
  title,
  focusedObjectId,
}: {
  snapshot: ClassificationSnapshot;
  title: string;
  focusedObjectId: string | null;
}) {
  const criterion = CRITERIA[snapshot.criterionId];
  return (
    <article className="snapshot-board">
      <p>{title}</p>
      <h3>{criterion.label}</h3>
      <span>{criterion.question}</span>
      <div className="snapshot-groups">
        {criterion.groups.map((group) => (
          <div className="snapshot-group" key={group.id}>
            <div>
              <strong>{group.label}</strong>
              <b>{snapshot.studentCounts[group.id]}개</b>
            </div>
            <div className="snapshot-buttons">
              {snapshot.placements
                .filter((placement) => placement.groupId === group.id)
                .map((placement) => {
                  const button = BUTTONS.find((item) => item.id === placement.objectId)!;
                  return (
                    <span
                      key={button.id}
                      className={focusedObjectId === button.id ? "focused-token" : ""}
                    >
                      <ButtonToken button={button} compact />
                    </span>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export function ComparisonBoard({
  first,
  second,
  focusedObjectId,
  onFocusObject,
  onContinue,
}: ComparisonBoardProps) {
  const comparison = compareSnapshots(first, second, BUTTONS, CRITERIA);
  const focusedButton = BUTTONS.find((button) => button.id === focusedObjectId);
  const move = comparison.objectMoves.find((item) => item.objectId === focusedObjectId);
  const firstGroup = comparison.firstCriterion.groups.find(
    (group) => group.id === move?.firstGroupId,
  );
  const secondGroup = comparison.secondCriterion.groups.find(
    (group) => group.id === move?.secondGroupId,
  );

  return (
    <section className="comparison-stage" aria-labelledby="comparison-heading">
      <div className="section-heading">
        <p>비교</p>
        <h2 id="comparison-heading" data-phase-heading tabIndex={-1}>두 기준을 나란히 비교해요</h2>
        <span>{buildComparisonSummary(comparison)}</span>
      </div>
      <div className="comparison-summary" aria-label="비교하는 기준">
        <strong>첫 기준: {comparison.firstCriterion.label}</strong>
        <span aria-hidden="true">↔</span>
        <strong>뒤집은 기준: {comparison.secondCriterion.label}</strong>
      </div>
      <div className="snapshot-pair">
        <SnapshotBoard
          snapshot={first}
          title="첫 기준"
          focusedObjectId={focusedObjectId}
        />
        <SnapshotBoard
          snapshot={second}
          title="뒤집은 기준"
          focusedObjectId={focusedObjectId}
        />
      </div>
      <div className="follow-object">
        <h3>단추 하나 따라가기</h3>
        <div className="follow-buttons">
          {BUTTONS.map((button) => (
            <ButtonToken
              key={button.id}
              button={button}
              compact
              selected={button.id === focusedObjectId}
              labelSuffix=" 따라가기"
              onClick={() => onFocusObject(button.id)}
            />
          ))}
        </div>
        {focusedButton && firstGroup && secondGroup ? (
          <p className="move-sentence">
            이 단추는 {comparison.firstCriterion.label}으로 나누면 {firstGroup.label} 무리,
            {" "}{comparison.secondCriterion.label}으로 나누면 {secondGroup.label} 무리예요.
          </p>
        ) : (
          <p className="move-sentence is-muted">궁금한 단추를 하나 골라 보세요.</p>
        )}
      </div>
      {onContinue ? (
        <button
          type="button"
          className="primary-action"
          disabled={!focusedObjectId}
          onClick={onContinue}
        >
          결과 말하기
        </button>
      ) : null}
    </section>
  );
}
