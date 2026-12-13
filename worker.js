

const ALLOWED_ORIGINS = new Set([

  "https://khuvuontamthuc.com",

  "https://www.khuvuontamthuc.com",

  "https://khuvuontamthuc.vn",

  "https://www.khuvuontamthuc.vn"

]);

const ALLOWED_EVENTS = new Set([

  "page_view",

  "book_select",

  "book_open",

  "audio_play",

  "video_play"

]);

function makeResponse(data, status, origin) {

  const headers = {

    "Content-Type": "application/json; charset=utf-8",

    "Cache-Control": "no-store",

    "Access-Control-Allow-Methods": "POST, OPTIONS",

    "Access-Control-Allow-Headers": "Content-Type",

    "Vary": "Origin"

  };

  if (origin && ALLOWED_ORIGINS.has(origin)) {

    headers["Access-Control-Allow-Origin"] = origin;

  }

  return new Response(JSON.stringify(data), {

    status,

    headers

  });

}

export default {

  async fetch(request, env) {

    const origin = request.headers.get("Origin") || "";

    const url = new URL(request.url);

    if (request.method === "OPTIONS") {

      if (!ALLOWED_ORIGINS.has(origin)) {

        return new Response(null, { status: 403 });

      }

      return new Response(null, {

        status: 204,

        headers: {

          "Access-Control-Allow-Origin": origin,

          "Access-Control-Allow-Methods": "POST, OPTIONS",

          "Access-Control-Allow-Headers": "Content-Type",

          "Access-Control-Max-Age": "86400",

          "Vary": "Origin"

        }

      });

    }

    if (request.method === "GET" && url.pathname === "/") {

      return makeResponse({

        status: "active",

        garden: "Khu Vườn Tâm Thức",

        message: "The garden is listening."

      }, 200, origin);

    }

    if (request.method !== "POST" || url.pathname !== "/collect") {

      return makeResponse({ error: "Not found" }, 404, origin);

    }

    if (!ALLOWED_ORIGINS.has(origin)) {

      return makeResponse({ error: "Origin not allowed" }, 403, origin);

    }

    if (!env.GARDEN_ANALYTICS) {

      return makeResponse({ error: "Analytics binding missing" }, 500, origin);

    }

    let body;

    try {

      body = await request.json();

    } catch {

      return makeResponse({ error: "Invalid JSON" }, 400, origin);

    }

    const event = String(body.event || "");

    if (!ALLOWED_EVENTS.has(event)) {

      return makeResponse({ error: "Invalid event" }, 400, origin);

    }

    const page = String(body.page || "/").slice(0, 200);

    const title = String(body.title || "").slice(0, 120);

    const section = String(body.section || "").slice(0, 60);

    try {

      env.GARDEN_ANALYTICS.writeDataPoint({

        blobs: [event, page, title, section],

        doubles: [1],

        indexes: ["khu-vuon-tam-thuc"]

      });

      return makeResponse({ success: true }, 200, origin);

    } catch {

      return makeResponse({ error: "Could not record event" }, 500, origin);

    }

  }

};
