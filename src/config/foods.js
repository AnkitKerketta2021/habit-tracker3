const keys = [
  "name",
  "protein",
  "calories",
  "carbs",
  "fat",
  "fiber",
  "calcium",
  "iron",
  "vitamins",
  "benefits",
];
// Approximate values per 100 g. Check food labels and edit to match what you eat.
export const FOODS = [
  ["Cooked rice", 2.7, 130, 28, 0.3, 0.4, 10, 0.2, "B1, B3", "Quick energy"],
  ["Roti (whole wheat)", 9, 260, 50, 4, 7, 35, 3, "B1, B3", "Fibre and energy"],
  ["Cooked dal", 7, 115, 18, 1.5, 5, 25, 2, "Folate", "Plant protein"],
  ["Paneer", 18, 290, 3, 23, 0, 350, 0.2, "A, B12", "Protein and calcium"],
  ["Curd", 3.5, 60, 5, 3, 0, 120, 0.1, "B2, B12", "Gut friendly"],
  ["Milk", 3.3, 62, 5, 3.3, 0, 115, 0, "A, B12", "Bone health"],
  ["Boiled egg", 13, 155, 1, 11, 0, 50, 1.2, "A, D, B12", "Complete protein"],
  [
    "Chicken breast (cooked)",
    31,
    165,
    0,
    3.6,
    0,
    15,
    1,
    "B3, B6",
    "Lean protein",
  ],
  ["Banana", 1.1, 89, 23, 0.3, 2.6, 5, 0.3, "B6, C", "Potassium"],
  ["Oats (dry)", 16, 389, 66, 7, 10, 54, 4.7, "B1, B5", "Heart health"],
].map((row, i) => ({
  id: `food${i}`,
  date: "",
  ...Object.fromEntries(keys.map((k, j) => [k, row[j]])),
}));
export const FOOD_TRACKER = {
  fields: keys.map((key, i) => ({
    key,
    label:
      key === "name"
        ? "Food name"
        : `${key}${i < 6 && i > 0 ? (key === "calories" ? " (kcal)" : " (g)") : i < 8 && i > 0 ? " (mg)" : ""}`,
    type: i > 0 && i < 8 ? "number" : "text",
    optional: i > 2,
  })),
};
