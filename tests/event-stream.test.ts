import { afterEach, expect, it, vi } from "vitest";
import { readEvents, type StreamEvent } from "@/components/live/event-stream";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const stream = (chunks: (string | Uint8Array)[], close = true) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      const encoder = new TextEncoder();
      for (const chunk of chunks) {
        controller.enqueue(
          typeof chunk === "string" ? encoder.encode(chunk) : chunk,
        );
      }
      if (close) controller.close();
    },
  });

const read = async (response: Response) => {
  vi.stubGlobal("fetch", async () => response);
  const events: StreamEvent[] = [];
  const onOpen = vi.fn();
  const result = await readEvents(
    "/api/live",
    new AbortController().signal,
    onOpen,
    (event) => events.push(event),
  );
  return { events, onOpen, result };
};

it("puts events together that arrive in pieces", async () => {
  const bytes = new TextEncoder().encode(
    'event: notification\ndata: {"title":"Zjarr në Prishtinë"}\n\nevent: ping\ndata: {}\n\n',
  );
  // Cuts through the two bytes of "ë" as well
  const chunks = Array.from(bytes, (byte) => Uint8Array.of(byte));
  const { events, onOpen, result } = await read(new Response(stream(chunks)));
  expect(events).toEqual([
    { type: "notification", data: { title: "Zjarr në Prishtinë" } },
    { type: "ping", data: {} },
  ]);
  expect(onOpen).toHaveBeenCalledOnce();
  expect(result).toBe("closed");
});

it("does not deliver an event that was cut off", async () => {
  const { events } = await read(
    new Response(stream(['data: {"a":1}\n\ndata: {"b":'])),
  );
  expect(events).toEqual([{ type: "message", data: { a: 1 } }]);
});

it("tells an expired session from an outage", async () => {
  const expired = await read(new Response(null, { status: 401 }));
  expect(expired.result).toBe("unauthorized");
  const outage = await read(new Response(null, { status: 502 }));
  expect(outage.result).toBe("closed");
  expect(outage.onOpen).not.toHaveBeenCalled();
});

it("gives up on a connection that went silent", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    const body = stream(["data: 1\n\n"], false);
    const response = new Response(
      body.pipeThrough(new TransformStream(), { signal: init.signal! }),
    );
    return response;
  });
  let ended = false;
  const reading = readEvents(
    "/api/live",
    new AbortController().signal,
    () => undefined,
    () => undefined,
  ).then((result) => {
    ended = true;
    return result;
  });
  await vi.advanceTimersByTimeAsync(59_000);
  expect(ended).toBe(false);
  await vi.advanceTimersByTimeAsync(2_000);
  expect(await reading).toBe("closed");
});
