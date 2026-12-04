import { randomInt } from "crypto";

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const ALL = UPPER + LOWER;

// Letters only (no digits / symbols). Cryptographically secure randomness.
export function generatePassword(length = 12) {
  const chars = [
    UPPER[randomInt(UPPER.length)], // guarantee at least one uppercase
    LOWER[randomInt(LOWER.length)], // guarantee at least one lowercase
  ];
  while (chars.length < length) chars.push(ALL[randomInt(ALL.length)]);

  // Fisher–Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}