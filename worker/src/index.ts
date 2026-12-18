interface Env { DB: D1Database; ALLOWED_ORIGIN: string }
interface D1Database { prepare(sql: string): { bind(...v: unknown[]): { all<T>(): Promise<{ results: T[] }>; run(): Promise<unknown>; first<T>(): Promise<T | null> } } }

function cors(env: Env): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || 'https://ai-auto-factory.pages.dev',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}
function json(env: Env, data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors(env) } });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(env) });
    if (url.pathname === '/api/projects' && request.method === 'GET') {
      const rows = await env.DB.prepare('SELECT id, name, idea, status, phase_index, deploy_url, created_at, updated_at FROM projects ORDER BY updated_at DESC LIMIT 100').bind().all();
      return json(env, { projects: rows.results });
    }
    if (url.pathname === '/api/projects' && request.method === 'POST') {
      const body = await request.json() as Record<string, unknown>;
      const name = String(body.name ?? '').trim().slice(0, 120);
      const idea = String(body.idea ?? '').trim().slice(0, 2000);
      if (!name || !idea) return json(env, { error: 'name and idea are required' }, 400);
      const count = await env.DB.prepare('SELECT COUNT(*) AS c FROM projects').bind().first<{ c: number }>();
      if ((count?.c ?? 0) >= 200) return json(env, { error: 'project limit reached' }, 429);
      const id = `project-${Date.now()}`;
      const today = new Date().toISOString().slice(0, 10);
      await env.DB.prepare('INSERT INTO projects (id, name, idea, status, phase_index, deploy_url, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, name, idea, '企画中', 0, '', today, today).run();
      return json(env, { id, name, idea, status: '企画中' }, 201);
    }
    return json(env, { error: 'not found' }, 404);
  },
};
