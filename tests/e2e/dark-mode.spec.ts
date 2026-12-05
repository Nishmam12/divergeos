import { DEMO, expect, test } from "./fixtures";

test("every screen is dark, with no light-mode switch", async ({ page }) => {
  // A visitor who once chose light mode still gets the dark site.
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  for (const path of ["/", "/app/", `${DEMO}/`]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("button", { name: "Dark mode" })).toHaveCount(0);
  }
});
