export type CriterionId = "color" | "shape" | "holes" | "pattern";

export interface GroupDefinition {
  id: string;
  label: string;
  value: string;
}

export interface CriterionDefinition {
  id: CriterionId;
  label: string;
  question: string;
  prompt: string;
  groups: readonly GroupDefinition[];
}

export interface SortableButton {
  id: string;
  label: string;
  accessibleName: string;
  attributes: Record<CriterionId, string>;
}

export interface Placement {
  objectId: string;
  groupId: string;
}

export interface ClassificationSnapshot {
  criterionId: CriterionId;
  placements: readonly Placement[];
  studentCounts: Readonly<Record<string, number>>;
}

export interface ObjectMove {
  objectId: string;
  firstGroupId: string;
  secondGroupId: string;
}

export interface ComparisonResult {
  first: ClassificationSnapshot;
  second: ClassificationSnapshot;
  objectMoves: readonly ObjectMove[];
  firstCriterion: CriterionDefinition;
  secondCriterion: CriterionDefinition;
  buttons: readonly SortableButton[];
  summaryKind:
    | "different-groups"
    | "different-counts"
    | "same-counts-different-members";
}

export type CriteriaMap = Record<CriterionId, CriterionDefinition>;
