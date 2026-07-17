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
      </section>
    </div>
  );
}
