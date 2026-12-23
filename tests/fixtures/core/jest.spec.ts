export {};

declare global {
  function describe(title: string, run: () => void): void;
  function it(title: string, run: () => void): void;
  function expect<T>(actual: T): { toEqual: (expected: T) => void };
}

describe("math", () => {
  it("adds", () => {
    expect(1 + 1).toEqual(2);
    expect(true).toEqual(true);
  });
});
