/**
 * Soft phone validation — accepts the major formats Allo customers actually
 * type: US `+1 (415) 555-0100`, US national `(415) 555-0100`, and international
 * `+33 1 23 45 67 89`. We just need at least 8 digits and a recognizable shape.
 */
export function isValidPhone(s: string): boolean {
  const trimmed = s.trim();
  if (!trimmed) return false;
  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits.length < 8 || digits.length > 15) return false;
  // International (+), US-with-paren ((415) ...), or starts with a digit (national)
  return (
    trimmed.startsWith("+") ||
    trimmed.startsWith("(") ||
    /^[1-9]/.test(trimmed)
  );
}

export function isValidEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}
