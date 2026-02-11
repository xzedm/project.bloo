function parseTimestamp(input: string): Date {
  if (!input) return new Date(NaN);

  let s = input.trim();

  if (!s.includes("T") && s.includes(" ")) s = s.replace(" ", "T");
  s = s.replace(/([+-]\d{2})$/, "$1:00"); // +05 -> +05:00
  s = s.replace(/([+-]\d{2})(\d{2})$/, "$1:$2"); // +0500 -> +05:00

  const hasTZ = /[zZ]|[+-]\d{2}:\d{2}$/.test(s);
  if (!hasTZ) s = `${s}Z`;

  return new Date(s);
}

export function formatRelativeTime(dateString: string, nowMs: number): string {
  const date = parseTimestamp(dateString);
  if (Number.isNaN(date.getTime())) return "";

  const diffInSeconds = Math.floor((nowMs - date.getTime()) / 1000);

  if (diffInSeconds < 0) return "just now";
  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;

  const nowDate = new Date(nowMs);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== nowDate.getFullYear() ? "numeric" : undefined,
  }).format(date);
}
