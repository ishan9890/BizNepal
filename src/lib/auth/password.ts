import { hash, verify, type Algorithm } from "@node-rs/argon2";

/**
 * Password hashing with Argon2id: the same algorithm your FastAPI backend used.
 *
 * Hashing is ONE-WAY: we can check a password against the hash, but nobody
 * (not even us) can turn the hash back into the password. Argon2id is also
 * deliberately slow and memory-hungry, so guessing millions of passwords from
 * a stolen database becomes very expensive.
 *
 * Settings follow the OWASP Password Storage Cheat Sheet minimum for Argon2id.
 */
const OPTIONS = {
  algorithm: 2 as Algorithm, // 2 = Argon2id
  memoryCost: 19456, // KiB (19 MiB)
  timeCost: 2, // iterations
  parallelism: 1,
};

export function hashPassword(password: string): Promise<string> {
  return hash(password, OPTIONS);
}

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    // A malformed hash in the database must never crash login: treat it as "wrong".
    return false;
  }
}
