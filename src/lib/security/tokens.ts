import { createHash, randomBytes } from "node:crypto";

/**
 * Random tokens for session cookies and email links.
 *
 * We give the RAW token to the browser (in a cookie or an email link) and store
 * only its SHA-256 HASH in the database. If someone ever steals a copy of the
 * database, the hashes are useless: they can't be turned back into tokens.
 *
 * Why SHA-256 here but Argon2id for passwords? These tokens are 256 bits of pure
 * randomness, impossible to guess, so a fast hash is enough. Passwords are chosen
 * by people and are guessable, so they need a deliberately slow hash.
 */
export function generateToken(): string {
  return randomBytes(32).toString("base64url"); // 43 URL-safe characters
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
