export function normalizeJordanPhone(digits: string): string | null {
  const cleaned = digits.replace(/\D/g, "");

  if (cleaned.length === 9 && cleaned.startsWith("7")) {
    return `+962${cleaned}`;
  }

  if (cleaned.length === 12 && cleaned.startsWith("9627")) {
    return `+${cleaned}`;
  }

  if (cleaned.length === 10 && cleaned.startsWith("07")) {
    return `+962${cleaned.slice(1)}`;
  }

  return null;
}

export function formatPhoneForDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^962/, "");
  if (digits.length !== 9) {
    return phone;
  }

  return `+962 ${digits.slice(0, 1)} ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}

export function isValidOtpCode(code: string): boolean {
  return /^\d{6}$/.test(code);
}
