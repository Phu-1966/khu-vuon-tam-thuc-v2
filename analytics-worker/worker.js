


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

    "Vary": "Origin"

  };

  if (origin && ALLOWED_ORIGINS.has(origin)) {

    headers["Access-Control-Allow-Origin"] = origin;

    headers["Access-Control-Allow-Methods"] = "POST, GET, OPTIONS";

    headers["Access-Control-Allow-Headers"] = "Content-Type";

  }

  return new Response(JSON.stringify(data), {

    status,

    headers

  });

}

function cleanText(value, maxLength = 200) {

  if (typeof value !== "string") return "";

  return value.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, maxLength);

}

export default {

  async fetch(request, env) {

    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {

      if (!ALLOWED_ORIGINS.has(origin)) {

        return new Response(null, { status: 403 });

      }

      return new Response(null, {

        status: 204,

        headers: {

          "Access-Control-Allow-Origin": origin,

          "Access-Control-Allow-Methods": "POST, GET, OPTIONS",

          "Access-Control-Allow-Headers": "Content-Type",

          "Access-Control-Max-Age": "86400",

          "Vary": "Origin"

        }

      });

    }

    if (request.method === "GET") {

      return makeResponse({

        status: "ok",

        service: "Khu Vuon Tam Thuc Analytics",

        message: "Worker is running."

      }, 200, origin);

    }

    if (request.method !== "POST") {

      return makeResponse({ error: "Method not allowed" }, 405, origin);

    }

    if (!ALLOWED_ORIGINS.has(origin)) {

      return makeResponse({ error: "Origin not allowed" }, 403, null);

    }

    if (!env.GARDEN_ANALYTICS) {

      return makeResponse({

        error: "Analytics Engine binding GARDEN_ANALYTICS is not configured."

      }, 503, origin);

    }

    let data;

    try {

      data = await request.json();

    } catch {

      return makeResponse({ error: "Invalid JSON" }, 400, origin);

    }

    const event = cleanText(data.event, 40);

    if (!ALLOWED_EVENTS.has(event)) {

      return makeResponse({ error: "Invalid event" }, 400, origin);

    }

    const path = cleanText(data.path, 300);

    const title = cleanText(data.title, 200);

    const section = cleanText(data.section, 100);

    try {

      env.GARDEN_ANALYTICS.writeDataPoint({

        blobs: [event, path, title, section],

        doubles: [1]

      });

      return makeResponse({ success: true }, 200, origin);

    } catch (error) {

      return makeResponse({

        error: "Unable to record event."

      }, 500, origin);

    }

  }

};
