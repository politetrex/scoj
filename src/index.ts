export interface Env {
  scoj_db: D1Database;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    // GET / — list tables (sanity check the binding works)
    if (request.method === "GET" && pathname === "/") {
      const { results } = await env.scoj_db
        .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        .all();
      return Response.json({ tables: results });
    }

    // POST /posts — write
    if (request.method === "POST" && pathname === "/posts") {
      const { title, body } = await request.json<{ title: string; body: string }>();
      const r = await env.scoj_db
        .prepare("INSERT INTO posts (title, body) VALUES (?, ?)")
        .bind(title, body)
        .run();
      return Response.json({ id: r.meta.last_row_id });
    }

    // GET /posts — read
    if (request.method === "GET" && pathname === "/posts") {
      const { results } = await env.scoj_db
        .prepare("SELECT * FROM posts ORDER BY created_at DESC LIMIT 50")
        .all();
      return Response.json(results);
    }

    return new Response("Not found", { status: 404 });
  },
};
