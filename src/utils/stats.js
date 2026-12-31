export const iso = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
export const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Start and end of a week, month or year, shifted by `offset` periods. */
export function period(range, offset) {
  const now = new Date(),
    y = now.getFullYear(),
    m = now.getMonth();
  if (range === "week") {
    const start = addDays(now, -((now.getDay() + 6) % 7) + offset * 7);
    return [start, addDays(start, 6)];
  }
  if (range === "month")
    return [new Date(y, m + offset, 1), new Date(y, m + offset + 1, 0)];
  if (range === "year")
    return [new Date(y + offset, 0, 1), new Date(y + offset, 11, 31)];
  return null;
}

export const inPeriod = (rows, p) =>
  p ? rows.filter((r) => r.date >= iso(p[0]) && r.date <= iso(p[1])) : rows;

export function groupBy(rows, key, metric, average) {
  const groups = {};
  rows
    .filter(
      (r) => (r[key] ?? "") !== "" && (!metric || (r[metric] ?? "") !== ""),
    )
    .forEach((r) =>
      (groups[r[key]] ||= []).push(metric ? Number(r[metric]) || 0 : 1),
    );
  return Object.entries(groups)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, v]) => {
      const sum = v.reduce((a, b) => a + b, 0);
      return { name, value: +(average ? sum / v.length : sum).toFixed(2) };
    });
}

/** Consecutive days ending today (or yesterday, if today is still open). */
export function streak(dates) {
  const set = new Set(dates);
  let d = new Date(),
    n = 0;
  if (!set.has(iso(d))) d = addDays(d, -1);
  while (set.has(iso(d))) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
