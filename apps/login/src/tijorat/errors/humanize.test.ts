import { describe, expect, test } from "vitest";
import en from "../locales/en.json";
import { humanErrorKey } from "./humanize";

describe("humanErrorKey", () => {
  test.each([
    ["Failed to authenticate: You had 2 password attempts.", "wrongPassword"],
    ["Unsafe redirect URI was blocked", "unsafeRedirect"],
    ["Authentication completed but navigation failed", "returnFailed"],
    ["Could not get session cookie", "sessionLost"],
    ["Session not found or invalid", "sessionLost"],
    ["Could not create registration link", "tryAgain"],
    ["An error occurred!", "tryAgain"],
  ])("maps %j to %s", (message, key) => {
    expect(humanErrorKey(message)).toBe(key);
  });

  test("leaves translated texts and unknown strings alone", () => {
    expect(humanErrorKey("Неверный пароль. Проверьте раскладку и Caps Lock.")).toBeUndefined();
    expect(humanErrorKey("Could not get session cookie for user 123")).toBeUndefined();
  });

  test("every key has a text", () => {
    for (const key of ["sessionLost", "wrongPassword", "unsafeRedirect", "returnFailed", "tryAgain"]) {
      expect(en.tijorat.errors[key as keyof typeof en.tijorat.errors]).toBeTruthy();
    }
  });
});
