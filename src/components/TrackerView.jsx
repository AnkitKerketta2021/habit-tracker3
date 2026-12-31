import { useState } from "react";
import Chart, { CHART_TYPES } from "./Charts";
import CheckBoard from "./CheckBoard";
import GymPlanner from "./GymPlanner";
import LogBoard from "./LogBoard";
import { exportCSV, exportPDF } from "../utils/io";
import { groupBy, inPeriod, iso, period, streak, uid } from "../utils/stats";

export default function TrackerView({
  tracker,
  rows,
  onRows,
  onTracker,
  foods,
}) {
  const [range, setRange] = useState("week");
  const [offset, setOffset] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [chart, setChart] = useState("bar");
  const [by, setBy] = useState("");
  const [muscles, setMuscles] = useState([]);
  // Fill nutrients from the food library (values are stored per 100 g).
  const derive = (v) => {
    const food =
      tracker.id === "meals" &&
      foods.find((x) => x.name?.toLowerCase() === v.food.toLowerCase());
    if (!food || !v.grams) return v;
    const out = { ...v };
    ["protein", "calories", "fiber", "calcium"].forEach((k) => {
      if (v[k] === "") out[k] = +((food[k] * v.grams) / 100).toFixed(1);
    });
    return out;
  };
  // Add the user's own meal names and limit muscles to the chosen split.
  const form = {
    ...tracker,
    fields: tracker.fields?.map((f) => {
      if (f.key === tracker.extendable)
        return { ...f, options: [...f.options, ...(tracker.extra ?? [])] };
      if (f.key === "muscle" && muscles.length)
        return { ...f, options: muscles };
      return f;
    }),
  };

  const isCheck = tracker.kind === "check";
  const select = form.fields?.find((f) =>
    tracker.filterKey ? f.key === tracker.filterKey : f.type === "select",
  );
  const span = period(range, offset);
  const visible = inPeriod(rows, span).filter(
    (r) =>
      (!category || r[select.key] === category) &&
      Object.values(r).join(" ").toLowerCase().includes(query.toLowerCase()),
  );

  const metric = tracker.metric;
  const trend = groupBy(visible, "date", metric, tracker.average);
  const split = groupBy(
    visible,
    isCheck ? "item" : by || select?.key || "date",
    metric,
    tracker.average,
  );
  const total = trend.length
    ? groupBy(
        visible.map((r) => ({ ...r, all: "all" })),
        "all",
        metric,
        tracker.average,
      )[0].value
    : 0;
  const label =
    tracker.fields?.find((f) => f.key === metric)?.label.toLowerCase() ??
    "entries";

  // The habit grid always needs a bounded span; "all" falls back to the current month.
  const gridDays = span ?? period("month", 0);
  const toggle = (item, date) =>
    onRows(
      rows.some((r) => r.item === item && r.date === date)
        ? rows.filter((r) => !(r.item === item && r.date === date))
        : [...rows, { id: uid(), item, date }],
    );

  let rate = null;
  if (isCheck) {
    const today = iso(new Date());
    const elapsed =
      Math.round(
        (Math.min(new Date(today), new Date(iso(gridDays[1]))) -
          new Date(iso(gridDays[0]))) /
          864e5,
      ) + 1;
    const possible = Math.max(elapsed, 0) * tracker.items.length;
    rate = possible
      ? Math.round(
          (inPeriod(rows, gridDays).filter((r) =>
            tracker.items.some((i) => i.name === r.item),
          ).length /
            possible) *
            100,
        )
      : 0;
  }

  return (
    <>
      <div className="row toolbar">
        <div className="tabs">
          {["week", "month", "year", "all"].map((r) => (
            <button
              key={r}
              aria-pressed={range === r}
              onClick={() => {
                setRange(r);
                setOffset(0);
              }}
            >
              {r === "all" ? "All time" : r}
            </button>
          ))}
        </div>
        {span && (
          <>
            <button
              aria-label="Previous period"
              onClick={() => setOffset(offset - 1)}
            >
              ‹
            </button>
            <strong>
              {iso(span[0])} to {iso(span[1])}
            </strong>
            <button
              aria-label="Next period"
              onClick={() => setOffset(offset + 1)}
            >
              ›
            </button>
          </>
        )}
        <input
          type="search"
          placeholder="Search"
          aria-label="Search entries"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {select && (
          <select
            value={category}
            aria-label={`Filter by ${select.label}`}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All {select.label.toLowerCase()}</option>
            {select.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        )}
        <button onClick={() => exportPDF(tracker, visible)}>Export PDF</button>
        <button onClick={() => exportCSV(tracker, visible)}>Export CSV</button>
      </div>

      <div className="hero">
        <strong>{isCheck ? `${rate}%` : total}</strong>
        <span>
          {isCheck
            ? "of habit goals achieved"
            : `${tracker.average ? "average" : metric ? "total" : "number of"} ${label}`}
        </span>
        {isCheck && <progress max="100" value={rate} />}
      </div>

      <div className="stats">
        <div className="panel">
          <strong>{visible.length}</strong>Entries in view
        </div>
        <div className="panel">
          <strong>{streak(rows.map((r) => r.date))}d</strong>Current streak
        </div>
        <div className="panel">
          <strong>{new Set(visible.map((r) => r.date)).size}</strong>Active days
        </div>
      </div>

      {tracker.id === "workout" && (
        <GymPlanner rows={rows} muscles={muscles} onMuscles={setMuscles} />
      )}
      {tracker.extendable && (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const name = e.target.elements.option.value.trim();
            if (name && !form.fields[0].options.includes(name))
              onTracker({
                ...tracker,
                extra: [...(tracker.extra ?? []), name],
              });
            e.target.reset();
          }}
        >
          <input
            name="option"
            placeholder="New meal, e.g. Snacks"
            aria-label="New meal name"
            required
          />
          <button>Add meal</button>
        </form>
      )}

      {isCheck ? (
        <CheckBoard
          tracker={tracker}
          rows={visible}
          days={gridDays}
          onToggle={toggle}
          onItems={(items) => onTracker({ ...tracker, items })}
        />
      ) : (
        <LogBoard
          key={muscles.join()}
          tracker={form}
          lists={{ food: foods.map((x) => x.name) }}
          rows={visible}
          onUpdate={(v) =>
            onRows(rows.map((r) => (r.id === v.id ? derive(v) : r)))
          }
          onAdd={(v) => onRows([...rows, { ...derive(v), id: uid() }])}
          onDelete={(id) => onRows(rows.filter((r) => r.id !== id))}
        />
      )}

      <div className="row">
        Chart style
        <select
          value={chart}
          aria-label="Chart style"
          onChange={(e) => setChart(e.target.value)}
        >
          {CHART_TYPES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {!isCheck && (
          <select
            aria-label="Group by"
            value={by || select?.key || "date"}
            onChange={(e) => setBy(e.target.value)}
          >
            {[
              ...tracker.fields.filter((f) =>
                ["select", "list"].includes(f.type),
              ),
              { key: "date", label: "Date" },
            ].map((f) => (
              <option key={f.key} value={f.key}>
                By {f.label.toLowerCase()}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="charts">
        <Chart type={chart} data={trend} title="Over time" />
        <Chart
          type="donut"
          data={split}
          title={isCheck ? "By habit" : "Breakdown"}
        />
      </div>
    </>
  );
}
