const g = (s) => s.split(",");
export const EXERCISES = {
  Chest: g(
    "Barbell bench press,Chest press machine,Dumbbell chest press,Incline dumbbell press,Cable fly,Push-ups",
  ),
  Back: g(
    "Deadlift,Lat pulldown,Pull-ups,Barbell row,Seated cable row,One-arm dumbbell row",
  ),
  Biceps: g(
    "Barbell curl,Dumbbell curl,Hammer curl,Preacher curl,Concentration curl",
  ),
  Triceps: g(
    "Triceps pushdown,Overhead extension,Skull crusher,Close-grip bench press,Dips",
  ),
  Shoulder: g(
    "Overhead press,Dumbbell shoulder press,Lateral raise,Front raise,Rear delt fly,Shrugs",
  ),
  Legs: g(
    "Squat,Leg press,Lunges,Leg extension,Leg curl,Romanian deadlift,Calf raise",
  ),
  Abs: g("Crunches,Plank,Hanging leg raise,Russian twist,Cable crunch"),
  Cardio: g("Treadmill,Cycling,Rowing,Elliptical,Skipping,Stair climber"),
  Mobility: g(
    "Hip opener,Cat-cow,Shoulder dislocates,Hamstring stretch,Foam rolling",
  ),
};
export const SPLITS = {
  "Push day": g("Chest,Triceps,Shoulder"),
  "Pull day": g("Back,Biceps"),
  "Legs & abs": g("Legs,Abs"),
  "Chest + triceps": g("Chest,Triceps"),
  "Mix day": Object.keys(EXERCISES),
};
