"use node";
import {
  randomBytes,
  scryptSync,
  createHash,
  timingSafeEqual,
} from "node:crypto";

export function validatePassword(password: string) {
  if (password.length < 12 || password.length > 128)
    throw new Error("Use a password between 12 and 128 characters.");
}
export function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return (
    "scrypt$" + salt + "$" + scryptSync(password, salt, 64).toString("hex")
  );
}
export function verifyPassword(password: string, stored: string) {
  if (password.length > 128 || password.length === 0) return false;
  if (/^[a-f0-9]{64}$/.test(stored)) {
    const actual = createHash("sha256").update(password).digest();
    return timingSafeEqual(actual, Buffer.from(stored, "hex"));
  }
  const parts = stored.split("$");
  if (
    parts.length !== 3 ||
    parts[0] !== "scrypt" ||
    !/^[a-f0-9]{32}$/.test(parts[1]) ||
    !/^[a-f0-9]{128}$/.test(parts[2])
  )
    return false;
  return timingSafeEqual(
    scryptSync(password, parts[1], 64),
    Buffer.from(parts[2], "hex"),
  );
}
export const randomToken = () => randomBytes(32).toString("hex");
