/** 28.502 → «28,502»; con signo para deltas: −0,087 / +0,214. */
export function formatSeconds(value: number, locale: string, opts: { signed?: boolean } = {}) {
  const text = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    signDisplay: opts.signed ? "exceptZero" : "auto",
  }).format(value);
  return text.replace("-", "−");
}

/** 137.412 → «2:17,412» */
export function formatLapTime(raw: number, locale: string) {
  // Redondear a milésimas antes de partir: 119,9996 es 2:00,000, no 1:60,000.
  const value = Math.round(raw * 1000) / 1000;
  const minutes = Math.floor(value / 60);
  const seconds = new Intl.NumberFormat(locale, {
    minimumIntegerDigits: 2,
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(value - minutes * 60);
  return `${minutes}:${seconds}`;
}
