"use client";

import { useEffect, useRef } from "react";

interface UpdateHistoryDialogProps {
  open: boolean;
  onClose: () => void;
}

export function UpdateHistoryDialog({ open, onClose }: UpdateHistoryDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "Tab") {
        const dialog = event.currentTarget instanceof Window
          ? document.querySelector<HTMLElement>("[role=dialog]")
          : null;
        if (!dialog) return;
        const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ));
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="history-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          ref={closeRef}
          className="dialog-close"
          aria-label="업데이트 내역 닫기"
          onClick={onClose}
        >
          닫기
        </button>
        <p>조금씩 더 배우기 쉽게</p>
        <h2 id="history-title">업데이트 내역</h2>
        <article>
          <time dateTime="2026-07-17">2026년 7월 17일</time>
          <strong>첫 번째 교실용 버전</strong>
          <span>두 기준 분류, 개수 세기, 한 단추 비교 활동을 만들었어요.</span>
        </article>
        <article>
          <time dateTime="2026-09-07">2026년 9월 7일</time>
          <strong>배우기 흐름을 다듬었어요</strong>
          <span>활동 안내, 비교판 돌아가기, 단계 표시와 키보드 대화를 더 분명하게 고쳤어요.</span>
        </article>
      </section>
    </div>
  );
}
