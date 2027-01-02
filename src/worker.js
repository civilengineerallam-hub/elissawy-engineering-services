import { DurableObject } from "cloudflare:workers";

export class Requests extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.db = ctx.storage.sql;
    this.db.exec("CREATE TABLE IF NOT EXISTS r(id INTEGER PRIMARY KEY, at TEXT, name TEXT, company TEXT, contact TEXT, service TEXT, details TEXT)");
  }
  add(r) {
    // حد أقصى للطلبات الجديدة في الساعة ضد الإزعاج
    const recent = this.db.exec("SELECT COUNT(*) n FROM r WHERE at > ?", new Date(Date.now() - 3600000).toISOString()).one().n;
    if (recent >= 30) return false;
    this.db.exec("INSERT INTO r(at,name,company,contact,service,details) VALUES(?,?,?,?,?,?)",
      new Date().toISOString(), r.name, r.company, r.contact, r.service, r.details);
    return true;
  }
  list() { return this.db.exec("SELECT * FROM r ORDER BY id DESC LIMIT 500").toArray(); }
  remove(id) { this.db.exec("DELETE FROM r WHERE id=?", id); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api/requests") return env.ASSETS.fetch(request);
    const store = env.REQUESTS.get(env.REQUESTS.idFromName("main"));

    if (request.method === "POST") {
      const body = await request.json().catch(() => null);
      if (!body || body.website) return new Response("bad request", { status: 400 });
      const clean = (k, n) => String(body[k] || "").trim().slice(0, n);
      const r = { name: clean("name", 100), company: clean("company", 100), contact: clean("contact", 120), service: clean("service", 80), details: clean("details", 3000) };
      if (!r.name || !r.contact) return new Response("missing", { status: 400 });
      return new Response(null, { status: (await store.add(r)) ? 201 : 429 });
    }

    const auth = request.headers.get("Authorization");
    if (!env.ADMIN_PASSWORD || auth !== "Bearer " + encodeURIComponent(env.ADMIN_PASSWORD))
      return new Response("unauthorized", { status: 401 });
    if (request.method === "DELETE") {
      await store.remove(Number(url.searchParams.get("id")));
      return new Response(null, { status: 204 });
    }
    return Response.json(await store.list(), { headers: { "Cache-Control": "no-store" } });
  },
};
