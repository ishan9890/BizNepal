export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 128;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (!email) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  return null;
}

export function validatePassword(value: string): string | null {
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (value.length > MAX_PASSWORD_LENGTH) {
    return `Use ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }
  return null;
}

export function validateFullName(value: string): string | null {
  const name = value.trim();
  if (!name) return "Enter your name.";
  if (name.length > 120) return "Use 120 characters or fewer.";
  return null;
}

export function validateBusinessName(value: string): string | null {
  const name = value.trim();
  if (name.length < 2) return "Enter the business name (at least 2 characters).";
  if (name.length > 200) return "Use 200 characters or fewer.";
  return null;
}

function collect<K extends string>(checks: Record<K, string | null>): FieldErrors<K> {
  const errors: FieldErrors<K> = {};
  (Object.keys(checks) as K[]).forEach((key) => {
    const message = checks[key];
    if (message) errors[key] = message;
  });
  return errors;
}

export function validateRegistration(input: { fullName: string; email: string; password: string }) {
  return collect({
    fullName: validateFullName(input.fullName),
    email: validateEmail(input.email),
    password: validatePassword(input.password),
  });
}

export function validateLogin(input: { email: string; password: string }) {
  return collect({
    email: validateEmail(input.email),
    // For login we only require a value; the server decides if it is correct.
    password: input.password ? null : "Enter your password.",
  });
}

export function validateReset(input: { password: string; confirm: string }) {
  return collect({
    password: validatePassword(input.password),
    confirm: input.confirm === input.password ? null : "The two passwords do not match.",
  });
}