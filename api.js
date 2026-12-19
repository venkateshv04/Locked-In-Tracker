import { z } from "zod";
import { randomUUID } from "node:crypto";
import { plan, shift, weekday, target, score } from "./rules.js";
const name = z.string().trim().min(1).max(60),
  kg = z.number().positive().max(2000),
  num = z.number().int().positive().max(50000);
const item = z.object({
  name,
  sets: z
    .array(z.object({ kg, reps: num }))
    .min(1)
    .max(60),
});
const exercises = z
  .array(item)
  .max(60)
  .refine(
    (a) => new Set(a.map((x) => x.name.toLowerCase())).size === a.length,
    "Use distinct exercise names",
  );
const nutrition = { cal: num, protein: z.number().nonnegative().max(2000) };
export function check(ok, msg = "Invalid request") {
  if (!ok) throw Error(msg);
}
export function member(u, t) {
  return { ...u, start: t, logs: {}, plans: [], targets: [], weights: {} };
}
export function view(db, u, t) {
  return {
    u,
    t,
    rooms: db.rooms
      .filter((r) => r.members[u.id])
      .map((r) => ({ ...r, pending: r.owner === u.id ? r.pending : [] })),
    waiting: db.rooms
      .filter((r) => r.pending.some((p) => p.id === u.id))
      .map((r) => r.name),
  };
}
export function act(db, u, b, t) {
  const { op, id, date: d } = b;
  if (op === "create") {
    const settings = z
      .object({
        name,
        gym: z.boolean(),
        diet: z.boolean(),
        sleep: z.boolean().default(false),
        approval: z.boolean(),
      })
      .parse(b);
    check(
      settings.gym || settings.diet || settings.sleep,
      "Choose at least one tracker",
    );
    db.rooms.unshift({
      ...settings,
      sleepFrom: settings.sleep ? t : null,
      id: randomUUID(),
      owner: u.id,
      members: { [u.id]: member(u, t) },
      pending: [],
      feed: [],
    });
    return;
  }
  const r = db.rooms.find((x) => x.id === id);
  check(r, "Room not found. Check the invite link.");
  const m = r.members[u.id];
  if (op === "join") {
    if (!m && !r.pending.some((x) => x.id === u.id)) {
      if (r.approval) r.pending.push(u);
      else r.members[u.id] = member(u, t);
    }
    return;
  }
  check(m, "Join the room first");
  if (op === "enableSleep") {
    check(r.owner === u.id, "Only the room owner can add trackers");
    if (!r.sleepFrom) r.sleepFrom = t;
    return;
  }
  if (op === "sleepTarget") {
    check(r.sleepFrom && r.sleepFrom <= t, "Sleep is not enabled");
    const hours = z.number().positive().max(24).parse(b.hours);
    (m.sleepTargets ??= []).push({
      hours,
      from: m.logs[t]?.sleep ? shift(t, 1) : t,
    });
    return;
  }
  if (op === "approve" || op === "deny") {
    check(r.owner === u.id);
    const p = r.pending.find((x) => x.id === b.who);
    check(p);
    if (op === "approve") r.members[p.id] = member(p, t);
    r.pending = r.pending.filter((x) => x !== p);
    return;
  }
  if (op === "post") {
    check(["Challenge", "Announcement", "Nudge"].includes(b.kind));
    if (b.kind === "Announcement") check(r.owner === u.id);
    if (b.kind === "Nudge")
      check(
        Object.hasOwn(r.members, b.who) &&
          !score(r, r.members[b.who], t).logged,
        "Already checked in",
      );
    r.feed.unshift({
      id: randomUUID(),
      author: u.id,
      date: t,
      kind: b.kind,
      text: name.parse(b.text),
      who: b.kind === "Nudge" ? b.who : null,
      likes: [],
    });
    return;
  }
  if (op === "like") {
    const post = r.feed.find((x) => x.id === b.post);
    check(post);
    post.likes = post.likes.includes(u.id)
      ? post.likes.filter((x) => x !== u.id)
      : post.likes.concat(u.id);
    return;
  }
  if (op === "plan") {
    check(r.gym);
    const p = z
      .object({ name, index: z.number().int().min(0).max(6), items: exercises })
      .parse(b);
    const rest = p.name.toLowerCase() === "holiday";
    check(
      rest ? !p.items.length : p.items.length,
      "Add an exercise or choose Holiday",
    );
    const lock = p.index === weekday(t) && m.logs[t]?.done?.length;
    m.plans.push({ ...p, from: lock ? shift(t, 1) : t });
    return;
  }
  if (op === "target") {
    check(r.diet);
    const x = z
      .object({ ...nutrition, goal: z.enum(["Gain", "Loss"]) })
      .parse(b);
    check(x.protein > 0);
    m.targets.push({ ...x, from: m.logs[t]?.final ? shift(t, 1) : t });
    return;
  }
  check(
    (d === t || d === shift(t, -1)) && d >= m.start,
    "Editing closes 24 hours after midnight IST.",
  );
  if (op === "weight") {
    m.weights[d] = kg.parse(b.kg);
    if (b.goal) m.goal = kg.parse(b.goal);
    return;
  }
  const l = (m.logs[d] ??= {});
  let text;
  if (op === "gym") {
    check(r.gym);
    const p = plan(m, d),
      done = exercises.parse(b.done);
    check(
      done.length && done.every((x) => p.items.some((a) => a.name === x.name)),
      "Check off each completed exercise",
    );
    l.plan = p;
    l.done = done;
    text = done.length + " of " + p.items.length + " exercises completed";
  } else if (op === "diet") {
    check(r.diet && target(m, d), "Set your diet targets first");
    l.meals = z
      .array(z.object({ name, ...nutrition }))
      .min(1)
      .max(100)
      .parse(b.meals);
    l.final = z.boolean().parse(b.final);
    text = l.final ? "Daily nutrition logged" : "Meal added";
  } else if (op === "sleep") {
    check(
      r.sleepFrom && d >= r.sleepFrom,
      "Sleep is not enabled for this date",
    );
    const goal = (m.sleepTargets || [])
      .filter((x) => x.from <= d)
      .at(-1)?.hours;
    check(goal, "Set your sleep goal first");
    l.sleep = z.number().positive().max(24).parse(b.hours);
    l.sleepGoal = goal;
    text = "Slept " + l.sleep + " hours";
  } else check(false);
  const key = u.id + d + op,
    old = r.feed.find((x) => x.id === key);
  r.feed = [
    {
      id: key,
      author: u.id,
      date: d,
      kind: op === "gym" ? "Gym" : op === "sleep" ? "Sleep" : "Diet",
      text,
      likes: old?.likes || [],
    },
    ...r.feed.filter((x) => x.id !== key),
  ];
}
export function seed(t) {
  const db = { rooms: [] },
    start = shift(t, -14);
  const users = ["Alex Morgan", "Priya Rao", "Vikram Shah", "Maya Das"].map(
    (name, i) => ({ id: "demo" + i, name }),
  );
  act(
    db,
    users[0],
    {
      op: "create",
      name: "The 6 AM Club",
      gym: true,
      diet: true,
      approval: false,
    },
    start,
  );
  const r = db.rooms[0];
  users.forEach((u, i) => {
    const m = (r.members[u.id] = member(u, start));
    m.targets = [{ goal: "Gain", cal: 2400, protein: 140, from: start }];
    m.weights[start] = 72 + i;
    m.weights[shift(t, -7)] = 72.6 + i;
    m.plans = ["Push", "Pull", "Legs", "Push", "Pull", "Legs", "Holiday"].map(
      (name, index) => ({
        name,
        index,
        from: start,
        items: (name === "Holiday"
          ? []
          : [
              ["Bench press", "Shoulder press", "Cable fly"],
              ["Lat pulldown", "Cable row", "Bicep curl"],
              ["Squat", "Leg press", "Leg extension"],
            ][index % 3]
        ).map((name, j) => ({
          name,
          sets: [40, 45, 50].map((kg) => ({ kg: kg + j * 5, reps: 10 })),
        })),
      }),
    );
    for (let n = 14; n >= (i === 0 ? 1 : 0); n--) {
      const d = shift(t, -n),
        p = plan(m, d);
      if (n === 9 && i === 0) continue;
      if (p.items.length)
        act(
          db,
          u,
          {
            id: r.id,
            op: "gym",
            date: d,
            done: p.items.slice(0, 3 - (n % (i + 3) === 0 ? 1 : 0)),
          },
          d,
        );
      act(
        db,
        u,
        {
          id: r.id,
          op: "diet",
          date: d,
          final: true,
          meals: [
            {
              name: "Daily total",
              cal: 2450,
              protein: n % (i + 2) ? 145 : 130,
            },
          ],
        },
        d,
      );
    }
  });
  return db;
}
