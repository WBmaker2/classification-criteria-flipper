import { CRITERIA, CRITERION_ORDER } from "../content/classification-data";
import type { CriterionId } from "../domain/types";

interface CriterionChooserProps {
  firstCriterionId?: CriterionId | null;
  onChoose: (criterionId: CriterionId) => void;
}

const criterionMarks: Record<CriterionId, string> = {
  color: "빨강 · 파랑 · 노랑",
  shape: "○  □  △",
  holes: "2개 · 4개",
  pattern: "줄무늬 · 민무늬",
};

export function CriterionChooser({ firstCriterionId, onChoose }: CriterionChooserProps) {
  const secondRound = Boolean(firstCriterionId);
  return (
    <section className="choice-stage" aria-labelledby="criterion-heading">
      <div className="section-heading">
        <p>{secondRound ? "기준 뒤집기" : "첫 기준"}</p>
        <h2 id="criterion-heading">
          {secondRound ? "이번에는 무엇을 보고 나눌까요?" : "무엇을 보고 나눌까요?"}
        </h2>
        <span>
          {secondRound
            ? "단추의 모습은 그대로예요. 아직 쓰지 않은 기준을 골라요."
            : "네 기준 중 내가 고른 기준으로 시작해요."}
        </span>
      </div>
      <div className="criterion-grid">
        {CRITERION_ORDER.map((criterionId) => {
          const item = CRITERIA[criterionId];
          const used = criterionId === firstCriterionId;
          return (
            <button
              type="button"
              key={criterionId}
              className="criterion-card"
              disabled={used}
              aria-label={used ? `${item.label} 기준은 이미 사용했어요` : `${item.label} 기준 고르기`}
              onClick={() => onChoose(criterionId)}
            >
              <strong>{item.label}</strong>
              <span className="criterion-mark" aria-hidden="true">{criterionMarks[criterionId]}</span>
              <small>{used ? "첫 기준으로 사용함" : item.question}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
