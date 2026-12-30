// The chat with the coach. The site only keeps the messages; the program on the PC (tools/coachchat) asks for work and writes the answers.
//   owner : GET /api/chat?since=, POST /api/chat {text, view}, POST /api/chat/new, PUT /api/chat/:id {do: "apply"|"dismiss"}
//   admin : POST /api/coach/hello|beat, GET /api/coach/next?wait=, PUT /api/coach/reply/:id {text, state, note, card, pstate}
const COLS = "id,role,text,state,note,card,pstate,created_at,updated_at", MAX = 2000;
const now = () => new Date().toISOString(), sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async (env, k) => (await env.DB.prepare("SELECT v FROM kv WHERE k=?").bind(k).first())?.v || null;
const set = (env, k, v) => env.DB.prepare("INSERT INTO kv(k,v,updated_at) VALUES(?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v, updated_at=excluded.updated_at").bind(k, v, now()).run();
const out = r => ({ ...r, card: r.card ? JSON.parse(r.card) : null });

export async function chat(req, env, url, { owner, admin, json, body }) {
  const p = url.pathname, m = req.method; let mm;

  if (p.startsWith("/api/coach/")) {
    if (!admin) return json({ error: "admin only" }, 403);
    if (p === "/api/coach/hello" && m === "POST") { // the program (re)started: what it was busy with will never be finished
      await set(env, "coach_seen", now());
      const a = await env.DB.prepare("UPDATE chat SET state='error', note=NULL, text='My computer restarted while I was answering. Please send it again.', updated_at=? WHERE role='coach' AND state='working'").bind(now()).run();
      const b = await env.DB.prepare("UPDATE chat SET pstate='failed', note='The PC restarted during this change. Check your plan and Garmin before you ask again.', updated_at=? WHERE pstate='applying'").bind(now()).run();
      await env.DB.prepare("UPDATE courses SET state='failed', note='The PC restarted while it was sending. Try again.', updated_at=? WHERE state='working'").bind(now()).run();
      return json({ ok: true, answers: a.meta.changes, changes: b.meta.changes });
    }
    if (p === "/api/coach/beat" && m === "POST") { await set(env, "coach_seen", now()); return json({ ok: true }); }
    if (p === "/api/coach/next" && m === "GET") { // waits up to 8 s for work, so the PC needs few requests and still answers quickly
      const end = Date.now() + 1000 * Math.max(0, Math.min(8, Number(url.searchParams.get("wait")) || 0)); await set(env, "coach_seen", now());
      await env.DB.prepare("UPDATE courses SET state='failed', note='Your PC was off for more than a day. Send it again if you still want it.', updated_at=? WHERE state='queued' AND created_at<?").bind(now(), new Date(Date.now() - 864e5).toISOString()).run();
      for (;;) { // one light question every 2 s: a request gets 10 ms of computing for free and each question costs almost 1 ms (15 s with one a second gave error 1102)
        const w = (await env.DB.prepare("SELECT EXISTS(SELECT 1 FROM chat WHERE pstate='queued') OR EXISTS(SELECT 1 FROM chat WHERE state='queued') OR EXISTS(SELECT 1 FROM courses WHERE state='queued') w").first())?.w;
        if (!w) { if (Date.now() >= end) return json({ job: null }); await sleep(2000); continue; }
        const ap = await env.DB.prepare("UPDATE chat SET pstate='applying', updated_at=? WHERE id=(SELECT id FROM chat WHERE pstate='queued' ORDER BY updated_at LIMIT 1) AND pstate='queued' RETURNING id,conv").bind(now()).first();
        if (ap) return json({ job: { kind: "apply", id: ap.id, conv: ap.conv } });
        const q = await env.DB.prepare("UPDATE chat SET state='done', updated_at=? WHERE id=(SELECT id FROM chat WHERE role='me' AND state='queued' ORDER BY id LIMIT 1) AND state='queued' RETURNING id,conv,text,view,created_at").bind(now()).first();
        if (q) {
          const r = await env.DB.prepare("INSERT INTO chat(conv,role,state,note,reply_to,created_at,updated_at) VALUES(?,'coach','working','Reading your message',?,?,?) RETURNING id").bind(q.conv, q.id, now(), now()).first();
          return json({ job: { kind: "message", id: r.id, conv: q.conv, text: q.text, view: q.view, sent: q.created_at } });
        }
        const cs = await env.DB.prepare("UPDATE courses SET state='working', updated_at=? WHERE id=(SELECT id FROM courses WHERE state='queued' ORDER BY id LIMIT 1) AND state='queued' RETURNING id,sport,name,route").bind(now()).first();
        if (cs) return json({ job: { kind: "course", ...cs, route: JSON.parse(cs.route) } });
        if (Date.now() >= end) return json({ job: null }); await sleep(2000);
      }
    }
    if ((mm = p.match(/^\/api\/coach\/course\/(\d+)$/)) && m === "PUT") {
      const b = await body(req); if (!["done", "saved", "failed"].includes(b.state)) return json({ error: "bad state" }, 400);
      const r = await env.DB.prepare("UPDATE courses SET state=?, note=?, updated_at=? WHERE id=?").bind(b.state, b.note == null ? null : String(b.note).slice(0, 300), now(), Number(mm[1])).run(); return r.meta.changes ? json({ ok: true }) : json({ error: "no such route" }, 404);
    }
    if ((mm = p.match(/^\/api\/coach\/reply\/(\d+)$/)) && m === "PUT") {
      const b = await body(req), keys = ["text", "state", "note", "card", "pstate"].filter(k => b[k] !== undefined);
      if (!keys.length || (b.state && !["working", "done", "error"].includes(b.state)) || (b.pstate && !["open", "applied", "failed", "dismissed"].includes(b.pstate))) return json({ error: "bad reply" }, 400);
      const v = keys.map(k => k === "card" ? (b.card ? JSON.stringify(b.card) : null) : b[k] === null ? null : String(b[k]).slice(0, 20000));
      if (b.card) await env.DB.prepare("UPDATE chat SET pstate='dismissed', updated_at=? WHERE pstate='open' AND id<>?").bind(now(), Number(mm[1])).run(); // only the newest proposal can be used
      const r = await env.DB.prepare(`UPDATE chat SET ${keys.map(k => k + "=?").join(",")}, updated_at=? WHERE id=? AND role='coach'`).bind(...v, now(), Number(mm[1])).run();
      return r.meta.changes ? json({ ok: true }) : json({ error: "no such answer" }, 404);
    }
    return json({ error: "not found" }, 404);
  }

  const conv = await get(env, "chat_conv") || "1";
  if (p === "/api/chat" && m === "GET") {
    const since = url.searchParams.get("since") || "", at = now();
    const r = await env.DB.prepare(`SELECT ${COLS} FROM (SELECT * FROM chat WHERE conv=? AND updated_at>=? ORDER BY id DESC LIMIT 100) ORDER BY id`).bind(conv, since).all(), seen = await get(env, "coach_seen");
    return json({ conv, at, online: !!seen && Date.now() - Date.parse(seen) < 75e3, messages: (r.results || []).map(out) });
  }
  if (p === "/api/chat" && m === "POST") {
    const { text, view } = await body(req), t = String(text || "").trim(); if (!t) return json({ error: "Write something first" }, 400);
    if (t.length > MAX) return json({ error: `That is too long for one message (at most ${MAX} characters)` }, 400);
    const n = await env.DB.prepare("SELECT SUM(state='queued') q, SUM(created_at>?) h FROM chat WHERE role='me'").bind(new Date(Date.now() - 36e5).toISOString()).first();
    if ((n?.q || 0) >= 5) return json({ error: "Five messages are waiting already. Your coach reads them first." }, 429);
    if ((n?.h || 0) >= 60) return json({ error: "That's a lot of messages in one hour. Try again a little later." }, 429);
    const r = await env.DB.prepare("INSERT INTO chat(conv,role,text,state,view,created_at,updated_at) VALUES(?,'me',?,'queued',?,?,?) RETURNING id").bind(conv, t, String(view || "").slice(0, 60), now(), now()).first();
    return json({ ok: true, id: r.id });
  }
  if (p === "/api/chat/new" && m === "POST") {
    await env.DB.prepare("UPDATE chat SET pstate='dismissed', updated_at=? WHERE pstate='open'").bind(now()).run();
    const c = String(Date.now()); await set(env, "chat_conv", c); return json({ ok: true, conv: c });
  }
  if ((mm = p.match(/^\/api\/chat\/(\d+)$/)) && m === "PUT") {
    const to = { apply: "queued", dismiss: "dismissed" }[(await body(req)).do]; if (!to) return json({ error: "bad action" }, 400);
    const r = await env.DB.prepare("UPDATE chat SET pstate=?, note=NULL, updated_at=? WHERE id=? AND pstate='open'").bind(to, now(), Number(mm[1])).run();
    return r.meta.changes ? json({ ok: true }) : json({ error: "This proposal can't be used any more. Ask again." }, 409);
  }
  return json({ error: "not found" }, 404);
}
