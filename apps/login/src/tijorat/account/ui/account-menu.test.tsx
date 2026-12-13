import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { AccountMenu } from "./account-menu";

const switchAccount = vi.fn();
const signOut = vi.fn();
const push = vi.fn();
const refresh = vi.fn();

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock("@/lib/actions/tijorat-sign-in", () => ({ switchAccount: (...a: unknown[]) => switchAccount(...a) }));
vi.mock("@/lib/actions/tijorat-account", () => ({ signOut: () => signOut() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const others = [
  { sessionId: "s2", loginName: "shop@ex.tj", displayName: "Shop", active: true },
  { sessionId: "s3", loginName: "old@ex.tj", active: false },
];

function open() {
  render(<AccountMenu name="Ali Valiev" email="ali@ex.tj" otherAccounts={others} />);
  fireEvent.click(screen.getByTestId("account-menu-button"));
}

describe("AccountMenu", () => {
  test("signs out from the header", async () => {
    signOut.mockResolvedValue({ ok: true });
    open();
    fireEvent.click(screen.getByTestId("menu-sign-out"));
    await waitFor(() => expect(signOut).toHaveBeenCalled());
    expect(push).toHaveBeenCalledWith("/loginname");
  });

  test("switches to a signed-in account in one click", async () => {
    switchAccount.mockResolvedValue({ ok: true });
    open();
    fireEvent.click(screen.getAllByTestId("switch-account")[0]);
    await waitFor(() => expect(switchAccount).toHaveBeenCalledWith({ sessionId: "s2" }));
    expect(refresh).toHaveBeenCalled();
  });

  test("an ended account goes to its password step", () => {
    open();
    fireEvent.click(screen.getAllByTestId("switch-account")[1]);
    expect(switchAccount).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith("/loginname?loginName=old%40ex.tj&submit=true");
  });

  test("offers signing in with another account", () => {
    open();
    fireEvent.click(screen.getByTestId("add-account"));
    expect(push).toHaveBeenCalledWith("/loginname");
  });
});
