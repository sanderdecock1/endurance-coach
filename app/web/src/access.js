// The login in the cloud: Cloudflare Access stands in front of the Worker and signs every request. Here the signature is checked again, so a mistake in the settings of Access opens nothing.
// Settings: ACCESS_TEAM (name.cloudflareaccess.com), ACCESS_AUD (the tag of the application), OWNER_EMAIL. Without ACCESS_AUD the PIN of the local setup is used (worker.js).
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), part = s => JSON.parse(new TextDecoder().decode(bytes(s)));
let certs = { team: null, at: 0, keys: {} };
async function key(team, kid) {
  if (certs.team !== team || Date.now() - certs.at > 36e5 || (!certs.keys[kid] && Date.now() - certs.at > 6e4)) {   // Cloudflare changes its keys now and then
    const r = await fetch(`https://${team}/cdn-cgi/access/certs`); if (!r.ok) throw new Error("certs " + r.status);
    const keys = {}; for (const k of (await r.json()).keys || []) keys[k.kid] = await crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    certs = { team, at: Date.now(), keys };
  }
  return certs.keys[kid];
}
export const cloud = env => !!env.ACCESS_AUD;
const seen = new WeakMap();
/** 200 = the owner, 401 = nobody, 403 = somebody else */
export function who(req, env) { if (!seen.has(req)) seen.set(req, look(req, env)); return seen.get(req); }   // once for each request
async function look(req, env) {
  const t = req.headers.get("cf-access-jwt-assertion"); if (!t || !env.ACCESS_TEAM || !env.OWNER_EMAIL) return 401;
  try {
    const [h, p, s] = t.split("."), head = part(h), c = part(p), now = Date.now() / 1000; if (head.alg !== "RS256") return 401;
    const k = await key(env.ACCESS_TEAM, head.kid); if (!k || !await crypto.subtle.verify("RSASSA-PKCS1-v1_5", k, bytes(s), new TextEncoder().encode(`${h}.${p}`))) return 401;
    if (!(c.exp > now) || (c.nbf && c.nbf > now + 60) || c.iss !== `https://${env.ACCESS_TEAM}` || ![].concat(c.aud).includes(env.ACCESS_AUD)) return 401;
    return String(c.email || "").toLowerCase() === env.OWNER_EMAIL.trim().toLowerCase() ? 200 : 403;
  } catch { return 401; }
}
/** a page of somebody else may not send changes with the owner's login */
export const foreign = (req, url) => !["GET", "HEAD"].includes(req.method) && !!req.headers.get("origin") && req.headers.get("origin") !== url.origin;
