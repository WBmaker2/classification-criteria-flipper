import type {
  ClassificationSnapshot,
  ComparisonResult,
  CriteriaMap,
  CriterionDefinition,
  CriterionId,
  Placement,
  SortableButton,
} from "./types";

export function getExpectedGroupId(
  button: SortableButton,
  criterion: CriterionDefinition,
): string {
  const value = button.attributes[criterion.id];
  const group = criterion.groups.find((candidate) => candidate.value === value);
  if (!group) {
    throw new Error(`${button.id}의 ${criterion.label} 무리를 찾을 수 없습니다.`);
  }
  return group.id;
}

export function countObjectsByGroup(
  placements: readonly Placement[],
  criterion: CriterionDefinition,
): Record<string, number> {
  const counts = Object.fromEntries(
    criterion.groups.map((group) => [group.id, 0]),
  ) as Record<string, number>;
  for (const placement of placements) {
    if (!(placement.groupId in counts)) {
      throw new Error(`알 수 없는 무리: ${placement.groupId}`);
    }
    counts[placement.groupId] += 1;
  }
  return counts;
}

export function compareSnapshots(
  first: ClassificationSnapshot,
  second: ClassificationSnapshot,
  buttons: readonly SortableButton[],
  criteria: CriteriaMap,
): ComparisonResult {
  if (first.criterionId === second.criterionId) {
    throw new Error("서로 다른 두 기준을 골라야 비교할 수 있습니다.");
  }

  const firstCriterion = criteria[first.criterionId];
  const secondCriterion = criteria[second.criterionId];
  const firstByObject = new Map(
    first.placements.map((placement) => [placement.objectId, placement.groupId]),
  );
  const secondByObject = new Map(
    second.placements.map((placement) => [placement.objectId, placement.groupId]),
  );
  const objectMoves = buttons.map((button) => {
    const firstGroupId = firstByObject.get(button.id);
    const secondGroupId = secondByObject.get(button.id);
    if (!firstGroupId || !secondGroupId) {
      throw new Error(`${button.id}의 분류 결과가 빠졌습니다.`);
    }
    return { objectId: button.id, firstGroupId, secondGroupId };
  });

  const firstCounts = firstCriterion.groups
    .map((group) => first.studentCounts[group.id])
    .sort();
  const secondCounts = secondCriterion.groups
    .map((group) => second.studentCounts[group.id])
    .sort();

  let summaryKind: ComparisonResult["summaryKind"];
  if (firstCriterion.groups.length !== secondCriterion.groups.length) {
    summaryKind = "different-groups";
  } else if (firstCounts.join(",") !== secondCounts.join(",")) {
    summaryKind = "different-counts";
  } else {
    summaryKind = "same-counts-different-members";
  }

  return {
    first,
    second,
    objectMoves,
    firstCriterion,
    secondCriterion,
    buttons,
    summaryKind,
  };
}

export function buildComparisonSummary(comparison: ComparisonResult): string {
  if (comparison.summaryKind === "different-groups") {
    return `기준을 바꾸니 무리가 ${comparison.firstCriterion.groups.length}개에서 ${comparison.secondCriterion.groups.length}개로 달라졌어요.`;
  }
  if (comparison.summaryKind === "different-counts") {
    return "무리 수는 같지만 무리마다 들어 있는 단추 개수가 달라졌어요.";
  }
  return "무리별 개수는 비슷해도 들어 있는 단추가 달라요.";
}

function partitionSignature(
  buttons: readonly SortableButton[],
  criterionId: CriterionId,
): string {
  return buttons
    .map((left) =>
      buttons
        .map((right) =>
          left.attributes[criterionId] === right.attributes[criterionId] ? "1" : "0",
        )
        .join(""),
    )
    .join("|");
}

export function validateClassificationPack(
  buttons: readonly SortableButton[],
  criteria: CriteriaMap,
): string[] {
  const errors: string[] = [];
  if (buttons.length !== 6) errors.push("단추는 정확히 6개여야 합니다.");
  if (Object.keys(criteria).length !== 4) errors.push("기준은 정확히 4개여야 합니다.");
  if (new Set(buttons.map((button) => button.id)).size !== buttons.length) {
    errors.push("단추 ID는 서로 달라야 합니다.");
  }

  for (const button of buttons) {
    for (const criterion of Object.values(criteria)) {
      try {
        getExpectedGroupId(button, criterion);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
      }
    }
  }

  const ids = Object.keys(criteria) as CriterionId[];
  for (let first = 0; first < ids.length; first += 1) {
    for (let second = first + 1; second < ids.length; second += 1) {
      if (
        partitionSignature(buttons, ids[first]) ===
        partitionSignature(buttons, ids[second])
      ) {
        errors.push(`${ids[first]}과 ${ids[second]}의 나뉨이 같습니다.`);
      }
    }
  }
  return errors;
}
