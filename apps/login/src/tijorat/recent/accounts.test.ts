import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("server-only", () => ({}));
const getAllSessions = vi.fn();
const listSessions = vi.fn();
vi.mock("@/lib/server/cookies", () => ({ getAllSessions: () => getAllSessions() }));
vi.mock("@/lib/server/zitadel", () => ({ listSessions: (args: unknown) => listSessions(args) }));

const { loadRecentAccounts } = await import("./accounts");

const serviceConfig = { baseUrl: "https://id.example" } as never;
const verified = { seconds: BigInt(1), nanos: 0 };

function liveSession(id: string, loginName: string, displayName: string) {
  return { id, factors: { user: { loginName, displayName }, password: { verifiedAt: verified } } };
}

describe("loadRecentAccounts", () => {
  beforeEach(() => {
    getAllSessions.mockResolvedValue([
      { id: "s1", loginName: "old@ex.tj", organization: "o1", changeTs: "1" },
      { id: "s2", loginName: "ali@ex.tj", organization: "o1", changeTs: "3" },
      { id: "s3", loginName: "ALI@ex.tj", organization: "o1", changeTs: "2" },
      { id: "s4", loginName: "other@ex.tj", organization: "o2", changeTs: "4" },
    ]);
    listSessions.mockResolvedValue({ sessions: [liveSession("s2", "ali@ex.tj", "Ali Valiev")] });
  });

  test("newest first, one per login name, live sessions marked active", async () => {
    const accounts = await loadRecentAccounts(serviceConfig);
    expect(accounts.map((a) => a.sessionId)).toEqual(["s4", "s2", "s1"]);
    expect(accounts.find((a) => a.sessionId === "s2")).toMatchObject({ displayName: "Ali Valiev", active: true });
    expect(accounts.find((a) => a.sessionId === "s1")?.active).toBe(false);
  });

  test("an app request never gets one-click continue", async () => {
    const accounts = await loadRecentAccounts(serviceConfig, { requestId: "oidc_1" });
    expect(accounts.every((a) => !a.active)).toBe(true);
  });

  test("keeps to the requested organization", async () => {
    const accounts = await loadRecentAccounts(serviceConfig, { organization: "o2" });
    expect(accounts.map((a) => a.sessionId)).toEqual(["s4"]);
  });

  test("a failed lookup hides the block instead of breaking sign-in", async () => {
    listSessions.mockRejectedValue(new Error("unavailable"));
    await expect(loadRecentAccounts(serviceConfig)).resolves.toEqual([]);
  });
});
