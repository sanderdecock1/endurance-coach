// Which 3D exercise belongs to a strength step, and the catalogue that the coach picks from. The JavaScript twin of tools/strength_moves.py (tests/test_moves.mjs).
// The list is /coach/moves.json, made by tools/build_cloud.py when the 3D files come along (docs/cloud.md). Without it everything about 3D stays hidden.
import { Refused } from "./docs.js";
const SKIP = /^(warm|cool)[- ]?(up|down)|^stretch|^mobility|^rest$/i, KIND = ["", "barbell", "dumbbell", "bodyweight", "machine", "cable", "kettlebell", "band", "banded"];
const words = t => (t.toLowerCase().replace(/\([^)]*\)/g, " ").replaceAll("-", " ").replaceAll("’", "'").replace(/\b(push|pull|chin|step|sit) up/g, "$1up").match(/[a-z0-9']+/g) || []).map(w => w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** data: {list: [[id, name, group, main muscle]], rules, notes} */
export function catalogue({ list, rules, notes }) {
  const full = list.map(([id, name]) => [id, words(name)]), ids = new Set(list.map(e => e[0])), keys = Object.keys(rules), exactly = Object.fromEntries(list.map(([id, name]) => [name.toLowerCase(), id]));
  function byName(t) {
    const w = words(t); if (!w.length) return [];
    const one = full.find(([, n]) => same(n, w)); if (one) return [one[0]];
    let best = null;   // which version when the name does not say; any other difference is not a match
    for (const [id, n] of full) { const more = n.filter(q => !w.includes(q)); if (more.length > 1 || !w.every(q => n.includes(q)) || !more.every(q => KIND.includes(q))) continue; const k = more.length ? KIND.indexOf(more[0]) : 0; if (!best || k < best[0] || (k === best[0] && id < best[1])) best = [k, id]; }
    return best ? [best[1]] : [];
  }
  /** -> {ids, note} for the name of one step, for example "Pull-ups + push-ups" */
  function find(name) {
    const whole = name.trim().toLowerCase(); if (exactly[whole] && !rules[whole]) return { ids: [exactly[whole]], note: "" };   // also names with "/" or brackets
    const ids = []; let note = "";
    for (const part of name.replace(/^[^:+]+:\s*/, "").split(/\+|\/(?=\s)|\bsuperset\b/)) {
      const p = part.trim().toLowerCase(); if (!p || SKIP.test(p)) continue;
      const rule = keys.filter(r => p.includes(r)).reduce((a, b) => a && a.length >= b.length ? a : b, null), exact = byName(p), own = exact.length && (!rule || words(p).length > words(rule).length);
      for (const i of own ? exact : rule ? rules[rule] : []) if (!ids.includes(i)) ids.push(i);
      if (rule && notes[rule] && !own) note = notes[rule];
    }
    return { ids, note };
  }
  /** gives every step its `moves`. -> the names without an exercise */
  function tag(steps, missing = []) {
    for (const st of steps || []) {
      if (!st || typeof st !== "object") continue; if ("repeat" in st) { tag(st.steps, missing); continue; }
      const name = String(st.name || ""), own = (Array.isArray(st.moves) ? st.moves : []).filter(i => ids.has(i)); delete st.moves; if (own.length) { st.moves = own; continue; }   // an id that does not exist never stops the page
      const f = find(name); if (f.ids.length) st.moves = f.ids; else if (name && !SKIP.test(name) && !missing.includes(name)) missing.push(name); if (f.note) st.moves_note = f.note;
    }
    return missing;
  }
  /** for the coach: names that hold every word, in the name, the group or the main muscle */
  function search(text, max = 60) {
    const w = words(String(text || "")); if (!w.length) throw new Refused("search needs a word, such as squat, hip or band");
    const hits = list.filter(e => { const t = words(e.slice(1).join(" ")); return w.every(q => t.some(x => x.startsWith(q))); });
    return { found: hits.length, exercises: hits.slice(0, max).map(([, name, group, muscle]) => ({ name, group, muscle })) };
  }
  return { find, tag, search };
}
let kept;
/** the catalogue, or null when this site has no 3D files */
export async function moves(env) {
  if (kept !== undefined) return kept;
  const r = await env.ASSETS.fetch(new Request("https://assets.local/coach/moves.json")); if (r.status !== 404 && !r.ok) throw new Error("The list of exercises did not load.");
  return kept = r.ok ? catalogue(await r.json()) : null;
}
