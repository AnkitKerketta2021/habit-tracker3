import { useState } from "react";

export default function Calculators({ me }) {
  const [v, setV] = useState({
    weight: me.weight || 70,
    height: me.height || 170,
    age: me.age || 25,
    sex: "Male",
    level: "1.6",
  });
  const input = (key, label) => (
    <label>
      {label}{" "}
      <input
        type="number"
        min="1"
        value={v[key]}
        onChange={(e) => setV({ ...v, [key]: e.target.value })}
      />
    </label>
  );
  const adult = v.age >= 18;
  const bmi = v.weight / (v.height / 100) ** 2;
  const band =
    bmi < 18.5
      ? "Underweight"
      : bmi < 25
        ? "Healthy range"
        : bmi < 30
          ? "Overweight"
          : "Obesity";
  const sugar = v.age < 2 ? 0 : !adult || v.sex === "Female" ? 25 : 36;
  return (
    <>
      <div className="row">
        {input("weight", "Weight (kg)")}
        {input("height", "Height (cm)")}
        {input("age", "Age")}
        <select
          aria-label="Sex"
          value={v.sex}
          onChange={(e) => setV({ ...v, sex: e.target.value })}
        >
          <option>Male</option>
          <option>Female</option>
        </select>
        <select
          aria-label="Activity"
          value={v.level}
          onChange={(e) => setV({ ...v, level: e.target.value })}
        >
          <option value="0.8">Mostly sitting</option>
          <option value="1.2">Active</option>
          <option value="1.6">Strength training</option>
        </select>
      </div>
      <div className="stats">
        <div className="panel">
          <strong>{adult ? bmi.toFixed(1) : "—"}</strong>BMI:{" "}
          {adult ? band : "adults only; children use age charts"}
        </div>
        <div className="panel">
          <strong>{adult ? `${Math.round(v.weight * v.level)} g` : "—"}</strong>
          Protein per day {!adult && "(ask a doctor)"}
        </div>
        <div className="panel">
          <strong>{sugar} g</strong>Added sugar limit per day
        </div>
      </div>
      <p className="muted">
        General estimates, not medical advice. The sugar limit follows age and
        sex, not body weight (American Heart Association guidance).
      </p>
    </>
  );
}
