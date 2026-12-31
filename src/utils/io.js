import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { iso } from "./stats";

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement("a"), {
    href: url,
    download: name,
  }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const table = (tracker, rows) => {
  const keys = [
    "date",
    ...(tracker.kind === "check" ? ["item"] : tracker.fields.map((f) => f.key)),
  ];
  return [keys, ...rows.map((r) => keys.map((k) => String(r[k] ?? "")))];
};

export const exportJSON = ({ theme, accent, trackers, entries }) =>
  download(
    `habit-tracker-${iso(new Date())}.json`,
    JSON.stringify({ theme, accent, trackers, entries }, null, 2),
    "application/json",
  );

export function exportCSV(tracker, rows) {
  // Prefix formula characters so spreadsheets treat them as text.
  const cell = (v) => `"${v.replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  download(
    `${tracker.name}.csv`,
    table(tracker, rows)
      .map((r) => r.map(cell).join(","))
      .join("\n"),
    "text/csv",
  );
}

export function exportPDF(tracker, rows) {
  const doc = new jsPDF({ orientation: "landscape" });
  const [head, ...body] = table(tracker, rows);
  doc.text(`${tracker.name} report`, 14, 16);
  autoTable(doc, { head: [head], body, startY: 22, styles: { fontSize: 7 } });
  // The rows travel inside the PDF metadata so this file can be imported again.
  const bytes = new TextEncoder().encode(JSON.stringify({ tracker, rows }));
  doc.setProperties({
    keywords: `LL:${btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))}:LL`,
  });
  doc.save(`${tracker.name}.pdf`);
}

export async function importJSON(file) {
  const data = JSON.parse(await file.text());
  const valid =
    Array.isArray(data.trackers) &&
    data.trackers.every(
      (t) =>
        t.id &&
        t.name &&
        (t.kind === "check" ? Array.isArray(t.items) : Array.isArray(t.fields)),
    ) &&
    data.entries &&
    Object.values(data.entries).every(Array.isArray);
  if (!valid) throw new Error("Not a Habit Tracker backup");
  return {
    theme: data.theme || "light",
    accent: data.accent || "",
    trackers: data.trackers,
    entries: data.entries,
  };
}

export async function importPDF(file) {
  const match = (await file.text()).match(/LL:([A-Za-z0-9+/=]+):LL/);
  if (!match)
    throw new Error("Only PDFs exported from Habit Tracker can be imported");
  const data = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0)),
    ),
  );
  const t = data.tracker;
  if (
    !t?.id ||
    !t.name ||
    !Array.isArray(data.rows) ||
    !Array.isArray(t.kind === "check" ? t.items : t.fields)
  )
    throw new Error("This PDF is damaged");
  return data;
}
