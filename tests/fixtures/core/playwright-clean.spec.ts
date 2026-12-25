interface Locator {
  toBeVisible: () => Promise<void>;
}

interface Page {
  getByRole: (role: string, options: { name: string }) => Locator;
  goto: (url: string) => Promise<void>;
}

interface TestContext {
  page: Page;
}

interface Expect {
  soft: (actual: unknown) => Locator;
}

interface Test {
  (name: string, options: { tag: string }, run: (context: TestContext) => Promise<void>): void;
  describe: (name: string, run: () => void) => void;
}

declare const expect: Expect;
declare const test: Test;

test.describe("greeting", () => {
  test("shows a greeting", { tag: "@smoke" }, async ({ page }) => {
    await page.goto("/");

    await expect.soft(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  });
});
