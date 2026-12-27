import { randomInt } from "node:crypto";

/** No 0/O, 1/I/L: the number is read over the phone and typed by hand. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const RANDOM_LENGTH = 8;
const MAX_LENGTH = 40;

const randomPart = () => Array.from({ length: RANDOM_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

/**
 * Anyone who knows a tracking number can see that shipment, so numbers must not be guessable.
 * A staff reference such as "AZL-1024" is kept readable and gets a random ending: "AZL-1024-7KQ2M9XC".
 * Returns null when the staff reference is too long to fit one.
 */
export function secureTrackingNumber(staffReference: string): string | null {
  const reference = staffReference.trim().toUpperCase().replace(/\s+/g, "-");
  const number = `${reference}-${randomPart()}`;
  return number.length <= MAX_LENGTH ? number : null;
}
