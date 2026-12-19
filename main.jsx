import React, { useState as state, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  House,
  Dumbbell,
  Utensils,
  Users,
  ChartNoAxesCombined,
  Bell,
  ChevronDown,
  ChevronRight,
  X,
  Check,
  Plus,
  Flame,
  Snowflake,
  Trophy,
  Scale,
  ArrowUpRight,
  Zap,
  Copy,
  Heart,
  Medal,
  Activity,
  CalendarDays,
  Moon,
  Trash2,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  day,
  shift,
  weekday,
  week,
  volume,
  total,
  plan,
  target,
  stats,
  score,
  estimate,
  allocation,
  sleepTarget,
} from "./rules";
import { Brand, Fire } from "./Art";
import "@fontsource-variable/manrope";
import "@fontsource/anton/latin-400.css";
import "./style.css";
const config = await fetch("/api/locked").then((x) => x.json()),
  auth = !config.url
    ? null
    : createClient(config.url, config.key, { auth: { flowType: "pkce" } }).auth;
const store = localStorage;
const params = new URLSearchParams(location.search);
if (params.has("join")) {
  store.invite = params.get("join");
  history.replaceState(null, "", "/");
}
const fmt = (d) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
const pct = (a, b) => (b ? (((a - b) * 100) / b).toFixed(1) + "%" : "—");
const sum = (a) => a?.reduce((s, x) => s + volume(x), 0) || 0;
function Field({ label, v, set, num = false, ...props }) {
  return (
    <label>
      {label}
      <input
        type={num ? "number" : "text"}
        step="any"
        min={num ? 0 : undefined}
        value={v || ""}
        onChange={(e) => set(num ? Number(e.target.value) : e.target.value)}
        {...props}
      />
    </label>
  );
}
function Tabs({ options, value, set }) {
  return (
    <div className="tabs">
      {options.map((o, i) => (
        <button
          key={o}
          className={value === i ? "on" : ""}
          onClick={() => set(i)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
function Avatar({ m }) {
  return (
    <span
      className="avatar"
      style={{ "--tone": (m.name.charCodeAt(0) * 19) % 360 }}
    >
      {m.name
        .split(" ")
        .map((x) => x[0])
        .join("")
        .slice(0, 2)}
    </span>
  );
}
function Modal({ title, close, children }) {
  effect(() => {
    const key = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section role="dialog" aria-label={title} className="sheet">
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
function Login({ login }) {
  return (
    <div className="login">
      <section className="poster">
        <Brand />
        <Fire />
        <div>
          <small>01 / BUILT FOR CONSISTENCY</small>
          <h1>
            SHOW UP.
            <br />
            <em>STACK DAYS.</em>
          </h1>
        </div>
      </section>
      <section className="signin">
        <Brand />
        <h2>Let’s get locked in.</h2>
        <p>
          Track your lifts, hit your nutrition goals and keep the streak alive
          with your friends.
        </p>
        <button className="google" onClick={() => login()}>
          <svg viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.6 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.94a5 5 0 0 1-2.2 3.3v2.76h3.55c2.1-1.92 3.31-4.75 3.31-8.07"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.29-2.68l-3.55-2.76C12.35 19.8 7.3 18.3 5.74 14H2v2.84A11 11 0 0 0 12 23"
            />
            <path
              fill="#FBBC05"
              d="M5.74 14A7 7 0 0 1 5.74 10V7.16H2a11 11 0 0 0 0 9.68z"
            />
            <path
              fill="#EA4335"
              d="M12 5.36c1.62 0 3.08.56 4.22 1.65l3.15-3.15C14.35-.82 5.64.3 2 7.16L5.74 10A6.6 6.6 0 0 1 12 5.36"
            />
          </svg>
          Continue with Google
        </button>
        {config.local && (
          <>
            <button className="primary" onClick={() => login(0)}>
              Explore demo <ArrowUpRight />
            </button>
            <p>
              Local preview · Google sign-in requires a connected Supabase
              project.
            </p>
          </>
        )}
        <div className="notice">
          <Users />
          Room members can see all your fitness data in that room, including
          body weight.
        </div>
      </section>
    </div>
  );
}
function App() {
  const version = React.useRef(null);
  const [data, update] = state(),
    [id, select] = state(store.room),
    [page, go] = state(0),
    [box, open] = state(""),
    [message, toast] = state(""),
    [date, setDate] = state(""),
    [period, periodSet] = state(2),
    [who, inspect] = state(""),
    [index, idx] = state(0),
    [pendingLikes, setPendingLikes] = state({}),
    [ready, setReady] = state(false);
  const pendingLikeKeys = React.useRef(new Set());
  function notify(msg) {
    toast(msg);
    clearTimeout(window.hide);
    window.hide = setTimeout(() => toast(""), 4200);
  }
  function celebrate(msg) {
    notify(msg);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      confetti({
        particleCount: 85,
        spread: 85,
        colors: ["#ff6129", "#ffce45", "#ffffff"],
        zIndex: 9999,
      });
  }
  async function login(demo) {
    if (config.missing) return notify("Connect Supabase in Vercel first");
    if (!auth) {
      if (demo === undefined)
        return notify(
          "Google is unavailable in local preview. Use Explore demo.",
        );
      store.demo = demo;
      location.reload();
      return;
    }
    const { error } = await auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: location.origin },
    });
    if (error) notify(error.message);
  }
  async function sync(body = {}) {
    try {
      const token = auth
        ? (await auth.getSession()).data.session?.access_token
        : config.local
          ? store.demo
          : null;
      if (!token) {
        setReady(true);
        return;
      }
      const seq = (window.seq = (window.seq || 0) + 1);
      const res = await fetch("/api/locked", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({
          demo: +store.demo,
          version: version.current,
          ...body,
        }),
      });
      const result = await res.json();
      if (result.error) {
        if (res.status === 401) {
          await auth.signOut();
          update(null);
        }
        throw Error(result.error);
      }
      if (!result.same && seq >= (window.last || 0)) {
        window.last = seq;
        version.current = result.version;
        update(result);
      } else if (body.op === "like" && seq < (window.last || 0)) {
        await sync();
      }
      return result;
    } catch (e) {
      notify(e.message);
    } finally {
      setReady(true);
    }
  }
  effect(() => {
    sync().then((x) => {
      if (x && store.invite) open("Join room");
    });
    let timer = setInterval(() => {
      if (!document.hidden && document.hasFocus()) sync();
    }, 90000);
    const focus = () => sync();
    window.addEventListener("focus", focus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", focus);
    };
  }, []);
  const { u, t, rooms = [], waiting = [] } = data || {},
    r = rooms.find((x) => x.id === id) || rooms[0],
    me = r?.members[u.id],
    d = date || t;
  async function toggleLike(post) {
    const key = r.id + "/" + post.id;
    if (pendingLikeKeys.current.has(key)) return;
    pendingLikeKeys.current.add(key);
    const liked = !post.likes.includes(u.id);
    setPendingLikes((current) => ({ ...current, [key]: liked }));
    await sync({ id: r.id, op: "like", post: post.id });
    pendingLikeKeys.current.delete(key);
    setPendingLikes((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  }
  const weightKey = "skip" + r?.id + u?.id + t;
  effect(() => {
    if (
      me &&
      weekday(t) === 5 &&
      !me.weights[t] &&
      !store[weightKey] &&
      !store.invite &&
      !box
    )
      open("Saturday weigh-in");
  }, [r?.id, t]);
  effect(() => {
    setDate("");
    if (!t) return;
    const timer = setTimeout(
      () => sync(),
      Math.max(500, Date.parse(shift(t, 1)) - 19800000 - Date.now() + 100),
    );
    return () => clearTimeout(timer);
  }, [t]);
  const alert = message && (
    <div className="toast" role="status">
      {message}
    </div>
  );
  if (!data)
    return (
      <>
        {ready ? (
          <Login login={login} />
        ) : (
          <div className="empty">Loading Locked In…</div>
        )}
        {alert}
      </>
    );
  function change(i) {
    go(i);
    setDate("");
    open("");
    scrollTo(0, 0);
  }
  function switchRoom(i) {
    store.room = i;
    select(i);
    change(0);
  }
  function close() {
    if (box === "Saturday weigh-in") store[weightKey] = 1;
    if (box === "Join room") delete store.invite;
    open("");
  }
  async function save(op, fields = {}, msg = "Saved") {
    const result = await sync({ id: r?.id, date: d, op, ...fields });
    if (!result) return;
    close();
    if (op === "create") switchRoom(result.rooms[0].id);
    if (op === "join") {
      if (result.rooms.some((x) => x.id === fields.id)) switchRoom(fields.id);
      else msg = "Request sent to the owner";
    }
    if (op === "gym" || (op === "diet" && fields.final)) celebrate(msg);
    else if (msg) notify(msg);
    return true;
  }
  const members = Object.values(r?.members || {})
    .map((m) => ({ ...m, ...stats(r, m, t) }))
    .sort((a, b) => b.points[period] - a.points[period]);
  const self = members.find((x) => x.id === u.id),
    s = self?.days[d],
    friend = members.find((x) => x.id === who);
  const nav = ["Home", "Gym", "Diet", "Room", "Progress", "Sleep"],
    icons = [House, Dumbbell, Utensils, Users, ChartNoAxesCombined, Moon];
  const owner = r?.owner === u.id;
  const seen = "seen" + u.id + r?.id,
    unread = (r?.feed[0]?.id || "") !== store[seen] || r?.pending.length;
  const podium = (all = false) => (
    <section className="panel">
      <div className="row">
        <h3>
          <Trophy /> Leaderboard
        </h3>
        {!all && (
          <button onClick={() => change(3)}>
            <ChevronRight />
          </button>
        )}
      </div>
      <Tabs
        options={["Today", "Week", "Month", "All time"]}
        value={period}
        set={periodSet}
      />
      {all && members.length >= 3 && (
        <div className="podium" key={period}>
          {[1, 0, 2].map((i) => (
            <button
              key={i}
              onClick={() => {
                inspect(members[i].id);
                open("Member profile");
              }}
            >
              <Avatar m={members[i]} />
              {members[i].name.split(" ")[0]}
              <strong>{members[i].points[period]} pts</strong>
              <b>{i + 1}</b>
            </button>
          ))}
        </div>
      )}
      {members.slice(0, all ? undefined : 5).map((m, i) => (
        <button
          key={m.id}
          className={"rank " + (m.id === u.id ? "you" : "")}
          onClick={() => {
            inspect(m.id);
            open("Member profile");
          }}
        >
          <b>{i + 1}</b>
          <Avatar m={m} />
          <span>
            {m.id === u.id ? "You" : m.name}
            {i === 0 && m.points[period] > 0 ? " 🏆" : ""}
          </span>
          <strong>
            {m.points[period]} <small>pts</small>
          </strong>
        </button>
      ))}
      {all && Math.max(...members.map((m) => m.last)) > 0 && (
        <p>
          🏅 Last month ·{" "}
          {members
            .filter((m) => m.last === Math.max(...members.map((x) => x.last)))
            .map((x) => x.name)
            .join(", ")}
        </p>
      )}
    </section>
  );
  const feed = (
    <section className="panel">
      <h3>
        <Activity /> Room activity
      </h3>
      {!r?.feed.length && <p>Check in to start the feed.</p>}
      {r?.feed.slice(0, page === 3 ? 50 : 4).map((x) => {
        const key = r.id + "/" + x.id;
        const original = x.likes.includes(u.id);
        const pending = Object.hasOwn(pendingLikes, key);
        const liked = pending ? pendingLikes[key] : original;
        const count =
          x.likes.length +
          (pending && liked !== original ? (liked ? 1 : -1) : 0);
        return (
          <div className="entry" key={x.id}>
            <Avatar m={r.members[x.author]} />
            <div>
              <b>{r.members[x.author].name}</b> · {fmt(x.date)}
              <p>
                {x.kind} · {x.text}
              </p>
            </div>
            <button
              className={liked ? "accent" : ""}
              aria-label={liked ? "Remove heart" : "Add heart"}
              aria-pressed={liked}
              aria-busy={pending}
              onClick={() => toggleLike(x)}
            >
              <Heart />
              {count || ""}
            </button>
          </div>
        );
      })}
    </section>
  );
  const controls = (
    <div className="actions">
      <button className="primary" onClick={() => open("Create room")}>
        <Plus />
        Create room
      </button>
      <button onClick={() => open("Join room")}>Join room</button>
    </div>
  );
  const dates = me && (
    <Tabs
      options={["Today", "Yesterday"]}
      value={date ? 1 : 0}
      set={(i) =>
        i && me.start === t
          ? notify("Your room history starts today")
          : setDate(i ? shift(t, -1) : "")
      }
    />
  );
  const weight = (
    <button className="panel row wide" onClick={() => open("Log weight")}>
      <Scale />
      Body weight{" "}
      <span>
        {Object.entries(me?.weights || {})
          .sort()
          .at(-1)?.[1] || "—"}{" "}
        kg
      </span>
      <Plus />
    </button>
  );
  return (
    <>
      <header>
        <div>
          <Brand />
          {r && (
            <nav>
              {nav.map((n, i) => {
                const Icon = icons[i];
                return (i === 1 && !r.gym) ||
                  (i === 2 && !r.diet) ||
                  (i === 5 && !r.sleepFrom) ? null : (
                  <button
                    key={n}
                    className={page === i ? "active" : ""}
                    onClick={() => change(i)}
                  >
                    <Icon />
                    {n}
                  </button>
                );
              })}
            </nav>
          )}
          <div className="actions">
            {r && (
              <>
                <button className="room" onClick={() => open("My rooms")}>
                  <Users />
                  {r.name}
                  <ChevronDown />
                </button>
                <button
                  aria-label="Notifications"
                  className={unread ? "dot" : ""}
                  onClick={() => {
                    store[seen] = r.feed[0]?.id || "";
                    open("Notifications");
                  }}
                >
                  <Bell />
                </button>
              </>
            )}
            <button aria-label="Account" onClick={() => open("Account")}>
              <Avatar m={u} />
            </button>
          </div>
        </div>
      </header>
      <main key={page}>
        {!r ? (
          <div className="empty">
            <Fire />
            <h2>Find your crew</h2>
            <p>Start a room or paste a friend’s invite link.</p>
            {controls}
          </div>
        ) : (
          <>
            <div className="row heading">
              <div>
                <small>
                  {week[weekday(t)]} · {fmt(t)}
                </small>
                <h2>
                  {page ? nav[page] : "Hey, " + u.name.split(" ")[0] + "!"}
                </h2>
              </div>
              {page === 0 ? (
                <button className="primary" onClick={() => open("Quick log")}>
                  <Plus />
                  Quick log
                </button>
              ) : page === 3 ? (
                <button
                  className="primary"
                  onClick={() => open("Invite friends")}
                >
                  <Users />
                  Invite
                </button>
              ) : (
                page !== 4 && dates
              )}
            </div>
            {page === 0 && (
              <div className="grid">
                <div className="stack">
                  <section className="hero">
                    <Fire />
                    <small>
                      <Flame /> Current streak
                    </small>
                    <h1>
                      {self.streak}{" "}
                      <em>{self.streak === 1 ? "DAY" : "DAYS"}</em>
                    </h1>
                    <div className="freeze">
                      <Snowflake />
                      {self.left} of 5 freezes left
                    </div>
                    <div className="week">
                      {week.map((w, i) => {
                        const a = shift(t, i - weekday(t)),
                          x = self.days[a];
                        return (
                          <div key={w} className={a === t ? "today" : ""}>
                            {w.slice(0, 3)}
                            <b
                              className={
                                x?.logged ? "done" : x?.frozen ? "ice" : ""
                              }
                            >
                              {x?.logged ? (
                                <Check />
                              ) : x?.frozen ? (
                                <Snowflake />
                              ) : x?.holiday ? (
                                "–"
                              ) : (
                                a.slice(-2)
                              )}
                            </b>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                  <div className="row">
                    <h3>Today’s goals</h3>
                    <button
                      className="accent"
                      onClick={() => open("Points & streaks")}
                    >
                      <Zap />
                      {s.points} pts <ChevronRight />
                    </button>
                  </div>
                  {s.parts.map(([label, n, max], i) => {
                    const gym = label.startsWith("Gym"),
                      sleep = label === "Sleep",
                      protein = label === "Protein",
                      v = sleep
                        ? me.logs[t]?.sleep || 0
                        : protein
                          ? s.diet.protein
                          : s.diet.cal,
                      key = protein ? "protein" : "cal",
                      goal = sleep ? sleepTarget(me, t) : target(me, t)?.[key],
                      Icon = gym
                        ? Dumbbell
                        : sleep
                          ? Moon
                          : protein
                            ? Zap
                            : Utensils;
                    return (
                      <button
                        className={"goal g" + i}
                        key={label}
                        onClick={() => change(gym ? 1 : sleep ? 5 : 2)}
                      >
                        <span>
                          <Icon />
                        </span>
                        <div>
                          <div className="row">
                            <b>
                              {gym ? plan(me, t).name || "Set up gym" : label}
                            </b>
                            <small>
                              {n}/{max} pts
                            </small>
                          </div>
                          <p>
                            {gym
                              ? label
                              : goal
                                ? v +
                                  " / " +
                                  goal +
                                  (sleep ? " hours" : protein ? " g" : " kcal")
                                : "Set your targets"}
                          </p>
                          <progress
                            value={gym ? n : goal ? v : 0}
                            max={gym ? max : goal || 1}
                          />
                        </div>
                        <ChevronRight />
                      </button>
                    );
                  })}
                  {s.holiday && <p>Planned gym holiday · Streak protected</p>}
                  {weight}
                </div>
                <aside className="stack">
                  {podium()}
                  {feed}
                </aside>
              </div>
            )}
            {page === 1 && <Gym {...{ r, me, t, d, save, open, idx }} />}
            {page === 2 && <Diet {...{ me, d, save, open }} />}
            {page === 5 && <Sleep key={d} {...{ me, d, save }} />}
            {page === 3 && (
              <div className="grid">
                <div className="stack">
                  {podium(true)}
                  <section className="panel">
                    <h3>{r.name}</h3>
                    {owner && !r.sleepFrom && (
                      <button
                        onClick={() =>
                          save("enableSleep", {}, "Sleep tracker added")
                        }
                      >
                        {" "}
                        <Plus /> Add sleep tracker
                      </button>
                    )}
                    <p>
                      {owner
                        ? "You own this room"
                        : "Owner · " + r.members[r.owner].name}{" "}
                      · {r.approval ? "Approval required" : "Open by link"}
                    </p>
                    {r.pending.map((x) => (
                      <div className="row" key={x.id}>
                        {x.name}
                        <button onClick={() => save("approve", { who: x.id })}>
                          Approve
                        </button>
                        <button onClick={() => save("deny", { who: x.id })}>
                          Decline
                        </button>
                      </div>
                    ))}
                    <Post {...{ save, owner }} />
                  </section>
                </div>
                {feed}
              </div>
            )}
            {page === 4 && (
              <>
                {weight}
                <Progress m={self} r={r} t={t} />
              </>
            )}
          </>
        )}
        {waiting.map((x) => (
          <p key={x}>Waiting for approval · {x}</p>
        ))}
      </main>
      {box && (
        <Modal title={box} close={close}>
          {box === "Account" && (
            <>
              <h3>{u.name}</h3>
              {config.local && (
                <>
                  <p>Local preview · switch member</p>
                  {[
                    "Alex Morgan",
                    "Priya Rao",
                    "Vikram Shah",
                    "Maya Das",
                    "New member",
                  ].map((x, i) => (
                    <button key={i} className="wide" onClick={() => login(i)}>
                      {x}
                    </button>
                  ))}
                </>
              )}
              <button
                className="primary"
                onClick={async () => {
                  if (auth) await auth.signOut();
                  delete store.demo;
                  location.replace("/");
                }}
              >
                Sign out
              </button>
            </>
          )}
          {box === "My rooms" && (
            <>
              {rooms.map((x) => (
                <button
                  key={x.id}
                  className="row wide"
                  onClick={() => switchRoom(x.id)}
                >
                  {x.name}
                  <ChevronRight />
                </button>
              ))}
              {controls}
            </>
          )}
          {box === "Quick log" && (
            <>
              {r.sleepFrom && (
                <button className="wide" onClick={() => change(5)}>
                  Sleep
                </button>
              )}
              {nav.slice(1, 3).map(
                (x, i) =>
                  (i ? r.diet : r.gym) && (
                    <button
                      className="wide"
                      key={x}
                      onClick={() => change(i + 1)}
                    >
                      {x}
                    </button>
                  ),
              )}
              {weight}
            </>
          )}
          {box === "Notifications" && (
            <>
              {r.pending.length > 0 && (
                <button onClick={() => change(3)}>
                  Review {r.pending.length} join requests
                </button>
              )}
              {feed}
            </>
          )}
          {box === "Points & streaks" && (
            <>
              <Breakdown s={s} />
              <p>
                Up to 100 points per day, split equally between enabled
                trackers. Gym credit follows the fraction of exercises
                completed. Calories and protein each earn half the diet points
                when finalized. Sleep earns its share when you meet your goal.
                Whole points are divided as evenly as possible. No bonuses for
                going further.
              </p>
              <p>
                One workout entry, finalized diet log or sleep entry adds a day.
                At midnight IST a missed day uses one shared freeze, then resets
                your streak if none remain. Five new freezes each month.
                Holidays protect your streak without gym points. Correct
                yesterday before the next midnight to recover a freeze.
              </p>
            </>
          )}
          {box === "Member profile" && friend && (
            <>
              <h3>
                {friend.name} · {friend.streak} days
              </h3>
              {!friend.days[t].logged && friend.id !== u.id && (
                <button
                  className="primary"
                  onClick={() =>
                    save("post", {
                      kind: "Nudge",
                      who: friend.id,
                      text: friend.name.slice(0, 35) + ", time to check in!",
                    })
                  }
                >
                  Send nudge
                </button>
              )}
              <Progress m={friend} t={t} r={r} />
            </>
          )}
          {box === "Invite friends" && <Invite r={r} />}
          {["Join room", "Create room"].includes(box) && (
            <RoomForm join={box === "Join room"} save={save} />
          )}
          {box === "Edit split" && (
            <Editor
              p={plan(me, shift(t, (index - weekday(t) + 7) % 7))}
              index={index}
              save={save}
            />
          )}
          {box === "Diet targets" && <Targets m={me} save={save} />}
          {box.includes("weight") || box.includes("weigh-in") ? (
            <Weight m={me} t={t} save={save} />
          ) : null}
        </Modal>
      )}
      {alert}
    </>
  );
}

function Breakdown({ s }) {
  return (
    <>
      {s.parts.map(([x, n, max]) => (
        <div key={x} className="row line">
          {x}
          <b>
            {n} / {max} pts
          </b>
        </div>
      ))}
      {s.frozen
        ? "❄ Freeze used"
        : s.reset
          ? "Streak reset"
          : s.holiday
            ? "Holiday"
            : ""}
    </>
  );
}
function Post({ owner, save }) {
  const [text, set] = state(""),
    [i, choose] = state(0),
    options = owner ? ["Challenge", "Announcement"] : ["Challenge"];
  return (
    <>
      <Tabs options={options} value={i} set={choose} />
      <Field label="Message" v={text} set={set} maxLength={60} />
      <button
        className="primary"
        onClick={async () => {
          if (await save("post", { text, kind: options[i] })) set("");
        }}
      >
        Post to room
      </button>
    </>
  );
}
function Invite({ r }) {
  const link = location.origin + "/?join=" + r.id,
    [ok, set] = state(false);
  return (
    <>
      <p>
        {r.approval
          ? "You approve new members."
          : "Anyone with the link can join."}{" "}
        All members see each other’s logs and body weight.
      </p>
      <input readOnly value={link} onFocus={(e) => e.target.select()} />
      <button
        className="primary"
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          set(true);
        }}
      >
        <Copy />
        {ok ? "Copied" : "Copy link"}
      </button>
      {config.local && <p>Preview links work on this computer only.</p>}
    </>
  );
}
function RoomForm({ join, save }) {
  const [name, set] = state(join ? store.invite || "" : ""),
    [gym, g] = state(true),
    [diet, a] = state(true),
    [sleep, setSleep] = state(false),
    [mode, b] = state(0);
  return (
    <>
      <Field
        label={join ? "Invite link or room code" : "Room name"}
        v={name}
        set={set}
      />
      {!join && (
        <>
          <h3>Add trackers</h3>
          <div className="actions">
            <button className={gym ? "selected" : ""} onClick={() => g(!gym)}>
              <Dumbbell />
              Gym {gym && <Check />}
            </button>
            <button className={diet ? "selected" : ""} onClick={() => a(!diet)}>
              <Utensils />
              Diet {diet && <Check />}
            </button>
            <button
              className={sleep ? "selected" : ""}
              onClick={() => setSleep(!sleep)}
            >
              <Moon /> Sleep {sleep && <Check />}
            </button>
          </div>
          <p>Who can join?</p>
          <Tabs
            options={["Anyone with link", "Require approval"]}
            value={mode}
            set={b}
          />
        </>
      )}
      <p>
        Everyone in this room can see your workouts, meals, goals and body
        weight. Each room has its own logs.
      </p>
      <button
        className="primary"
        onClick={() =>
          join
            ? save(
                "join",
                { id: name.trim().split("join=").at(-1) },
                "Joined room",
              )
            : save(
                "create",
                { name, gym, diet, sleep, approval: !!mode },
                "Room created",
              )
        }
      >
        {join ? "Join room" : "Create room"}
      </button>
    </>
  );
}
function Weight({ m, t, save }) {
  const [kg, set] = state(m.weights[t]),
    [goal, g] = state(m.goal);
  return (
    <>
      <p>
        {fmt(t)} · Visible to everyone in this room. You can log later from
        Progress.
      </p>
      <Field num label="Current weight (kg)" v={kg} set={set} />
      <Field num label="Target weight (kg, optional)" v={goal} set={g} />
      <button
        className="primary"
        onClick={() => save("weight", { date: t, kg, goal })}
      >
        Save weight
      </button>
    </>
  );
}
function Sets({ x, set, prev }) {
  function update(i, a) {
    set({ ...x, sets: x.sets.map((s, j) => (j === i ? { ...s, ...a } : s)) });
  }
  return (
    <>
      <div className="sets hint">
        <span>Set</span>
        <span>Last week</span>
        <span>kg</span>
        <span>Reps</span>
      </div>
      {x.sets.map((s, i) => {
        const p = prev?.sets[i];
        return (
          <div key={i} className="sets">
            {i + 1}
            <span>{p ? p.kg + " × " + p.reps : "—"}</span>
            <Field
              aria-label={"Set " + (i + 1) + " kg"}
              num
              v={s.kg}
              set={(kg) => update(i, { kg })}
            />
            <Field
              aria-label={"Set " + (i + 1) + " reps"}
              num
              v={s.reps}
              set={(reps) => update(i, { reps })}
            />
            <button
              aria-label="Remove set"
              disabled={x.sets.length === 1}
              onClick={() =>
                set({ ...x, sets: x.sets.filter((_, j) => i !== j) })
              }
            >
              <X />
            </button>
          </div>
        );
      })}
      <button
        className="accent"
        onClick={() => set({ ...x, sets: x.sets.concat(x.sets.at(-1)) })}
      >
        <Plus />
        Add set
      </button>
    </>
  );
}
function Editor({ p, index, save }) {
  const [name, n] = state(p.name),
    [items, set] = state(p.items),
    holiday = name.trim().toLowerCase() === "holiday";
  return (
    <>
      <h3>{week[index]}</h3>
      <Field
        label="Workout name"
        placeholder="Chest & triceps"
        v={name}
        set={n}
      />
      <button onClick={() => n(holiday ? "" : "Holiday")}>
        {holiday ? "Plan a workout" : "Mark as holiday"}
      </button>
      {!holiday && (
        <>
          {items.map((x, i) => {
            const change = (y) => set(items.map((a, j) => (i === j ? y : a)));
            return (
              <section className="panel" key={i}>
                <div className="row">
                  <Field
                    label="Exercise"
                    v={x.name}
                    set={(name) => change({ ...x, name })}
                  />
                  <button
                    aria-label="Delete exercise"
                    onClick={() => set(items.filter((_, j) => j !== i))}
                  >
                    <Trash2 />
                  </button>
                </div>
                <Sets x={x} set={change} />
              </section>
            );
          })}
          <button
            className="wide"
            onClick={() =>
              set([...items, { name: "", sets: [{ kg: 0, reps: 0 }] }])
            }
          >
            <Plus />
            Add exercise
          </button>
        </>
      )}
      <p>
        This repeats weekly. If you already logged today's workout, changes take
        effect next week.
      </p>
      <button
        className="primary"
        onClick={() =>
          save("plan", { index, name, items: holiday ? [] : items })
        }
      >
        Save {week[index]}
      </button>
    </>
  );
}
function Gym({ me, t, d, save, open, idx, r }) {
  const p = plan(me, d);
  return (
    <div className="stack">
      <section className="panel">
        <small>
          {fmt(d)} · {week[weekday(d)]}
        </small>
        <h2>{p.name || "No workout planned"}</h2>
        {p.items.length ? (
          <Workout
            key={d + JSON.stringify(p) + JSON.stringify(me.logs[d]?.done)}
            {...{ p, me, d, save, r }}
          />
        ) : (
          <p>
            {p.name
              ? "Rest day. Your streak is protected."
              : "Choose a day in your weekly split to plan a workout."}
          </p>
        )}
      </section>
      <div className="stack">
        <section className="panel">
          <h3>
            <CalendarDays />
            Weekly split
          </h3>
          {week.map((x, i) => {
            const next = plan(me, shift(t, (i - weekday(t) + 7) % 7));
            return (
              <button
                key={x}
                className={"row wide " + (weekday(d) === i ? "accent" : "")}
                onClick={() => {
                  idx(i);
                  open("Edit split");
                }}
              >
                {x}
                <span>{next.name || "Add workout"}</span>
                <ChevronRight />
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
}
function Workout({ p, me, d, save, r }) {
  const prev = me.logs[shift(d, -7)]?.done || [],
    done = me.logs[d]?.done || [],
    find = (a, x) => a.find((y) => y.name === x.name);
  const [items, set] = state(
    p.items.map((x) => ({ ...(find(done, x) || x), checked: !!find(done, x) })),
  );
  const selected = items.filter((x) => x.checked),
    points = Math.round(
      (selected.length / items.length) * allocation(r, d).gym,
    );
  function submit() {
    const record = selected.some((x) => {
      const prior = Object.entries(me.logs)
        .filter(([a]) => a < d)
        .map(([, l]) => volume(find(l.done || [], x)));
      return (
        Math.max(0, ...prior) > 0 &&
        volume(x) > Math.max(...prior) &&
        volume(x) > volume(find(done, x))
      );
    });
    save(
      "gym",
      { done: selected },
      record
        ? "🏆 Personal volume record! · " + points + " gym pts"
        : "Workout logged · " + points + " gym pts",
    );
  }
  return (
    <>
      <p>
        {sum(selected)} kg volume · {pct(sum(selected), sum(prev))} vs last week
      </p>
      {prev.length > 0 && (
        <button
          onClick={() => set(items.map((x) => ({ ...x, ...find(prev, x) })))}
        >
          <Copy />
          Copy last week’s sets
        </button>
      )}
      {items.map((x, i) => {
        const change = (y) => set(items.map((a, j) => (i === j ? y : a))),
          last = find(prev, x);
        return (
          <div className="exercise" key={i}>
            <button
              className={"wide " + (x.checked ? "selected" : "")}
              onClick={() => change({ ...x, checked: !x.checked })}
            >
              <Check />
              {x.name}
            </button>
            <Sets x={x} set={change} prev={last} />
            <p>
              {volume(x)} kg volume · {pct(volume(x), volume(last))} vs last
              week
            </p>
          </div>
        );
      })}
      <p>Check each completed exercise before saving.</p>
      <button className="primary wide" onClick={submit}>
        Save workout · {points} pts
      </button>
    </>
  );
}
function Targets({ m, save }) {
  const old = m.targets.at(-1),
    [i, set] = state(old?.goal === "Gain" ? 1 : 0),
    [kg, k] = state(Object.entries(m.weights).sort().at(-1)?.[1]),
    [cm, h] = state(),
    [age, a] = state(),
    [sex, s] = state(0),
    [activity, b] = state(1),
    [cal, c] = state(old?.cal),
    [protein, p] = state(old?.protein);
  const goal = i ? "Gain" : "Loss",
    result =
      kg > 0 && cm > 0 && age >= 19 && age <= 78
        ? estimate(
            kg,
            cm,
            age,
            sex ? "Male" : "Female",
            [1.2, 1.375, 1.55, 1.725][activity],
            goal,
          )
        : null;
  return (
    <>
      <Tabs options={["Weight loss", "Weight gain"]} value={i} set={set} />
      <details>
        <summary>Estimate my targets</summary>
        <div className="actions">
          <Field num label="Weight kg" v={kg} set={k} />
          <Field num label="Height cm" v={cm} set={h} />
          <Field num label="Age" v={age} set={a} />
        </div>
        <p>Equation sex</p>
        <Tabs options={["Female", "Male"]} value={sex} set={s} />
        <p>Activity level</p>
        <Tabs
          options={["Sedentary", "Light", "Moderate", "High"]}
          value={activity}
          set={b}
        />
        <p>
          For healthy adults aged 19–78. Mifflin–St Jeor × activity, then ±250
          kcal. Protein uses 0.8, 1.2 or 1.6 g/kg depending on activity. Rough
          starting estimates only. Seek individual guidance for medical
          conditions, pregnancy or breastfeeding.
        </p>
        {result && result.cal > 0 && (
          <>
            <p>Estimated maintenance · {result.maintenance} kcal</p>
            <button
              onClick={() => {
                c(result.cal);
                p(result.protein);
              }}
            >
              Use {result.cal} kcal · {result.protein} g
            </button>
          </>
        )}
      </details>
      <Field
        num
        label={i ? "Calorie minimum (kcal)" : "Calorie ceiling (kcal)"}
        v={cal}
        set={c}
      />
      <Field num label="Protein minimum (g)" v={protein} set={p} />
      <p>
        Aim close to your target. There are no extra points for extremes.
        Changes after finalizing start tomorrow.
      </p>
      <button
        className="primary"
        onClick={() => save("target", { goal, cal, protein })}
      >
        Save targets
      </button>
    </>
  );
}
function Sleep({ me, d, save }) {
  const goal = sleepTarget(me, d);
  const [hours, setHours] = state(me.logs[d]?.sleep || "");
  const [targetHours, setTargetHours] = state(goal || "");
  return (
    <div className="stack">
      <section className="panel">
        <h3>
          <Moon /> Sleep goal
        </h3>
        <p>
          Choose your daily goal in hours. Changes after logging sleep apply
          tomorrow.
        </p>
        <Field
          num
          label="Goal (hours)"
          v={targetHours}
          set={setTargetHours}
          max={24}
        />
        <button
          onClick={() =>
            save("sleepTarget", { hours: targetHours }, "Sleep goal saved")
          }
        >
          Save goal
        </button>
      </section>
      <section className="panel">
        <h3>{fmt(d)} · Sleep</h3>
        <p>
          Record the hours you slept for this day. Room members can see this
          entry.
        </p>
        <Field num label="Hours slept" v={hours} set={setHours} max={24} />
        <button
          className="primary"
          disabled={!goal}
          onClick={() => save("sleep", { hours }, "Sleep logged")}
        >
          Save sleep
        </button>
        {!goal && <p>Set your sleep goal first.</p>}
      </section>
    </div>
  );
}
function Diet({ me, d, open, save }) {
  const t = target(me, d);
  return (
    <div className="grid">
      <section className="panel">
        <h3>
          <Utensils />
          {t ? "Weight " + t.goal.toLowerCase() : "Set your diet goal"}
        </h3>
        {t && (
          <>
            <h2>{t.cal} kcal</h2>
            <p>
              {t.goal === "Gain" ? "Minimum" : "Maximum"} calories · At least{" "}
              {t.protein} g protein
            </p>
          </>
        )}
        <button onClick={() => open("Diet targets")}>
          {t ? "Edit" : "Set"} targets
        </button>
      </section>
      {t && (
        <Meals
          key={d + JSON.stringify(me.logs[d]?.meals)}
          {...{ me, d, save, t }}
        />
      )}
    </div>
  );
}
function Meals({ me, d, save, t }) {
  const l = me.logs[d],
    daily = l?.meals?.[0]?.name === "Daily total",
    [i, set] = state(daily ? 1 : 0),
    [items, edit] = state(daily ? [] : l?.meals || []),
    [cal, c] = state(daily ? l.meals[0].cal : 0),
    [protein, p] = state(daily ? l.meals[0].protein : 0),
    [name, n] = state("");
  const list = i ? [{ name: "Daily total", cal, protein }] : items,
    tot = total(list);
  return (
    <section className="panel">
      <h3>
        {fmt(d)} · {l?.final ? "Finalized" : "Nutrition log"}
      </h3>
      <Tabs options={["Meals", "Daily total"]} value={i} set={set} />
      <p>Saving one mode replaces the other for this day.</p>
      {!i && (
        <>
          {items.map((x, j) => (
            <div className="row" key={j}>
              {x.name} · {x.cal} kcal · {x.protein} g
              <button
                aria-label="Remove meal"
                onClick={() => edit(items.filter((_, k) => j !== k))}
              >
                <X />
              </button>
            </div>
          ))}
          <Field label="Meal name" v={name} set={n} />
        </>
      )}
      <div className="actions">
        <Field num label="Calories" v={cal} set={c} />
        <Field num label="Protein (g)" v={protein} set={p} />
      </div>
      {!i && (
        <button
          onClick={async () => {
            if (
              await save(
                "diet",
                { meals: [...items, { name, cal, protein }], final: false },
                "Meal saved · finalize when done",
              )
            ) {
              n("");
              c(0);
              p(0);
            }
          }}
        >
          <Plus />
          Save meal
        </button>
      )}
      <p>
        {tot.cal} / {t.cal} kcal · {tot.protein} / {t.protein} g protein
      </p>
      <button
        className="primary"
        disabled={!i && !!(name || cal || protein)}
        onClick={() =>
          save("diet", { meals: list, final: true }, "Nutrition logged")
        }
      >
        Finalize day
      </button>
    </section>
  );
}

function Graph({ data, unit }) {
  if (!data.length) return <p>No entries yet</p>;
  const vals = data.map((x) => x[1]),
    min = Math.min(...vals),
    max = Math.max(...vals),
    pts = vals.map((v, i) => [
      12 + (i * 316) / Math.max(1, vals.length - 1),
      96 - ((v - min) * 75) / (max - min || 1),
    ]);
  return (
    <>
      <h2>
        {+vals.at(-1).toFixed(2)} {unit}
      </h2>
      <p>
        Since first entry · {+(vals.at(-1) - vals[0]).toFixed(2)} {unit} ·{" "}
        {pct(vals.at(-1), vals[0])}
      </p>
      <svg viewBox="0 0 340 120" width="100%">
        {[20, 60, 100].map((y) => (
          <path
            key={y}
            d={"M0 " + y + "h340"}
            stroke="#393a40"
            strokeDasharray="4 4"
          />
        ))}
        <polyline
          fill="none"
          stroke="#ff722e"
          strokeWidth="3"
          points={pts.join(" ")}
        />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill="#ffbb75">
            <title>{data[i].join(" · ")}</title>
          </circle>
        ))}
      </svg>
      <div className="row">
        <small>{fmt(data[0][0])}</small>
        <small>{fmt(data.at(-1)[0])}</small>
      </div>
      <details>
        <summary>All entries</summary>
        {data
          .slice()
          .reverse()
          .map(([d, v]) => (
            <p key={d}>
              {d} · {v} {unit}
            </p>
          ))}
      </details>
    </>
  );
}
function Progress({ m, r, t }) {
  const logs = Object.entries(m.logs).sort(),
    names = [
      ...new Set(logs.flatMap(([, x]) => x.done?.map((y) => y.name) || [])),
    ],
    [choice, set] = state(""),
    name = choice || names[0];
  const data = logs
    .map(([d, x]) => [d, volume(x.done?.find((y) => y.name === name))])
    .filter((x) => x[1]);
  const weights = Object.entries(m.weights).sort();
  return (
    <div className="stack">
      <section className="panel">
        <h3>
          <Medal />
          Achievements
        </h3>
        <p>
          Best streak · {m.best} days &nbsp; / &nbsp; Lifetime · {m.points[3]}{" "}
          pts
        </p>
        <div className="actions">
          {[1, 7, 30, 100].map((x) => (
            <button
              key={x}
              disabled
              className={m.best >= x ? "selected" : "locked"}
            >
              <Flame />
              {x}d
            </button>
          ))}
        </div>
      </section>
      <section className="panel">
        <h3>Weight {m.goal && " · Goal " + m.goal + " kg"}</h3>
        <Graph data={weights} unit="kg" />
        {weights.length > 1 && (
          <p>
            Since previous weigh-in ·{" "}
            {+(weights.at(-1)[1] - weights.at(-2)[1]).toFixed(2)} kg
          </p>
        )}
      </section>
      {r.gym && (
        <section className="panel">
          <h3>Exercise volume</h3>
          {names.length > 0 && (
            <>
              <select value={name} onChange={(e) => set(e.target.value)}>
                {names.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <p>
                Personal best · {Math.max(...data.map((x) => x[1]))} kg volume
              </p>
            </>
          )}
          <Graph data={data} unit="kg" />
        </section>
      )}
      {r.gym && (
        <section className="panel">
          <h3>Weekly split</h3>
          {week.map((w, i) => {
            const p = plan(m, shift(t, (i - weekday(t) + 7) % 7));
            return (
              <details key={w}>
                <summary>
                  {w} &middot; {p.name || "Unplanned"}
                </summary>
                {p.items.map((x) => (
                  <p key={x.name}>
                    {x.name} &middot;{" "}
                    {x.sets.map((a) => a.kg + " kg × " + a.reps).join(", ")}
                  </p>
                ))}
              </details>
            );
          })}
        </section>
      )}
      {r.sleepFrom && (
        <section className="panel">
          <h3>
            <Moon /> Sleep history
          </h3>
          <Graph
            data={logs
              .filter(([, x]) => x.sleep)
              .map(([date, x]) => [date, x.sleep])}
            unit="hours"
          />
        </section>
      )}
      <section className="panel">
        <h3>Daily history</h3>
        {Object.entries(m.days)
          .reverse()
          .map(([d, x]) => {
            const l = m.logs[d],
              g = target(m, d),
              p = plan(m, d);
            return (
              <details key={d}>
                <summary>
                  {d} · {x.points} pts {x.frozen ? "❄" : x.logged ? "🔥" : ""}
                </summary>
                <Breakdown s={x} />
                {r.gym && (
                  <>
                    <b>{p.name}</b>
                    {p.items.map((a) => {
                      const y = l?.done?.find((z) => z.name === a.name);
                      return (
                        <p key={a.name}>
                          {y ? "✓ " : "Planned · "}
                          {a.name} ·{" "}
                          {(y || a).sets
                            .map((z) => z.kg + "kg × " + z.reps)
                            .join(", ")}
                        </p>
                      );
                    })}
                  </>
                )}
                {g && (
                  <p>
                    {g.goal} · {x.diet.cal}/{g.cal} kcal · {x.diet.protein}/
                    {g.protein} g {l?.final ? "" : "· Unfinalized"}
                  </p>
                )}
                {l?.meals?.map((a, i) => (
                  <p key={i}>
                    {a.name} · {a.cal} kcal · {a.protein} g
                  </p>
                ))}
              </details>
            );
          })}
      </section>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
