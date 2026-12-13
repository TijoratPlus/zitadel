import { describe, expect, test } from "vitest";
import { funnelStep } from "./funnel";

describe("funnelStep", () => {
  test.each([
    ["/loginname", "signIn"],
    ["/password", "password"],
    ["/password/set", "passwordReset"],
    ["/passkey/offer", "passkeyOffer"],
    ["/passkey", "passkey"],
    ["/otp/time-based", "otp"],
    ["/verify", "verifyEmail"],
    ["/signedin", "signedIn"],
    ["/account", "account"],
    ["/accounts", "chooseAccount"],
    ["/login", "start"],
  ])("%s -> %s", (path, step) => {
    expect(funnelStep(path)).toBe(step);
  });

  test("ignores assets, APIs and look-alike paths", () => {
    expect(funnelStep("/_next/static/chunk.js")).toBeUndefined();
    expect(funnelStep("/oauth/v2/authorize")).toBeUndefined();
    expect(funnelStep("/passwordless")).toBeUndefined();
    expect(funnelStep("/loginnames")).toBeUndefined();
  });
});
