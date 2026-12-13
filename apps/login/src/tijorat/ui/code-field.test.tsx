import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { isWholeCodeInserted, normalizeCode, TijoratCodeField } from "./code-field";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("TijoratCodeField", () => {
  test("cleans a code copied with spaces and dashes", () => {
    expect(normalizeCode(" AB3-9X\n7 ")).toBe("AB39X7");
    expect(normalizeCode("123 456")).toBe("123456");
  });

  test("tells a pasted or autofilled code from typing", () => {
    expect(isWholeCodeInserted("", "AB39X7")).toBe(true);
    expect(isWholeCodeInserted("AB39X", "AB39X7")).toBe(false);
    expect(isWholeCodeInserted("", "1234")).toBe(false);
  });

  test("submits the form right away when a whole code is pasted", () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    const onChange = vi.fn();
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent)}>
        <TijoratCodeField label="Code" name="code" onChange={onChange} />
        <button type="submit">Go</button>
      </form>,
    );
    const input = screen.getByLabelText("Code") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "AB3 9X7" } });
    expect(input.value).toBe("AB39X7");
    expect(onChange).toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  test("does not submit while the code is typed", () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    render(
      <form onSubmit={(event) => onSubmit(event.nativeEvent)}>
        <TijoratCodeField label="Code" name="code" />
        <button type="submit">Go</button>
      </form>,
    );
    const input = screen.getByLabelText("Code");
    for (const value of ["A", "AB", "AB3", "AB39", "AB39X", "AB39X7"]) {
      fireEvent.change(input, { target: { value } });
    }
    vi.advanceTimersByTime(100);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
