import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { TijoratPasswordForm } from "./password-form";
import { TijoratSignInForm } from "./sign-in-form";

const sendLoginname = vi.fn();
const sendPassword = vi.fn();
const resetPassword = vi.fn();
const continueAsAccount = vi.fn();
const push = vi.fn();

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key, useLocale: () => "ru" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));
vi.mock("@/lib/settled-action", () => ({ useSettledAction: () => (action: () => unknown) => action() }));
vi.mock("@/lib/actions/loginname", () => ({ sendLoginname: (...a: unknown[]) => sendLoginname(...a) }));
vi.mock("@/lib/actions/password", () => ({
  sendPassword: (...a: unknown[]) => sendPassword(...a),
  resetPassword: (...a: unknown[]) => resetPassword(...a),
}));
vi.mock("@/lib/actions/tijorat-sign-in", () => ({
  continueAsAccount: (...a: unknown[]) => continueAsAccount(...a),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const signInProps = { requestId: "oidc_1", loginSettings: undefined, submit: false, allowRegister: true };

describe("sign-in step one: email only", () => {
  test("asks for the email, not the password, and lets upstream pick the next step", async () => {
    sendLoginname.mockResolvedValue({ redirect: "/password?loginName=aziz%40tijorat.tj" });
    render(<TijoratSignInForm loginName={undefined} {...signInProps} />);

    expect(screen.queryByTestId("password-text-input")).toBeNull();
    fireEvent.change(screen.getByTestId("username-text-input"), { target: { value: " aziz@tijorat.tj " } });
    await waitFor(() => expect(screen.getByTestId("submit-button")).toBeEnabled());
    fireEvent.click(screen.getByTestId("submit-button"));

    await waitFor(() =>
      expect(sendLoginname).toHaveBeenCalledWith(
        expect.objectContaining({ loginName: "aziz@tijorat.tj", requestId: "oidc_1" }),
      ),
    );
    expect(push).toHaveBeenCalledWith("/password?loginName=aziz%40tijorat.tj");
  });

  test("a known account that needs its password goes straight to the password step", async () => {
    sendLoginname.mockResolvedValue({ redirect: "/password?loginName=ali%40ex.tj" });
    render(
      <TijoratSignInForm
        loginName={undefined}
        {...signInProps}
        recentAccounts={[{ sessionId: "s1", loginName: "ali@ex.tj", displayName: "Ali", active: false }]}
      />,
    );
    fireEvent.click(screen.getByTestId("recent-account"));
    await waitFor(() => expect(sendLoginname).toHaveBeenCalledWith(expect.objectContaining({ loginName: "ali@ex.tj" })));
    expect(continueAsAccount).not.toHaveBeenCalled();
  });
});

describe("sign-in step two: password", () => {
  const props = { loginSettings: undefined, loginName: "aziz@tijorat.tj", organization: "org-1", requestId: "oidc_1" };

  test("'Forgot password?' works right away, the account is known", async () => {
    resetPassword.mockResolvedValue({});
    render(<TijoratPasswordForm {...props} />);
    fireEvent.click(screen.getByTestId("reset-button"));
    await waitFor(() =>
      expect(resetPassword).toHaveBeenCalledWith(
        expect.objectContaining({ loginName: "aziz@tijorat.tj", organization: "org-1" }),
      ),
    );
    expect(push).toHaveBeenCalledWith("/password/set?loginName=aziz%40tijorat.tj&organization=org-1&requestId=oidc_1");
  });

  test("checks the password with upstream's sendPassword", async () => {
    sendPassword.mockResolvedValue({ error: "wrong" });
    render(<TijoratPasswordForm {...props} />);
    fireEvent.change(screen.getByTestId("password-text-input"), { target: { value: "Kassa2026" } });
    await waitFor(() => expect(screen.getByTestId("submit-button")).toBeEnabled());
    fireEvent.click(screen.getByTestId("submit-button"));
    await waitFor(() => expect(sendPassword).toHaveBeenCalled());
    expect(sendPassword.mock.calls[0][0]).toMatchObject({ loginName: "aziz@tijorat.tj", requestId: "oidc_1" });
    expect(await screen.findByTestId("error")).toHaveTextContent("wrong");
  });

  test("another account goes back to step one, keeping the app request", () => {
    render(<TijoratPasswordForm {...props} />);
    fireEvent.click(screen.getByTestId("other-account-button"));
    expect(push).toHaveBeenCalledWith("/loginname?organization=org-1&requestId=oidc_1");
  });
});
