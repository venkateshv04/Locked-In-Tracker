import express from "express";
import { handle } from "./backend.js";
const app = express(),
  port = Number(process.env.PORT || 4173);
app.use(express.json({ limit: "256kb" }));
app.all("/api/locked", (req, res) =>
  ["localhost", "127.0.0.1"].includes(req.hostname)
    ? handle(req, res, true)
    : res.sendStatus(403),
);
app.use(express.static("dist"));
export const server = app.listen(port, "127.0.0.1", () =>
  console.log("Local preview on " + port),
);
