import { randomBytes } from "node:crypto";

export function generateReferenceCode(): string {
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `NSQ-${suffix}`;
}
