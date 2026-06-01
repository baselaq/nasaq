import { randomBytes } from "node:crypto";

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateInviteCode(): string {
  const bytes = randomBytes(8);
  let raw = "";

  for (let index = 0; index < bytes.length; index += 1) {
    raw += INVITE_ALPHABET[bytes[index]! % INVITE_ALPHABET.length];
  }

  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
}
