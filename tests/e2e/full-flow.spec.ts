import { expect, test, type Page } from "@playwright/test";

const colorPlacements = [
  ["빨간색 동그라미, 구멍 2개, 줄무늬 단추", "빨간색"],
  ["빨간색 네모, 구멍 2개, 민무늬 단추", "빨간색"],
  ["빨간색 세모, 구멍 4개, 줄무늬 단추", "빨간색"],
  ["파란색 동그라미, 구멍 4개, 민무늬 단추", "파란색"],
  ["파란색 네모, 구멍 2개, 줄무늬 단추", "파란색"],
  ["노란색 네모, 구멍 2개, 민무늬 단추", "노란색"],
] as const;

const shapePlacements = [
  ["빨간색 동그라미, 구멍 2개, 줄무늬 단추", "동그라미"],
  ["빨간색 네모, 구멍 2개, 민무늬 단추", "네모"],
  ["빨간색 세모, 구멍 4개, 줄무늬 단추", "세모"],
  ["파란색 동그라미, 구멍 4개, 민무늬 단추", "동그라미"],
  ["파란색 네모, 구멍 2개, 줄무늬 단추", "네모"],
  ["노란색 네모, 구멍 2개, 민무늬 단추", "네모"],
] as const;

async function place(
  page: Page,
  placements: readonly (readonly [string, string])[],
) {
  for (const [button, group] of placements) {
    await page.getByRole("button", { name: button, exact: true }).click();
    await page.getByRole("button", { name: `${group} 무리에 놓기` }).click();
  }
}

async function count(page: Page, answers: readonly number[]) {
  await page.getByRole("button", { name: "개수 세기" }).click();
  for (const answer of answers) {
    await page.getByRole("button", { name: `${answer}개`, exact: true }).click();
  }
}

test("색과 모양으로 두 번 분류하고 결과를 완성한다", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: "시작하기" }).click();
  await page.getByRole("button", { name: "색 기준 고르기" }).click();
  await place(page, colorPlacements);
  await count(page, [3, 2, 1]);
  await expect(page.getByRole("button", { name: "색 기준은 이미 사용했어요" })).toBeDisabled();
  await page.getByRole("button", { name: "모양 기준 고르기" }).click();
  await place(page, shapePlacements);
  await count(page, [2, 3, 1]);

  await expect(page.getByRole("heading", { name: "두 기준을 나란히 비교해요" })).toBeVisible();
  await page
    .getByRole("button", {
      name: "빨간색 동그라미, 구멍 2개, 줄무늬 단추 따라가기",
    })
    .click();
  await expect(page.getByText(/빨간색 무리.*동그라미 무리/)).toBeVisible();
  await page.getByRole("button", { name: "결과 말하기" }).click();
  await page
    .getByRole("button", {
      name: "기준이 바뀌면 같은 사물도 다른 무리에 들어갈 수 있어요.",
    })
    .click();
  await expect(page.getByRole("heading", { name: "내가 알아낸 분류 비밀" })).toBeVisible();
});

test("320px 화면에서 가로 스크롤이 없고 새로고침하면 처음으로 돌아온다", async ({ page }) => {
  const consoleErrors: string[] = [];
  const externalRequests: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "localhost") externalRequests.push(request.url());
  });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  await page.waitForTimeout(700);
  await expect(page.getByRole("heading", { name: /단추는 그대로/ })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
  await page.getByRole("button", { name: "시작하기" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "시작하기" })).toBeVisible();
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(consoleErrors).toEqual([]);
  expect(externalRequests).toEqual([]);
});
