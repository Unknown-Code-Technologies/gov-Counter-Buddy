/**
 * Client-side defense-in-depth masking for Sri Lankan NIC numbers and street addresses.
 * Mirrors `backend/app/privacy.py` rules:
 * - Old NIC: 9 digits + V/X (e.g. 951234567V -> 95*****67V)
 * - New NIC: 12 digits (e.g. 199512345678 -> 1995****5678)
 * - Street addresses starting with No. / # followed by road/street/lane/mawatha
 */

const NEW_NIC_REGEX = /\b(\d{4})\d{4}(\d{4})\b/g;
const OLD_NIC_REGEX = /\b(\d{2})\d{5}(\d{2}[VvXx])\b/g;
const NUMBERED_ADDRESS_REGEX =
  /\b(?:No\.?\s*|#\s*)\d+[A-Za-z0-9/\-]*\s*,?\s*[^,\n]{2,40}?\b(?:Road|Rd\.?|Street|St\.?|Lane|Ln\.?|Mawatha|Mw\.?|Avenue|Ave\.?|Place|Pl\.?|Drive|Dr\.?|Gardens?|Terrace|Watte|Watta)\b(?:\s*,\s*[A-Za-z0-9\s\-]{2,35})?/gi;
const STREET_ONLY_ADDRESS_REGEX =
  /\b(?:[A-Z][a-zA-Z0-9'\-]{1,25}\s+){1,3}(?:Road|Rd\.?|Street|St\.?|Lane|Ln\.?|Mawatha|Mw\.?|Avenue|Ave\.?|Place|Pl\.?|Drive|Dr\.?|Gardens?|Terrace|Watte|Watta)\b(?:\s*,\s*[A-Z][a-zA-Z0-9\s\-]{1,30})?/g;

export function maskSensitiveText(input: string): string {
  if (!input) return input;
  return input
    .replace(NEW_NIC_REGEX, "$1****$2")
    .replace(OLD_NIC_REGEX, "$1*****$2")
    .replace(NUMBERED_ADDRESS_REGEX, "[REDACTED_ADDRESS]")
    .replace(STREET_ONLY_ADDRESS_REGEX, "[REDACTED_ADDRESS]");
}
