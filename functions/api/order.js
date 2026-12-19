// Same-origin proxy so checkout does not call workers.dev from the browser.
// Some browsers and blockers reject that host and surface it as "Failed to fetch".
export async function onRequest(context) {
  const request = context.request;

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (request.method !== "POST") {
    return json({ success: false, message: "Method not allowed." }, 405);
  }

  try {
    const body = await request.text();
    const upstream = await fetch(
      "https://harmonyx-proxy.pturpin2016.workers.dev/api/order",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body,
      }
    );
    const text = await upstream.text();
    return new Response(
      text ||
        JSON.stringify({
          success: false,
          message: "Empty response from the order service.",
        }),
      {
        status: upstream.status || 502,
        headers: {
          "Content-Type":
            upstream.headers.get("Content-Type") ||
            "application/json; charset=UTF-8",
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (err) {
    return json(
      {
        success: false,
        message:
          "The order service could not be reached. Please try again in a moment.",
      },
      502
    );
  }
}

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "Cache-Control": "no-store",
    },
  });
}
