import { BUTTONS, CRITERIA } from "../content/classification-data";
import { countObjectsByGroup, getExpectedGroupId } from "../domain/classification";
import type { ClassificationSnapshot, CriterionId } from "../domain/types";
import { initialAppState, type AppAction, type AppState } from "./app-state";

function currentCriterionId(state: AppState): CriterionId | null {
  return state.phase.includes("first")
    ? state.firstCriterionId
    : state.secondCriterionId;
}

function snapshot(
  state: AppState,
  criterionId: CriterionId,
  studentCounts: Readonly<Record<string, number>>,
): ClassificationSnapshot {
  return { criterionId, placements: state.placements, studentCounts };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "START":
      return { ...state, phase: "choose-first", feedback: "첫 기준을 골라 보세요." };
    case "CHOOSE_CRITERION": {
      if (state.phase === "choose-first") {
        return {
          ...state,
          phase: "sort-first",
          firstCriterionId: action.criterionId,
          placements: [],
          feedback: `${CRITERIA[action.criterionId].prompt} 단추 하나를 고르세요.`,
        };
      }
      if (
        state.phase === "choose-second" &&
        action.criterionId !== state.firstCriterionId
      ) {
        return {
          ...state,
          phase: "sort-second",
          secondCriterionId: action.criterionId,
          placements: [],
          studentCounts: {},
          countGroupIndex: 0,
          feedback: `${CRITERIA[action.criterionId].prompt} 같은 단추를 다시 나눠요.`,
        };
      }
      return state;
    }
    case "SELECT_OBJECT": {
      const criterionId = currentCriterionId(state);
      const button = BUTTONS.find((item) => item.id === action.objectId);
      return criterionId && button
        ? {
            ...state,
            selectedObjectId: action.objectId,
            feedback: `${button.label}를 골랐어요. ${CRITERIA[criterionId].prompt} 아래 무리를 골라 보세요.`,
          }
        : state;
    }
    case "PLACE_OBJECT": {
      const criterionId = currentCriterionId(state);
      const button = BUTTONS.find((item) => item.id === state.selectedObjectId);
      if (!criterionId || !button) return state;
      const criterion = CRITERIA[criterionId];
      const expectedGroupId = getExpectedGroupId(button, criterion);
      const expectedGroup = criterion.groups.find((group) => group.id === expectedGroupId)!;
      if (expectedGroupId !== action.groupId) {
        return {
          ...state,
          feedback: `지금 기준은 ${criterion.label}이에요. 이 단추는 ${expectedGroup.label}이에요. ${expectedGroup.label} 무리를 찾아보세요.`,
        };
      }
      const nextPlacements = state.placements.filter(
        (placement) => placement.objectId !== button.id,
      );
      nextPlacements.push({ objectId: button.id, groupId: action.groupId });
      return {
        ...state,
        placements: nextPlacements,
        selectedObjectId: null,
        feedback: `${button.label}를 ${expectedGroup.label} 무리에 놓았어요.`,
      };
    }
    case "SUBMIT_SORT":
      if (state.placements.length !== BUTTONS.length) return state;
      return {
        ...state,
        phase: state.phase === "sort-first" ? "count-first" : "count-second",
        countGroupIndex: 0,
        countAttempts: 0,
        studentCounts: {},
        feedback: "단추를 하나씩 짚어 세어 보세요.",
      };
    case "ANSWER_COUNT": {
      const criterionId = currentCriterionId(state);
      if (!criterionId) return state;
      const criterion = CRITERIA[criterionId];
      const group = criterion.groups[state.countGroupIndex];
      const expected = countObjectsByGroup(state.placements, criterion)[group.id];
      if (action.count !== expected) {
        return {
          ...state,
          countAttempts: state.countAttempts + 1,
          feedback: "단추를 하나씩 짚어 세어 볼까요?",
        };
      }
      const studentCounts = { ...state.studentCounts, [group.id]: action.count };
      const isLastGroup = state.countGroupIndex === criterion.groups.length - 1;
      if (!isLastGroup) {
        return {
          ...state,
          studentCounts,
          countGroupIndex: state.countGroupIndex + 1,
          countAttempts: 0,
          feedback: "잘 세었어요. 다음 무리도 세어 보세요.",
        };
      }
      const completedSnapshot = snapshot(state, criterionId, studentCounts);
      if (state.phase === "count-first") {
        return {
          ...state,
          phase: "choose-second",
          firstSnapshot: completedSnapshot,
          studentCounts: {},
          countGroupIndex: 0,
          feedback: "단추는 그대로예요. 이제 다른 기준을 골라 보세요.",
        };
      }
      return {
        ...state,
        phase: "compare",
        secondSnapshot: completedSnapshot,
        focusedObjectId: null,
        feedback: "단추 하나를 골라 두 무리를 따라가 보세요.",
      };
    }
    case "FOCUS_OBJECT":
      return { ...state, focusedObjectId: action.objectId, feedback: "" };
    case "OPEN_RESULT":
      return { ...state, phase: "result", feedback: "알맞은 결론을 골라 보세요." };
    case "BACK_TO_COMPARE":
      return state.firstSnapshot && state.secondSnapshot
        ? { ...state, phase: "compare", feedback: "두 분류판을 다시 살펴보고 단추를 골라 보세요." }
        : state;
    case "ANSWER_CONCLUSION":
      return action.correct
        ? { ...state, phase: "summary", feedback: "" }
        : {
            ...state,
            feedback: "단추는 바뀌지 않았어요. 두 기준에서 들어간 무리를 다시 살펴보세요.",
          };
    case "RESET":
      return initialAppState;
    default:
      return state;
  }
}
