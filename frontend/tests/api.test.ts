import { describe, expect, it } from "vitest";
import { extractMessage } from "@/lib/api";

describe("extractMessage", () => {
  it("returns a plain string detail", () => {
    expect(extractMessage({ detail: "email already registered" }, 409)).toBe(
      "email already registered",
    );
  });
  it("returns the first validation message from a list", () => {
    const body = { detail: [{ msg: "String should have at least 10 characters" }] };
    expect(extractMessage(body, 422)).toBe("String should have at least 10 characters");
  });
  it("falls back to a generic message", () => {
    expect(extractMessage(null, 500)).toBe("Request failed (500)");
    expect(extractMessage({ other: 1 }, 400)).toBe("Request failed (400)");
  });
});