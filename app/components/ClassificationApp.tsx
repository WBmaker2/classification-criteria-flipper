"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { BUTTONS, CRITERIA } from "../content/classification-data";
import { appReducer } from "../state/app-reducer";
import { initialAppState } from "../state/app-state";
import { ButtonToken } from "./ButtonToken";
import { ComparisonBoard } from "./ComparisonBoard";
import { CountRound } from "./CountRound";
import { CriterionChooser } from "./CriterionChooser";
import { SortingRound } from "./SortingRound";
import { UpdateHistoryDialog } from "./UpdateHistoryDialog";

const conclusions = [
  "기준이 바뀌면 같은 사물도 다른 무리에 들어갈 수 있어요.",
  "기준이 바뀌면 사물의 모양도 바뀌어요.",
  "어떤 기준이든 모든 무리의 개수는 같아요.",
] as const;

export function ClassificationApp() {
  const [state, dispatch] = useReducer(appReducer, initialAppState);
  const [historyOpen, setHistoryOpen] = useState(false);
  const historyTriggerRef = useRef<HTMLButtonElement>(null);
  const previousPhase = useRef(`${state.phase}:${state.countGroupIndex}`);

  useEffect(() => {
    const phaseKey = `${state.phase}:${state.countGroupIndex}`;
    if (previousPhase.current !== phaseKey) {
      const frame = requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>("[data-phase-heading]");
        heading?.focus({ preventScroll: true });
        if (typeof heading?.scrollIntoView === "function") {
          heading.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        }
      });
      previousPhase.current = phaseKey;
      return () => cancelAnimationFrame(frame);
    }
  }, [state.phase, state.countGroupIndex]);

  const closeHistory = () => {
    setHistoryOpen(false);
    requestAnimationFrame(() => historyTriggerRef.current?.focus());
  };
  const firstCriterion = state.firstCriterionId
    ? CRITERIA[state.firstCriterionId]
    : null;
  const secondCriterion = state.secondCriterionId
    ? CRITERIA[state.secondCriterionId]
    : null;
  const progress = state.phase === "start" || state.phase === "choose-first" || state.phase === "sort-first" || state.phase === "count-first"
    ? 0
    : state.phase === "choose-second" || state.phase === "sort-second" || state.phase === "count-second"
      ? 1
      : state.phase === "compare"
        ? 2
        : 3;

  return (
    <main className="app-shell">
      <header className="app-header">
        <a href="#activity" className="brand" aria-label="분류 기준 뒤집개 활동으로 이동">
          <span className="brand-mark" aria-hidden="true">↻</span>
          <span>분류 기준 뒤집개</span>
        </a>
        <button
          type="button"
          ref={historyTriggerRef}
          className="history-button"
          onClick={() => setHistoryOpen(true)}
        >
          업데이트 내역
        </button>
      </header>

      <div id="activity" className="activity-card">
        {state.phase === "start" ? (
          <section className="start-stage" aria-labelledby="start-heading">
            <div className="start-copy">
              <h1 id="start-heading" data-phase-heading tabIndex={-1}>단추는 그대로, 보는 기준만 뒤집어요!</h1>
              <span>
                같은 단추 여섯 개를 두 가지 기준으로 직접 나누고, 무리가 어떻게 달라지는지 찾아봐요.
              </span>
              <button type="button" className="primary-action" onClick={() => dispatch({ type: "START" })}>
                시작하기
              </button>
              <small>이름이나 사진을 입력하지 않고, 활동 내용도 저장하지 않아요.</small>
            </div>
            <div className="start-buttons" aria-label="활동에 쓰는 같은 단추 여섯 개">
              {BUTTONS.map((button) => <ButtonToken key={button.id} button={button} />)}
            </div>
          </section>
        ) : null}

        {state.phase === "choose-first" ? (
          <CriterionChooser onChoose={(criterionId) => dispatch({ type: "CHOOSE_CRITERION", criterionId })} />
        ) : null}
        {state.phase === "choose-second" ? (
          <CriterionChooser
            firstCriterionId={state.firstCriterionId}
            onChoose={(criterionId) => dispatch({ type: "CHOOSE_CRITERION", criterionId })}
          />
        ) : null}

        {state.phase === "sort-first" && firstCriterion ? (
          <SortingRound
            roundLabel="첫 기준"
            criterion={firstCriterion}
            placements={state.placements}
            selectedObjectId={state.selectedObjectId}
            onSelect={(objectId) => dispatch({ type: "SELECT_OBJECT", objectId })}
            onPlace={(groupId) => dispatch({ type: "PLACE_OBJECT", groupId })}
            onSubmit={() => dispatch({ type: "SUBMIT_SORT" })}
            feedback={state.feedback}
          />
        ) : null}
        {state.phase === "sort-second" && secondCriterion ? (
          <SortingRound
            roundLabel="뒤집은 기준"
            criterion={secondCriterion}
            placements={state.placements}
            selectedObjectId={state.selectedObjectId}
            onSelect={(objectId) => dispatch({ type: "SELECT_OBJECT", objectId })}
            onPlace={(groupId) => dispatch({ type: "PLACE_OBJECT", groupId })}
            onSubmit={() => dispatch({ type: "SUBMIT_SORT" })}
            feedback={state.feedback}
          />
        ) : null}

        {state.phase === "count-first" && firstCriterion ? (
          <CountRound
            criterion={firstCriterion}
            placements={state.placements}
            groupIndex={state.countGroupIndex}
            attempts={state.countAttempts}
            onAnswer={(count) => dispatch({ type: "ANSWER_COUNT", count })}
          />
        ) : null}
        {state.phase === "count-second" && secondCriterion ? (
          <CountRound
            criterion={secondCriterion}
            placements={state.placements}
            groupIndex={state.countGroupIndex}
            attempts={state.countAttempts}
            onAnswer={(count) => dispatch({ type: "ANSWER_COUNT", count })}
          />
        ) : null}

        {state.phase === "compare" && state.firstSnapshot && state.secondSnapshot ? (
          <ComparisonBoard
            first={state.firstSnapshot}
            second={state.secondSnapshot}
            focusedObjectId={state.focusedObjectId}
            onFocusObject={(objectId) => dispatch({ type: "FOCUS_OBJECT", objectId })}
            onContinue={() => dispatch({ type: "OPEN_RESULT" })}
          />
        ) : null}

        {state.phase === "result" && state.firstSnapshot && state.secondSnapshot ? (
          <section className="result-stage" aria-labelledby="result-heading">
            <div className="section-heading">
              <p>결과 말하기</p>
              <h2 id="result-heading" data-phase-heading tabIndex={-1}>어떤 분류 비밀을 찾았나요?</h2>
              <span>두 분류판과 단추 한 개를 떠올리며 골라 보세요.</span>
            </div>
            <div className="conclusion-choices">
              {conclusions.map((conclusion, index) => (
                <button
                  type="button"
                  key={conclusion}
                  onClick={() => dispatch({ type: "ANSWER_CONCLUSION", correct: index === 0 })}
                >
                  {conclusion}
                </button>
              ))}
            </div>
            <button type="button" className="secondary-action" onClick={() => dispatch({ type: "BACK_TO_COMPARE" })}>
              비교판으로 돌아가기
            </button>
          </section>
        ) : null}

        {state.phase === "summary" && firstCriterion && secondCriterion ? (
          <section className="summary-stage" aria-labelledby="summary-heading">
            <div className="summary-symbol" aria-hidden="true">↻</div>
            <p>활동 마침</p>
            <h2 id="summary-heading" data-phase-heading tabIndex={-1}>내가 알아낸 분류 비밀</h2>
            <div className="summary-sentences">
              <span>첫 기준은 <strong>{firstCriterion.label}</strong>이었어요.</span>
              <span>뒤집은 기준은 <strong>{secondCriterion.label}</strong>이었어요.</span>
              <span><strong>기준이 바뀌면 같은 사물도 다른 무리에 들어갈 수 있어요.</strong></span>
            </div>
            <p className="next-action">생활 속에서 장난감이나 양말을 다른 기준으로 나눠 보세요.</p>
            <button type="button" className="primary-action" onClick={() => dispatch({ type: "RESET" })}>
              처음부터 다시 하기
            </button>
          </section>
        ) : null}

      {state.phase !== "start" && !state.phase.startsWith("sort-") && state.feedback ? (
          <p className="live-feedback" role="status" aria-live="polite">{state.feedback}</p>
        ) : null}
      </div>

      <nav className="progress-dots" aria-label="활동 진행">
        {["첫 기준", "둘째 기준", "비교"].map((label, index) => {
          const complete = progress > index;
          const current = progress === index;
          return (
          <span key={label} className={complete ? "is-complete" : current ? "is-current" : ""} aria-current={current ? "step" : undefined}>
            <i aria-hidden="true">{complete ? "✓" : index + 1}</i>{label}{current ? " (하는 중)" : ""}
          </span>
          );
        })}
      </nav>

      <UpdateHistoryDialog open={historyOpen} onClose={closeHistory} />
    </main>
  );
}
