import type {
  CriteriaMap,
  CriterionDefinition,
  CriterionId,
  SortableButton,
} from "../domain/types";

const criterion = (
  id: CriterionId,
  label: string,
  question: string,
  prompt: string,
  groups: CriterionDefinition["groups"],
): CriterionDefinition => ({ id, label, question, prompt, groups });

export const CRITERIA: CriteriaMap = {
  color: criterion("color", "색", "무슨 색인가요?", "색을 보고 나눠요.", [
    { id: "red", label: "빨간색", value: "red" },
    { id: "blue", label: "파란색", value: "blue" },
    { id: "yellow", label: "노란색", value: "yellow" },
  ]),
  shape: criterion(
    "shape",
    "모양",
    "어떤 모양인가요?",
    "모양을 보고 나눠요.",
    [
      { id: "circle", label: "동그라미", value: "circle" },
      { id: "square", label: "네모", value: "square" },
      { id: "triangle", label: "세모", value: "triangle" },
    ],
  ),
  holes: criterion(
    "holes",
    "구멍 수",
    "구멍이 몇 개인가요?",
    "구멍 수를 보고 나눠요.",
    [
      { id: "two-holes", label: "구멍 2개", value: "2" },
      { id: "four-holes", label: "구멍 4개", value: "4" },
    ],
  ),
  pattern: criterion(
    "pattern",
    "무늬",
    "무늬가 있나요?",
    "무늬를 보고 나눠요.",
    [
      { id: "striped", label: "줄무늬", value: "striped" },
      { id: "plain", label: "민무늬", value: "plain" },
    ],
  ),
};

export const CRITERION_ORDER: readonly CriterionId[] = [
  "color",
  "shape",
  "holes",
  "pattern",
];

export const BUTTONS: readonly SortableButton[] = [
  {
    id: "button-01",
    label: "빨간 동그라미 단추",
    accessibleName: "빨간색 동그라미, 구멍 2개, 줄무늬 단추",
    attributes: { color: "red", shape: "circle", holes: "2", pattern: "striped" },
  },
  {
    id: "button-02",
    label: "빨간 네모 단추",
    accessibleName: "빨간색 네모, 구멍 2개, 민무늬 단추",
    attributes: { color: "red", shape: "square", holes: "2", pattern: "plain" },
  },
  {
    id: "button-03",
    label: "빨간 세모 단추",
    accessibleName: "빨간색 세모, 구멍 4개, 줄무늬 단추",
    attributes: { color: "red", shape: "triangle", holes: "4", pattern: "striped" },
  },
  {
    id: "button-04",
    label: "파란 동그라미 단추",
    accessibleName: "파란색 동그라미, 구멍 4개, 민무늬 단추",
    attributes: { color: "blue", shape: "circle", holes: "4", pattern: "plain" },
  },
  {
    id: "button-05",
    label: "파란 네모 단추",
    accessibleName: "파란색 네모, 구멍 2개, 줄무늬 단추",
    attributes: { color: "blue", shape: "square", holes: "2", pattern: "striped" },
  },
  {
    id: "button-06",
    label: "노란 네모 단추",
    accessibleName: "노란색 네모, 구멍 2개, 민무늬 단추",
    attributes: { color: "yellow", shape: "square", holes: "2", pattern: "plain" },
  },
];
