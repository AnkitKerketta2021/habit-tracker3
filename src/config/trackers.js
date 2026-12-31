// Add a tracker here and it gets forms, filters, charts and exports automatically.
const f = (key, type = "text", options) => ({
  key,
  label: key[0].toUpperCase() + key.slice(1),
  type,
  options,
});

import { EXERCISES } from "./gym";

export const THEMES = ["light", "dark", "amber", "ice", "forest"];
export const COLORS = [
  "#2563eb",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
  "#10b981",
  "#f97316",
  "#faff67",
  "#ff0000",
  "#afafaf",
];

export const DEFAULT_TRACKERS = [
  {
    id: "habit",
    name: "Habits",
    kind: "check",
    items: [
      { name: "Read" },
      { name: "Workout" },
      { name: "Meditate" },
      { name: "Journal" },
      { name: "Junk food", avoid: true },
    ],
  },
  {
    id: "expense",
    name: "Expenses",
    kind: "log",
    metric: "amount",
    fields: [
      f("title"),
      f("amount", "number"),
      f("category", "select", [
        "Food",
        "Travel",
        "Bills",
        "Shopping",
        "Health",
        "Other",
      ]),
    ],
  },
  {
    id: "workout",
    name: "Gym workout",
    kind: "log",
    metric: "minutes",
    fields: [
      f("muscle", "select", Object.keys(EXERCISES)),
      { ...f("exercise", "list"), list: (v) => EXERCISES[v.muscle] },
      f("sets", "number"),
      f("reps", "number"),
      { ...f("weight", "number"), label: "Weight (kg)", optional: true },
      {
        ...f("minutes", "number"),
        label: "Workout time (min)",
        optional: true,
      },
    ],
  },
  {
    id: "meals",
    name: "Daily meals",
    kind: "log",
    metric: "protein",
    extendable: "meal",
    filterKey: "meal",
    fields: [
      f("meal", "select", ["Breakfast", "Lunch", "Dinner"]),
      { ...f("food", "list"), label: "What I had" },
      { ...f("grams", "number"), optional: true },
      f("time", "time"),
      ...["protein", "calories", "fiber", "calcium"].map((k) => ({
        ...f(k, "number"),
        auto: true,
      })),
    ],
  },
  {
    id: "study",
    name: "Daily study",
    kind: "log",
    metric: "hours",
    fields: [
      f("topic"),
      f("subject", "select", ["Programming", "Math", "Language", "Other"]),
      f("hours", "number"),
    ],
  },
];
