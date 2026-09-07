import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ClassificationApp } from "./ClassificationApp";

const buttonPlacements = {
  color: [
    ["빨간색 동그라미, 구멍 2개, 줄무늬 단추", "빨간색"],
    ["빨간색 네모, 구멍 2개, 민무늬 단추", "빨간색"],
    ["빨간색 세모, 구멍 4개, 줄무늬 단추", "빨간색"],
    ["파란색 동그라미, 구멍 4개, 민무늬 단추", "파란색"],
    ["파란색 네모, 구멍 2개, 줄무늬 단추", "파란색"],
    ["노란색 네모, 구멍 2개, 민무늬 단추", "노란색"],
  ],
  shape: [
    ["빨간색 동그라미, 구멍 2개, 줄무늬 단추", "동그라미"],
    ["빨간색 네모, 구멍 2개, 민무늬 단추", "네모"],
    ["빨간색 세모, 구멍 4개, 줄무늬 단추", "세모"],
    ["파란색 동그라미, 구멍 4개, 민무늬 단추", "동그라미"],
    ["파란색 네모, 구멍 2개, 줄무늬 단추", "네모"],
    ["노란색 네모, 구멍 2개, 민무늬 단추", "네모"],
  ],
} as const;

async function placeButtons(
  user: ReturnType<typeof userEvent.setup>,
  criterion: keyof typeof buttonPlacements,
) {
  for (const [buttonName, groupName] of buttonPlacements[criterion]) {
    await user.click(screen.getByRole("button", { name: buttonName }));
    await user.click(
      screen.getByRole("button", { name: `${groupName} 무리에 놓기` }),
    );
  }
}

async function answerCounts(
  user: ReturnType<typeof userEvent.setup>,
  counts: readonly number[],
) {
  for (const count of counts) {
    await user.click(screen.getByRole("button", { name: `${count}개` }));
  }
}

describe("ClassificationApp", () => {
  it("색과 모양으로 분류하고 한 단추의 이동을 설명한다", async () => {
    const user = userEvent.setup();
    render(<ClassificationApp />);

    expect(
      screen.getByRole("heading", { name: "단추는 그대로, 보는 기준만 뒤집어요!" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "시작하기" }));
    await user.click(screen.getByRole("button", { name: "색 기준 고르기" }));
    await placeButtons(user, "color");
    await user.click(screen.getByRole("button", { name: "개수 세기" }));
    await answerCounts(user, [3, 2, 1]);

    expect(screen.getByRole("button", { name: "색 기준은 이미 사용했어요" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "모양 기준 고르기" }));
    await placeButtons(user, "shape");
    await user.click(screen.getByRole("button", { name: "개수 세기" }));
    await answerCounts(user, [2, 3, 1]);

    expect(screen.getByRole("heading", { name: "두 기준을 나란히 비교해요" })).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", {
        name: "빨간색 동그라미, 구멍 2개, 줄무늬 단추 따라가기",
      }),
    );
    expect(screen.getByText(/빨간색 무리.*동그라미 무리/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "결과 말하기" }));
    await user.click(
      screen.getByRole("button", {
        name: "기준이 바뀌면 사물의 모양도 바뀌어요.",
      }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("두 기준에서 들어간 무리를 다시 살펴보세요");
    await user.click(screen.getByRole("button", { name: "비교판으로 돌아가기" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "두 기준을 나란히 비교해요" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "결과 말하기" }));
    await user.click(
      screen.getByRole("button", {
        name: "기준이 바뀌면 같은 사물도 다른 무리에 들어갈 수 있어요.",
      }),
    );
    expect(screen.getByRole("heading", { name: "내가 알아낸 분류 비밀" })).toBeInTheDocument();
  });

  it("기준에 맞지 않는 무리를 누르면 구체적인 도움말을 보여 준다", async () => {
    const user = userEvent.setup();
    render(<ClassificationApp />);
    await user.click(screen.getByRole("button", { name: "시작하기" }));
    await user.click(screen.getByRole("button", { name: "색 기준 고르기" }));
    await user.click(
      screen.getByRole("button", {
        name: "파란색 동그라미, 구멍 4개, 민무늬 단추",
      }),
    );
    await user.click(screen.getByRole("button", { name: "빨간색 무리에 놓기" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      "지금 기준은 색이에요. 이 단추는 파란색이에요.",
    );
  });

  it("업데이트 내역을 열고 닫는다", async () => {
    const user = userEvent.setup();
    render(<ClassificationApp />);
    await user.click(screen.getByRole("button", { name: "업데이트 내역" }));
    expect(screen.getByRole("dialog", { name: "업데이트 내역" })).toBeInTheDocument();
    expect(screen.getByText("2026년 7월 17일")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "업데이트 내역" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "업데이트 내역" }));
    await user.click(screen.getByRole("button", { name: "업데이트 내역 닫기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
