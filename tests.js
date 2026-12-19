import test from "node:test";
import assert from "node:assert/strict";
import { act, view, member } from "./api.js";
import { stats, score, day, weekday, shift, plan, estimate } from "./rules.js";
import handler from "./api/locked.js";
const a = { id: "a", name: "A" },
  b = { id: "b", name: "B" },
  t = "2026-12-19";
function create(approval = true) {
  const db = { rooms: [] };
  act(
    db,
    a,
    { op: "create", approval, name: "Test", gym: true, diet: true },
    t,
  );
  const r = db.rooms[0],
    m = r.members.a;
  const save = (op, fields = {}, user = a, date = t) =>
    act(db, user, { op, id: r.id, date, ...fields }, date);
  return { db, r, m, save };
}
test("IST midnight and next day grace", () => {
  assert.equal(day(Date.parse("2026-12-18T18:30:00Z")), t);
  assert.equal(day(Date.parse("2026-12-18T18:29:59Z")), "2026-12-18");
  const { save, m, r } = create();
  save("target", { goal: "Gain", cal: 2200, protein: 150 });
  const fields = {
    meals: [{ name: "Dinner", cal: 2150, protein: 155 }],
    date: t,
    final: true,
  };
  assert.equal(stats(r, m, shift(t, 1)).left, 4);
  save("diet", fields, a, shift(t, 1));
  assert.equal(stats(r, m, shift(t, 1)).left, 5);
  assert.equal(score(r, m, t).points, 25);
  assert.throws(() => save("diet", fields, a, shift(t, 2)));
});
test("approval and isolation", () => {
  const { save, r, db } = create();
  save("join", {}, b);
  assert.equal(view(db, b, t).rooms.length, 0);
  assert.throws(() => save("weight", { kg: 60 }, b));
  assert.throws(() => save("approve", { who: b.id }, b));
  save("approve", { who: b.id });
  save("weight", { kg: 60 }, b);
  assert.equal(view(db, a, t).rooms[0].members.b.weights[t], 60);
  assert.equal(view(db, b, t).rooms[0].pending.length, 0);
  save("post", { kind: "Challenge", text: "Train" }, b);
  save("like", { post: r.feed[0].id });
  assert.deepEqual(r.feed[0].likes, ["a"]);
  assert.throws(() => save("post", { kind: "Announcement", text: "Hi" }, b));
});
test("open join, multiple rooms", () => {
  const { db, save } = create(false);
  save("join", {}, b);
  act(
    db,
    b,
    { op: "create", name: "Private", approval: true, gym: true, diet: false },
    t,
  );
  assert.equal(view(db, b, t).rooms.length, 2);
  assert.equal(view(db, a, t).rooms.length, 1);
});
test("partial gym and holiday", () => {
  const { save, r, m } = create();
  const items = ["Squat", "Row"].map((name) => ({
    name,
    sets: [{ kg: 50, reps: 10 }],
  }));
  save("plan", { index: weekday(t), name: "Lift", items });
  save("gym", { done: items.slice(0, 1) });
  save("plan", { index: weekday(t), name: "Holiday", items: [] });
  assert.equal(score(r, m, t).points, 25);
  assert.equal(plan(m, shift(t, 7)).name, "Holiday");
  assert.equal(stats(r, m, t).streak, 1);
});
test("correcting today's holiday takes effect immediately", () => {
  const { save, m } = create();
  const index = weekday(t);
  const items = [{ name: "Squat", sets: [{ kg: 50, reps: 10 }] }];
  save("plan", { index, name: "Holiday", items: [] });
  save("plan", { index, name: "Legs", items });
  assert.equal(plan(m, t).name, "Legs");
  save("gym", { done: items });
  assert.equal(m.logs[t].done.length, 1);
});
test("five freezes then break and monthly refill", () => {
  const { r, m } = create();
  m.logs[t] = { final: true };
  assert.equal(stats(r, m, shift(t, 6)).streak, 1);
  assert.equal(stats(r, m, shift(t, 6)).left, 0);
  assert.equal(stats(r, m, shift(t, 7)).streak, 0);
  assert.equal(stats(r, m, "2027-01-01").left, 5);
  m.plans = [
    { from: t, index: weekday(shift(t, 1)), name: "Holiday", items: [] },
  ];
  assert.equal(stats(r, m, shift(t, 7)).streak, 1);
});
test("gain and loss thresholds, draft and combined scoring", () => {
  const { save, r, m } = create();
  save("target", { goal: "Loss", cal: 2200, protein: 150 });
  save("diet", {
    meals: [{ name: "Meal", cal: 2150, protein: 155 }],
    final: false,
  });
  assert.equal(score(r, m, t).points, 0);
  save("diet", {
    meals: [{ name: "Meal", cal: 2150, protein: 155 }],
    final: true,
  });
  assert.equal(score(r, m, t).points, 50);
  r.gym = false;
  assert.equal(score(r, m, t).points, 100);
  assert.equal(estimate(70, 175, 25, "Male", 1.55, "Gain").protein, 112);
});
test("hosted endpoint never accepts a demo user without configuration", async () => {
  if (process.env.DATABASE_URL) return;
  const res = {
    setHeader() {},
    status(s) {
      this.code = s;
      return this;
    },
    json(x) {
      this.body = x;
    },
  };
  await handler({ method: "POST", body: { demo: 0 } }, res);
  assert.equal(res.code, 503);
});
