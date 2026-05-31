export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "connected", message: "SSE stream ready" })}\n\n`));
      const interval = setInterval(() => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "heartbeat", time: Date.now() })}\n\n`));
      }, 30000);
      const cleanup = () => { clearInterval(interval); controller.close(); };
      const handleEvent = (event: CustomEvent) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event.detail)}\n\n`));
        } catch { cleanup(); }
      };
      if (typeof addEventListener !== "undefined") {
        addEventListener("taskflow-event" as keyof WindowEventMap, handleEvent as EventListener);
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive"
    }
  });
}
