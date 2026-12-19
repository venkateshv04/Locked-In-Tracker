export const day = (time = Date.now()) =>
  new Date(time + 19800000).toISOString().slice(0, 10);
export const shift = (d, n) =>
  new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
export const weekday = (d) => (new Date(d).getUTCDay() + 6) % 7;
export const week = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export const volume = (x) =>
  x?.sets.reduce((s, a) => s + a.kg * a.reps, 0) || 0;
export const total = (items) =>
  items.reduce(
    (s, x) => ({ cal: s.cal + x.cal, protein: s.protein + x.protein }),
    { cal: 0, protein: 0 },
  );
export function plan(m, d) {
  const v = m.plans.filter((p) => p.index === weekday(d) && p.from <= d).at(-1);
  return m.logs[d]?.plan || v || { name: "", items: [] };
}
export function target(m, d) {
  return m.targets.filter((t) => t.from <= d).at(-1);
}
export function sleepTarget(m, d) {
  return (m.sleepTargets || []).filter((x) => x.from <= d).at(-1)?.hours;
}
export function allocation(r, d) {
  const keys = [
    r.gym && "gym",
    r.diet && "diet",
    r.sleepFrom && d >= r.sleepFrom && "sleep",
  ].filter(Boolean);
  const result = { gym: 0, diet: 0, sleep: 0 };
  keys.forEach((key, i) => {
    result[key] =
      Math.floor(100 / keys.length) + (i < 100 % keys.length ? 1 : 0);
  });
  return result;
}
export function score(r, m, d) {
  const l = m.logs[d] || {},
    p = plan(m, d),
    t = target(m, d),
    diet = total(l.meals || []);
  const holiday = p.name.toLowerCase() === "holiday",
    gym = r.gym && !holiday;
  const hits = l.done?.length || 0,
    logged = !!(hits || l.final || l.sleep);
  const budgets = allocation(r, d);
  const cap = budgets.gym,
    b = Math.ceil(budgets.diet / 2),
    proteinPoints = Math.floor(budgets.diet / 2);
  const gymPts =
    gym && p.items.length ? Math.round((cap * hits) / p.items.length) : 0;
  const pass =
    t && l.final && (t.goal === "Gain" ? diet.cal >= t.cal : diet.cal <= t.cal);
  const parts = [];
  if (gym)
    parts.push([
      "Gym · " + hits + "/" + p.items.length + " exercises",
      gymPts,
      cap,
    ]);
  if (r.diet)
    parts.push(
      ["Calories", pass ? b : 0, b],
      [
        "Protein",
        l.final && t && diet.protein >= t.protein ? proteinPoints : 0,
        proteinPoints,
      ],
    );
  const goal = l.sleepGoal || sleepTarget(m, d);
  if (budgets.sleep)
    parts.push([
      "Sleep",
      l.sleep && goal && l.sleep >= goal ? budgets.sleep : 0,
      budgets.sleep,
    ]);
  return {
    logged,
    holiday,
    parts,
    points: parts.reduce((s, x) => s + x[1], 0),
    diet,
  };
}
export function stats(r, m, today) {
  let streak = 0,
    left = 5,
    best = 0,
    month = "",
    days = {},
    points = [0, 0, 0, 0],
    last = 0;
  const monday = shift(today, -weekday(today)),
    previous = shift(today.slice(0, 7) + "-01", -1).slice(0, 7);
  for (let d = m.start; d <= today; d = shift(d, 1)) {
    if (month !== d.slice(0, 7)) {
      month = d.slice(0, 7);
      left = 5;
    }
    const s = (days[d] = score(r, m, d));
    if (s.logged) streak++;
    else if (!s.holiday && d < today) {
      if (left) {
        left--;
        s.frozen = true;
      } else {
        streak = 0;
        s.reset = true;
      }
    }
    best = Math.max(best, streak);
    if (d === today) points[0] += s.points;
    if (d >= monday) points[1] += s.points;
    if (month === today.slice(0, 7)) points[2] += s.points;
    if (month === previous) last += s.points;
    points[3] += s.points;
  }
  return { days, points, last, left, streak, best };
}
export function estimate(kg, cm, age, sex, activity, goal) {
  const maintenance = Math.round(
    (10 * kg + 6.25 * cm - 5 * age + (sex === "Male" ? 5 : -161)) * activity,
  );
  return {
    maintenance,
    cal: maintenance + (goal === "Gain" ? 250 : -250),
    protein: Math.round(
      kg * (activity >= 1.55 ? 1.6 : activity > 1.2 ? 1.2 : 0.8),
    ),
  };
}
