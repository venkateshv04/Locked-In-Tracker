import { randomUUID } from "node:crypto";
import pg from "pg";
import fs from "node:fs";
import { act, check, seed, view } from "./api.js";
import { day } from "./rules.js";
// Public Supabase client settings. Database credentials stay on Vercel.
const {
  SUPABASE_URL: url = "https://mzsmzksgdedgtqvmrmhp.supabase.co",
  SUPABASE_KEY: key = "sb_publishable_zPkyQQjK8xhuea1Zs0YE-Q_MkJTjegT",
  DATABASE_URL,
} = process.env;
const ready = Boolean(
  url && key?.startsWith("sb_publishable_") && DATABASE_URL,
);
const pool = ready
  ? new pg.Pool({
      connectionString: DATABASE_URL,
      ssl: {
        rejectUnauthorized: true,
        ...(process.env.SUPABASE_DB_CA
          ? { ca: process.env.SUPABASE_DB_CA.replace(/\\n/g, "\n") }
          : {}),
      },
      max: 2,
      connectionTimeoutMillis: 8000,
    })
  : null;
let initialized;
export async function handle(req, res, local = false) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method === "GET")
    return res.json(
      local ? { local } : ready ? { url, key } : { missing: true },
    );
  if (req.method !== "POST" || !req.body || typeof req.body !== "object")
    return res.status(400).json({ error: "Invalid request" });
  if (!local && !ready)
    return res.status(503).json({ error: "Finish server configuration" });
  const file = process.env.PREVIEW_FILE || "preview.json";
  let c;
  try {
    const t = day(),
      b = req.body;
    let u, db;
    if (local) {
      const n = [
        "Alex Morgan",
        "Priya Rao",
        "Vikram Shah",
        "Maya Das",
        "New member",
      ][b.demo];
      check(typeof n === "string" && Number.isInteger(b.demo));
      u = { id: "demo" + b.demo, name: n };
      db = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : seed(t);
    } else {
      const response = await fetch(url + "/auth/v1/user", {
        headers: {
          apikey: key,
          authorization: req.headers.authorization || "",
        },
      });
      if (!response.ok)
        return res.status(401).json({ error: "Please sign in again" });
      const user = await response.json();
      check(user.app_metadata?.provider === "google", "Sign in with Google");
      u = {
        id: user.id,
        name: String(user.user_metadata?.full_name || "Athlete").slice(0, 60),
      };
      initialized ??= pool
        .query(
          "CREATE SCHEMA IF NOT EXISTS locked_in; CREATE TABLE IF NOT EXISTS locked_in.state (id int primary key, data jsonb); INSERT INTO locked_in.state VALUES (1, '{\"rooms\":[]}') ON CONFLICT DO NOTHING",
        )
        .catch((e) => {
          initialized = null;
          throw e;
        });
      await initialized;
      if (!b.op && b.version) {
        const current = (
          await pool.query(
            "SELECT data->>'version' AS version FROM locked_in.state WHERE id=1",
          )
        ).rows[0];
        if (b.version === [current.version, t, u.id].join("/"))
          return res.json({ same: true });
      }
      c = await pool.connect();
      await c.query("BEGIN");
      db = (
        await c.query(
          "SELECT data FROM locked_in.state WHERE id=1" +
            (b.op ? " FOR UPDATE" : ""),
        )
      ).rows[0].data;
    }
    if (b.op) {
      act(db, u, b, t);
      db.version = randomUUID();
    }
    if (local && (b.op || !fs.existsSync(file))) {
      fs.writeFileSync(file + ".tmp", JSON.stringify(db));
      fs.renameSync(file + ".tmp", file);
    }
    if (c) {
      if (b.op)
        await c.query("UPDATE locked_in.state SET data=$1 WHERE id=1", [db]);
      await c.query("COMMIT");
    }
    const version = [db.version, t, u.id].join("/");
    res.json(
      !b.op && b.version === version
        ? { same: true }
        : { ...view(db, u, t), version },
    );
  } catch (e) {
    if (c) await c.query("ROLLBACK");
    const bad = e.name === "ZodError";
    if (!bad) console.error(e.message);
    res
      .status(400)
      .json({
        error: bad
          ? "Check names, positive weights, sets and nutrition values. Avoid duplicate exercises."
          : e.stack?.includes("at check (")
            ? e.message
            : "Could not sync. Please try again.",
      });
  } finally {
    c?.release();
  }
}
