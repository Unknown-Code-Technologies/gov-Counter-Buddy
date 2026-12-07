/**
 * Client-side defense-in-depth masking for Sri Lankan NIC numbers and street addresses.
 * Mirrors `backend/app/privacy.py` rules:
 * - Old NIC: 9 digits + V/X (e.g. 951234567V -> 95*****67V)
 * - New NIC: 12 digits (e.g. 199512345678 -> 1995****5678)
 * - Street addresses starting with No. / # followed by road/street/lane/mawatha
 */

const NEW_NIC_REGEX = /\b(\d{4})\d{4}(\d{4})\b/g;
const OLD_NIC_REGEX = /\b(\d{2})\d{5}(\d{2}[VvXx])\b/g;
const ADDRESS_REGEX =
  /\b(?:No\.?\s*|#\s*)?\d{1,5}[A-Za-z]?(?:\/\d{1,4})?\s*,?\s*[A-Za-z0-9.\s'-]{2,40}\b(?:Road|Rd\.?|Street|St\.?|Lane|Ln\.?|Mawatha|Mw\.?|Avenue|Ave\.?|Place|Pl\.?|Drive|Dr\.?|Gardens?|Terrace)\b/gi;

export function maskSensitiveText(input: string): string {
  if (!input) return input;
  return input
    .replace(NEW_NIC_REGEX, "$1****$2")
    .replace(OLD_NIC_REGEX, "$1*****$2")
    .replace(ADDRESS_REGEX, "[REDACTED ADDRESS]");
}
