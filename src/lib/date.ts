const fullFormatter = new Intl.DateTimeFormat("es", { dateStyle: "long", timeStyle: "short" });
const relativeFormatter = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

export function formatFullDate(timestamp: number): string {
  return fullFormatter.format(new Date(timestamp));
}

const DIVISIONS: { amount: number; unit: Intl.RelativeTimeFormatUnit }[] = [
  { amount: 60, unit: "second" },
  { amount: 60, unit: "minute" },
  { amount: 24, unit: "hour" },
  { amount: 7, unit: "day" },
  { amount: 4.345, unit: "week" },
  { amount: 12, unit: "month" },
  { amount: Number.POSITIVE_INFINITY, unit: "year" },
];

/** Devuelve textos como «hace 5 minutos» o «ayer». */
export function formatRelative(timestamp: number, now: number = Date.now()): string {
  let duration = (timestamp - now) / 1000;
  if (Math.abs(duration) < 45) return "justo ahora";

  for (const { amount, unit } of DIVISIONS) {
    if (Math.abs(duration) < amount) {
      return relativeFormatter.format(Math.round(duration), unit);
    }
    duration /= amount;
  }
  return formatFullDate(timestamp);
}
