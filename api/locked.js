import { handle } from "../backend.js";
export default function handler(req, res) {
  return handle(req, res, false);
}
