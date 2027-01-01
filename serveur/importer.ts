// Lit une page de recette (données schema.org) et la rend à l'appli. Il faut la clé de la famille.
const PAGE = "https://celyanmemory.github.io";
const tete = { "Access-Control-Allow-Origin": PAGE, "Access-Control-Allow-Headers": "content-type, apikey", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const rend = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...tete, "Content-Type": "application/json" } });

export function adresse(t: string, base?: string): URL {
  const u = new URL(t, base), h = u.hostname.toLowerCase();
  if (!/^https?:$/.test(u.protocol) || u.port || u.username || u.password || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) || /\.(local|internal|localhost|arpa)$/.test(h)) throw Error("adresse");
  u.protocol = "https:";
  return u;
}
async function page(t: string): Promise<[string, string]> {
  const fin = AbortSignal.timeout(12000);
  let u = adresse(t);
  for (let i = 0; i < 6; i++) {
    const r = await fetch(u, { redirect: "manual", signal: fin, headers: { "User-Agent": "Mozilla/5.0 (compatible; CoursesEtRepas/1.0)", "Accept": "text/html", "Accept-Language": "fr" } });
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) { await r.body?.cancel(); u = adresse(r.headers.get("location")!, u.href); continue; }
    if (!r.ok || !r.body) { await r.body?.cancel(); throw Error("site " + r.status); }
    const d = new TextDecoder(/charset=["']?([\w-]+)/i.exec(r.headers.get("content-type") || "")?.[1] || "utf-8");
    let s = "", n = 0;
    for await (const b of r.body) { n += b.length; s += d.decode(b, { stream: true }); if (n > 4e6) break; }
    return [s, u.origin + u.pathname];
  }
  throw Error("redirections");
}
// deno-lint-ignore no-explicit-any
type X = any;
const liste = (x: X): X[] => x == null ? [] : Array.isArray(x) ? x : [x];
function cherche(x: X, p = 0): X {
  if (!x || typeof x !== "object" || p > 8) return null;
  if (!Array.isArray(x) && liste(x["@type"]).some((t) => /(^|\/)Recipe$/.test(String(t)))) return x;
  for (const v of Array.isArray(x) ? x : Object.values(x)) { const r = cherche(v, p + 1); if (r) return r; }
  return null;
}
const pas = (x: X): string[] => typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(pas) : x?.itemListElement ? pas(x.itemListElement) : x?.text ? [String(x.text)] : x?.name ? [String(x.name)] : [];
const duree = (t: X) => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(String(t || "")); return m ? +(m[1] || 0) * 1440 + +(m[2] || 0) * 60 + +(m[3] || 0) : 0; };
export function recette(html: string) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let j; const t = m[1].replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, "").trim();
    try { j = JSON.parse(t); } catch { try { j = JSON.parse(t.replace(/[\u0000-\u001f]+/g, " ")); } catch { continue; } }
    const r = cherche(j); if (!r) continue;
    const ing = liste(r.recipeIngredient ?? r.ingredients).map(String).filter(Boolean); if (!ing.length) continue;
    const im = liste(r.image).map((x) => typeof x === "string" ? x : x?.url || x?.contentUrl).find((x) => /^https:\/\//.test(String(x)));
    return { titre: String(r.name || "").slice(0, 300), ppl: +(liste(r.recipeYield).map((y) => /\d+/.exec(String(y))?.[0]).find(Boolean) || 0),
      photo: im ? String(im).slice(0, 600) : "", minutes: duree(r.totalTime) || duree(r.prepTime) + duree(r.cookTime), ingredients: ing.slice(0, 80).map((t) => t.slice(0, 300)), etapes: pas(r.recipeInstructions).slice(0, 80).map((t) => t.slice(0, 3000)) };
  }
  return null;
}
async function servir(q: Request): Promise<Response> {
  if (q.method === "OPTIONS") return new Response(null, { headers: tete });
  if (q.method !== "POST" && q.method !== "GET") return rend({ erreur: "methode" }, 405);
  let b: X = {}; try { if (q.method === "POST") b = JSON.parse((await q.text()).slice(0, 5000)); } catch { return rend({ erreur: "demande" }, 400); }
  // La clé est vérifiée par la base, comme pour le reste de l'appli
  const v = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/lire", { method: "POST", headers: { apikey: Deno.env.get("SUPABASE_ANON_KEY")!, "Content-Type": "application/json" }, body: JSON.stringify({ cle: String(b?.cle || ""), depuis: 9007199254740991 }) });
  if (!v.ok) { const e = await v.json().catch(() => ({})); return e.code === "42501" ? rend({ erreur: "cle" }, 403) : rend({ erreur: "service" }, 502); }
  await v.body?.cancel();
  try { const [h, u] = await page(String(b.url || "")), r = recette(h); return r ? rend({ ...r, source: u }) : rend({ erreur: "pas de recette" }, 422); }
  catch (e) { return rend({ erreur: (e as Error).message === "adresse" ? "adresse" : "site" }, 422); }
}
if (typeof Deno !== "undefined") Deno.serve(servir);
