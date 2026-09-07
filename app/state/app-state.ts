import type {
  ClassificationSnapshot,
  CriterionId,
  Placement,
} from "../domain/types";

export type AppPhase =
  | "start"
  | "choose-first"
  | "sort-first"
  | "count-first"
  | "choose-second"
  | "sort-second"
  | "count-second"
  | "compare"
  | "result"
  | "summary";

export interface AppState {
  phase: AppPhase;
  firstCriterionId: CriterionId | null;
  secondCriterionId: CriterionId | null;
  selectedObjectId: string | null;
  placements: readonly Placement[];
  countGroupIndex: number;
  countAttempts: number;
  studentCounts: Readonly<Record<string, number>>;
  firstSnapshot: ClassificationSnapshot | null;
  secondSnapshot: ClassificationSnapshot | null;
  focusedObjectId: string | null;
  feedback: string;
}

export const initialAppState: AppState = {
  phase: "start",
  firstCriterionId: null,
  secondCriterionId: null,
  selectedObjectId: null,
  placements: [],
  countGroupIndex: 0,
  countAttempts: 0,
  studentCounts: {},
  firstSnapshot: null,
  secondSnapshot: null,
  focusedObjectId: null,
  feedback: "",
};

export type AppAction =
  | { type: "START" }
  | { type: "CHOOSE_CRITERION"; criterionId: CriterionId }
  | { type: "SELECT_OBJECT"; objectId: string }
  | { type: "PLACE_OBJECT"; groupId: string }
  | { type: "SUBMIT_SORT" }
  | { type: "ANSWER_COUNT"; count: number }
  | { type: "FOCUS_OBJECT"; objectId: string }
  | { type: "OPEN_RESULT" }
  | { type: "BACK_TO_COMPARE" }
  | { type: "ANSWER_CONCLUSION"; correct: boolean }
  | { type: "RESET" };
