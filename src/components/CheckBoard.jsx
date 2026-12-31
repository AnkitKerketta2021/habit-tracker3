import { COLORS } from "../config/trackers";
import { addDays, iso, streak } from "../utils/stats";

export default function CheckBoard({ tracker, rows, days, onToggle, onItems }) {
  const today = iso(new Date());
  const done = (item, date) =>
    rows.some((r) => r.item === item && r.date === date);
  const dates = Array.from(
    { length: Math.round((days[1] - days[0]) / 864e5) + 1 },
    (_, i) => iso(addDays(days[0], i)),
  );

  const add = (e) => {
    e.preventDefault();
    const { name, avoid } = e.target.elements;
    const value = name.value.trim();
    if (value && !tracker.items.some((i) => i.name === value))
      onItems([...tracker.items, { name: value, avoid: avoid.checked }]);
    e.target.reset();
  };

  return (
    <section className="panel">
      <div className="scroll">
        <table className="grid">
          <thead>
            <tr>
              <th>Habit</th>
              {dates.map((d) => (
                <th key={d}>{+d.slice(8)}</th>
              ))}
              <th>Done</th>
              <th>Streak</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {tracker.items.map((item, i) => (
              <tr key={item.name}>
                <th>
                  {item.avoid ? "✕ " : "● "}
                  {item.name}
                </th>
                {dates.map((d) => (
                  <td key={d}>
                    <button
                      className="cell"
                      disabled={d > today}
                      aria-pressed={done(item.name, d)}
                      aria-label={`${item.avoid ? "Avoided" : "Completed"} ${item.name} on ${d}`}
                      style={{ "--c": COLORS[i % COLORS.length] }}
                      onClick={() => onToggle(item.name, d)}
                    />
                  </td>
                ))}
                <td>
                  {dates.filter((d) => done(item.name, d)).length}/
                  {dates.length}
                </td>
                <td>
                  {streak(
                    rows.filter((r) => r.item === item.name).map((r) => r.date),
                  )}
                  d
                </td>
                <td>
                  <button
                    className="link"
                    aria-label={`Remove ${item.name}`}
                    onClick={() =>
                      onItems(tracker.items.filter((x) => x !== item))
                    }
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="row" onSubmit={add}>
        <input
          name="name"
          placeholder="New habit"
          aria-label="New habit"
          required
        />
        <label>
          <input type="checkbox" name="avoid" /> Something to avoid
        </label>
        <button className="primary">Add habit</button>
      </form>
    </section>
  );
}
