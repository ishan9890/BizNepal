import { describe, expect, it } from "vitest";
import {
  validateBusinessName,
  validateEmail,
  validateLogin,
  validatePassword,
  validateRegistration,
  validateReset,
} from "@/lib/validation";

describe("validateEmail", () => {
  it("accepts a normal address", () => {
    expect(validateEmail("owner@example.com")).toBeNull();
  });
  it("trims surrounding spaces", () => {
    expect(validateEmail("  owner@example.com ")).toBeNull();
  });
  it("rejects empty and malformed values", () => {
    expect(validateEmail("")).not.toBeNull();
    expect(validateEmail("owner")).not.toBeNull();
    expect(validateEmail("owner@")).not.toBeNull();
    expect(validateEmail("a b@example.com")).not.toBeNull();
  });
});

describe("validatePassword", () => {
  it("requires at least 10 characters", () => {
    expect(validatePassword("123456789")).not.toBeNull();
    expect(validatePassword("1234567890")).toBeNull();
  });
  it("rejects more than 128 characters", () => {
    expect(validatePassword("x".repeat(129))).not.toBeNull();
    expect(validatePassword("x".repeat(128))).toBeNull();
  });
});

describe("validateRegistration", () => {
  it("returns no errors for valid input", () => {
    const errors = validateRegistration({
      fullName: "Sita Sharma",
      email: "sita@example.com",
      password: "a-long-password",
    });
    expect(errors).toEqual({});
  });
  it("reports every invalid field", () => {
    const errors = validateRegistration({ fullName: " ", email: "nope", password: "short" });
    expect(Object.keys(errors).sort()).toEqual(["email", "fullName", "password"]);
  });
});

describe("validateLogin", () => {
  it("only requires a non-empty password", () => {
    expect(validateLogin({ email: "a@b.co", password: "x" })).toEqual({});
    expect(validateLogin({ email: "a@b.co", password: "" }).password).toBeDefined();
  });
});

describe("validateBusinessName", () => {
  it("requires at least 2 characters after trimming", () => {
    expect(validateBusinessName(" a ")).not.toBeNull();
    expect(validateBusinessName("Himal Mart")).toBeNull();
  });
});
describe("validateReset", () => {
  it("accepts matching, long-enough passwords", () => {
    expect(validateReset({ password: "a-long-password", confirm: "a-long-password" })).toEqual({});
  });
  it("flags a mismatch and a short password", () => {
    expect(validateReset({ password: "a-long-password", confirm: "different-one" }).confirm).toBeDefined();
    expect(validateReset({ password: "short", confirm: "short" }).password).toBeDefined();
  });
});