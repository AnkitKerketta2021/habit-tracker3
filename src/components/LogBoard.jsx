import { useState } from "react";
import { iso } from "../utils/stats";

const blank = () => ({ date: iso(new Date()) });

export default function LogBoard({
  tracker,
  rows,
  onAdd,
  onUpdate,
  onDelete,
  lists = {},
  hideDate,
}) {
  const [values, setValues] = useState(blank);
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));
  const visible = tracker.fields.filter(
    (f) => !f.showIf || f.showIf(withDefaults(values)),
  );
  const groups = [...new Set(visible.map((f) => f.group ?? ""))];

  // Dropdowns start on their first option, so save that value even if untouched.
  function withDefaults(v) {
    return {
      ...Object.fromEntries(
        tracker.fields
          .filter((f) => f.type === "select")
          .map((f) => [f.key, f.options[0]]),
      ),
      ...v,
    };
  }

  const submit = (e) => {
    e.preventDefault();
    const all = withDefaults(values);
    const entry = Object.fromEntries([
      ["date", all.date],
      ...visible.map((f) => [f.key, all[f.key] ?? ""]),
    ]);
    if (values.id) onUpdate({ ...entry, id: values.id });
    else onAdd(entry);
    setValues(blank());
  };

  const control = (f) => {
    const props = {
      name: f.key,
      "aria-label": f.label,
      value: values[f.key] ?? "",
      onChange: (e) => set(f.key, e.target.value),
    };
    if (f.type === "checkbox")
      return (
        <label key={f.key}>
          <input
            type="checkbox"
            checked={!!values[f.key]}
            onChange={(e) => set(f.key, e.target.checked ? "Yes" : "")}
          />{" "}
          {f.label}
        </label>
      );
    if (f.type === "list")
      return (
        <span key={f.key}>
          <input
            list={`l-${f.key}`}
            placeholder={f.label}
            required
            {...props}
          />
          <datalist id={`l-${f.key}`}>
            {(f.list?.(withDefaults(values)) ?? lists[f.key] ?? []).map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        </span>
      );
    if (f.type === "select")
      return (
        <label key={f.key}>
          {f.label}{" "}
          <select {...props} value={withDefaults(values)[f.key]}>
            {f.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      );
    if (f.type === "textarea")
      return <textarea key={f.key} rows="4" placeholder={f.label} {...props} />;
    return (
      <input
        key={f.key}
        type={f.type}
        step="any"
        min={f.min}
        max={f.max}
        placeholder={f.label}
        required={!f.optional && !f.auto}
        {...props}
      />
    );
  };

  return (
    <section className="panel">
      <form className="stack" onSubmit={submit}>
        {!hideDate && (
          <div className="row">
            <input
              type="date"
              aria-label="Date"
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
              required
            />
          </div>
        )}
        {groups.map((g) =>
          g ? (
            <fieldset key={g} className="row">
              <legend>{g}</legend>
              {visible.filter((f) => f.group === g).map(control)}
            </fieldset>
          ) : (
            <div key="fields" className="row">
              {visible.filter((f) => !f.group).map(control)}
            </div>
          ),
        )}
        <div className="row">
          <button className="primary">
            {values.id ? "Save changes" : "Add entry"}
          </button>
          {values.id && (
            <button type="button" onClick={() => setValues(blank())}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {!hideDate && <th>Date</th>}
              {tracker.fields.map((f) => (
                <th key={f.key}>{f.label}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {[...rows]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((r) => (
                <tr key={r.id}>
                  {!hideDate && <td>{r.date}</td>}
                  {tracker.fields.map((f) => (
                    <td
                      key={f.key}
                      className={f.type === "textarea" ? "wrap" : undefined}
                    >
                      {r[f.key] || "—"}
                    </td>
                  ))}
                  <td>
                    <button className="link" onClick={() => setValues(r)}>
                      Edit
                    </button>
                    <button className="link" onClick={() => onDelete(r.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p className="muted">
          No entries match. Add one above or change the filters.
        </p>
      )}
    </section>
  );
}
