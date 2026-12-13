import { describe, expect, test, vi } from "vitest";
import { parseSelection, selectionWins } from "./selection";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));

describe("account selection", () => {
  test("reads only well-formed values", () => {
    expect(parseSelection("312345678901234567.1765630000000")).toEqual({
      sessionId: "312345678901234567",
      at: 1765630000000,
    });
    expect(parseSelection(undefined)).toBeUndefined();
    expect(parseSelection("abc")).toBeUndefined();
    expect(parseSelection("a b.1765630000000")).toBeUndefined();
  });

  test("the pick wins until a session changes after it", () => {
    const selection = { sessionId: "s1", at: 2000 };
    expect(selectionWins(selection, "1000")).toBe(true);
    expect(selectionWins(selection, "2000")).toBe(true);
    expect(selectionWins(selection, "3000")).toBe(false);
    expect(selectionWins(undefined, "1000")).toBe(false);
  });
});
