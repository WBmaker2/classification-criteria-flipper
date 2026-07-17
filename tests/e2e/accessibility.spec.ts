import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("시작 화면과 기준 선택 화면에 중대한 접근성 위반이 없다", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(700);
  let results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical" || violation.impact === "serious")).toEqual([]);

  await page.getByRole("button", { name: "시작하기" }).click();
  results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "critical" || violation.impact === "serious")).toEqual([]);
});
