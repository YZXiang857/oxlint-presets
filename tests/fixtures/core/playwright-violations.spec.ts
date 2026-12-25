interface Locator {
  click: () => Promise<void>;
}

interface Page {
  getByRole: (role: string, options: { name: string }) => Locator;
  goto: (url: string, options: { waitUntil: string }) => Promise<void>;
  title: () => Promise<string>;
  waitForSelector: (selector: string) => Promise<void>;
  waitForTimeout: (timeout: number) => Promise<void>;
}

interface TestContext {
  page: Page;
}

interface Matchers {
  toEqual: (expected: unknown) => void;
}

interface Expect {
  (actual: unknown): Matchers;
}

interface Test {
  only: (name: string, run: (context: TestContext) => Promise<void>) => void;
}

declare const expect: Expect;
declare const test: Test;

test.only("loads the home page", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  page.getByRole("button", { name: "Continue" }).click();
  await page.waitForSelector("#done");
  await page.waitForTimeout(1000);
  expect(await page.title()).toEqual("Home");
});
