import { expect, test } from "@playwright/test";

test("plays a complete manual AI game", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/game\/.+dev=1/);

  for (let slot = 1; slot <= 5; slot += 1) {
    await page.getByRole("button", { name: /^Draw Character$/i }).click();
    await page.getByRole("button", { name: /keep current draw/i }).click();
    await page.getByRole("button", { name: `Lock into slot ${slot}` }).click();

    await page.getByRole("button", { name: /draw for ai/i }).click();
    await page.getByRole("button", { name: `Choose AI slot ${slot}` }).click();
  }

  await expect(page.getByTestId("phase-draft_complete")).toBeVisible();
  await page.getByRole("button", { name: /start battle phase/i }).click();

  for (let round = 1; round <= 5; round += 1) {
    await expect(page.getByTestId("phase-debater_selection")).toBeVisible();
    await page.getByRole("button", { name: /select chatgpt/i }).click();
    await expect(page.getByTestId("phase-debate")).toBeVisible();
    await page.getByRole("button", { name: /won$/i }).first().click();

    if (round < 5) {
      await expect(page.getByTestId("phase-round_complete")).toBeVisible();
      await page.getByRole("button", { name: /next round/i }).click();
    }
  }

  await expect(page.getByTestId("phase-game_complete")).toBeVisible();
  await expect(page.getByText(/final score/i)).toBeVisible();
});
