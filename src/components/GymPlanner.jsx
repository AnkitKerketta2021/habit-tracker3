import { EXERCISES, SPLITS } from "../config/gym";

export default function GymPlanner({ rows, muscles, onMuscles }) {
  const records = {};
  rows.forEach((r) => {
    if (+r.weight > (records[r.exercise]?.weight ?? 0))
      records[r.exercise] = { weight: +r.weight, reps: r.reps, date: r.date };
  });
  return (
    <section className="panel stack">
      <div className="row">
        {Object.entries(SPLITS).map(([name, list]) => (
          <button key={name} onClick={() => onMuscles(list)}>
            {name}
          </button>
        ))}
        <button className="link" onClick={() => onMuscles([])}>
          Clear
        </button>
      </div>
      <div className="row tabs">
        {Object.keys(EXERCISES).map((m) => (
          <button
            key={m}
            aria-pressed={muscles.includes(m)}
            onClick={() =>
              onMuscles(
                muscles.includes(m)
                  ? muscles.filter((x) => x !== m)
                  : [...muscles, m],
              )
            }
          >
            {m}
          </button>
        ))}
      </div>
      <h3>Personal records</h3>
      <div className="row">
        {Object.entries(records).map(([name, pr]) => (
          <div className="panel" key={name}>
            <strong>
              {pr.weight} kg × {pr.reps}
            </strong>
            <div>{name}</div>
            <small className="muted">{pr.date}</small>
          </div>
        ))}
        {!Object.keys(records).length && (
          <span className="muted">Log a weighted set to see your records.</span>
        )}
      </div>
    </section>
  );
}
