import { useState } from "react";
import { uid } from "../utils/stats";

const blank = () => ({ id: uid(), label: "", type: "text", options: "" });

export default function CustomBuilder({ onCreate }) {
  const [name, setName] = useState("");
  const [fields, setFields] = useState([blank()]);
  const set = (id, patch) =>
    setFields((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const submit = (e) => {
    e.preventDefault();
    const built = fields.map((f) => ({
      key: "p_" + f.id,
      label: f.label.trim(),
      type: f.type,
      options: f.options
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean),
    }));
    onCreate({
      id: uid(),
      name: name.trim(),
      kind: "log",
      fields: built,
      metric: built.find((f) => f.type === "number")?.key,
    });
  };

  return (
    <form className="panel stack" onSubmit={submit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Tracker name"
        aria-label="Tracker name"
        required
      />
      {fields.map((f) => (
        <div className="row" key={f.id}>
          <input
            value={f.label}
            onChange={(e) => set(f.id, { label: e.target.value })}
            placeholder="Property name"
            aria-label="Property name"
            required
          />
          <select
            value={f.type}
            onChange={(e) => set(f.id, { type: e.target.value })}
            aria-label="Property type"
          >
            <option value="text">Text</option>
            <option value="number">Number</option>
            <option value="select">Options</option>
            <option value="date">Date</option>
          </select>
          {f.type === "select" && (
            <input
              value={f.options}
              onChange={(e) => set(f.id, { options: e.target.value })}
              placeholder="Options, comma separated"
              aria-label="Options"
              required
            />
          )}
          {fields.length > 1 && (
            <button
              type="button"
              className="link"
              onClick={() => setFields((fs) => fs.filter((x) => x.id !== f.id))}
            >
              Remove
            </button>
          )}
        </div>
      ))}
      <div className="row">
        <button
          type="button"
          onClick={() => setFields((fs) => [...fs, blank()])}
        >
          Add property
        </button>
        <button className="primary">Create tracker</button>
      </div>
    </form>
  );
}
