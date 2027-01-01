import { cookies } from "next/headers";
import { DemoError, demoStream, isDemo } from "@/lib/demo";
import { ACCESS_COOKIE, API_BASE } from "@/lib/session";

export const dynamic = "force-dynamic";

const headers = {
  "Content-Type": "text/event-stream",
  "Cache-Control": "no-cache, no-transform",
  "X-Accel-Buffering": "no",
};

/** Forwards the API's event stream so the token never reaches the browser. */
export async function GET(request: Request) {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;

  if (isDemo) {
    try {
      return new Response(demoStream(token, request.signal), { headers });
    } catch (error) {
      if (error instanceof DemoError) return new Response(null, { status: 401 });
      throw error;
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${API_BASE}/notifications/stream`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream",
      },
      cache: "no-store",
      signal: request.signal,
    });
  } catch {
    return new Response(null, { status: 503 });
  }

  if (!upstream.ok || !upstream.body) {
    return new Response(null, { status: upstream.status === 401 ? 401 : 503 });
  }

  return new Response(upstream.body, { headers });
}
