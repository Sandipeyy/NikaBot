export interface Env {
  APP_NAME?: string;
}

const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff"
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json(
        { ok: true, service: env.APP_NAME ?? "NikaBot API", status: "available" },
        { headers }
      );
    }

    return Response.json(
      { error: "Not found" },
      { status: 404, headers }
    );
  }
};
