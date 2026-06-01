const JORDAN_TIMEZONE = "Asia/Amman";

export function formatJordanDateTime(isoUtc: string | Date): string {
  const date = typeof isoUtc === "string" ? new Date(isoUtc) : isoUtc;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: JORDAN_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function parseJordanDateTimeToUtc(input: string): Date {
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid datetime");
  }
  return parsed;
}
