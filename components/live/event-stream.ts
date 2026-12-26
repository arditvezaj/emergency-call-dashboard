export interface StreamEvent {
  type: string;
  data: unknown;
}

// The API pings every 25 seconds; silence for longer means a dead connection
const SILENCE_MS = 60_000;

/**
 * Reads one server-sent event connection until it ends. Unlike EventSource it
 * exposes the status code, so an expired session can be told from an outage.
 */
export async function readEvents(
  url: string,
  signal: AbortSignal,
  onOpen: () => void,
  onEvent: (event: StreamEvent) => void,
): Promise<"closed" | "unauthorized"> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.addEventListener("abort", abort);
  let silence = setTimeout(abort, SILENCE_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (res.status === 401) return "unauthorized";
    if (!res.ok || !res.body) return "closed";
    onOpen();

    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return "closed";
      clearTimeout(silence);
      silence = setTimeout(abort, SILENCE_MS);

      buffer += value;
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        let type = "message";
        let data = "";
        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) type = line.slice(6).trim();
          if (line.startsWith("data:")) data += line.slice(5).trim();
        }
        if (data) onEvent({ type, data: JSON.parse(data) });
      }
    }
  } catch {
    return "closed";
  } finally {
    clearTimeout(silence);
    signal.removeEventListener("abort", abort);
    controller.abort();
  }
}
