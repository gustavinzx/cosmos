const SAO_PAULO_TZ = "America/Sao_Paulo";

export function formatSaoPauloClock(isoTimestamp: string | Date): string {
  const date =
    typeof isoTimestamp === "string" ? new Date(isoTimestamp) : isoTimestamp;
  if (Number.isNaN(date.getTime())) return "--:--";

  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SAO_PAULO_TZ,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatIsoDatePtBr(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  // Usa meio-dia UTC para evitar deslocamento de dia ao formatar em America/Sao_Paulo
  const safeDate = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day), 12, 0, 0)
  );
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SAO_PAULO_TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(safeDate);
}

export function formatShortDayMonth(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return isoDate;
  const [, year, month, day] = match;
  const safeDate = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day), 12, 0, 0)
  );
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: SAO_PAULO_TZ,
    day: "2-digit",
    month: "2-digit",
  }).format(safeDate);
}

export function formatUtcDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");

  return `${day}/${month}/${year} ${hours}:${minutes} UTC`;
}

export function formatNumberPtBr(
  value: number,
  maximumFractionDigits = 0
): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits,
  }).format(value);
}

export function formatCompactKm(km: number): string {
  if (!Number.isFinite(km) || km <= 0) return "—";
  if (km >= 1_000_000) {
    return `${formatNumberPtBr(km / 1_000_000, 2)} M km`;
  }
  return `${formatNumberPtBr(Math.round(km))} km`;
}
