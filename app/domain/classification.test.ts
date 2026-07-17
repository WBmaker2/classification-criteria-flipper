import { describe, expect, it } from "vitest";
import { BUTTONS, CRITERIA } from "../content/classification-data";
import {
  buildComparisonSummary,
  compareSnapshots,
  countObjectsByGroup,
  getExpectedGroupId,
  validateClassificationPack,
} from "./classification";
import type { ClassificationSnapshot, CriterionId } from "./types";

const expectedCounts: Record<CriterionId, number[]> = {
  color: [3, 2, 1],
  shape: [2, 3, 1],
  holes: [4, 2],
  pattern: [3, 3],
};

function snapshotFor(criterionId: CriterionId): ClassificationSnapshot {
  const placements = BUTTONS.map((button) => ({
    objectId: button.id,
    groupId: getExpectedGroupId(button, CRITERIA[criterionId]),
  }));

  return {
    criterionId,
    placements,
    studentCounts: countObjectsByGroup(placements, CRITERIA[criterionId]),
  };
}

describe("classification domain", () => {
  it.each(Object.keys(expectedCounts) as CriterionId[])(
    "%s 기준에서 기획한 개수를 계산한다",
    (criterionId) => {
      const criterion = CRITERIA[criterionId];
      const counts = countObjectsByGroup(
        snapshotFor(criterionId).placements,
        criterion,
      );

      expect(criterion.groups.map((group) => counts[group.id])).toEqual(
        expectedCounts[criterionId],
      );
    },
  );

  it("모든 사물이 네 기준에서 정확히 한 무리에 들어가는지 검증한다", () => {
    expect(validateClassificationPack(BUTTONS, CRITERIA)).toEqual([]);
  });

  it("색과 모양 결과는 개수 배열이 비슷해도 구성원이 다르다고 설명한다", () => {
    const comparison = compareSnapshots(
      snapshotFor("color"),
      snapshotFor("shape"),
      BUTTONS,
      CRITERIA,
    );

    expect(comparison.summaryKind).toBe("same-counts-different-members");
    expect(buildComparisonSummary(comparison)).toContain(
      "개수는 비슷해도 들어 있는 단추가 달라요",
    );
  });

  it("서로 같은 기준 두 개는 비교하지 못하게 한다", () => {
    expect(() =>
      compareSnapshots(
        snapshotFor("color"),
        snapshotFor("color"),
        BUTTONS,
        CRITERIA,
      ),
    ).toThrow("서로 다른 두 기준");
  });
});
