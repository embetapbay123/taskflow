"use client";

import { useEffect, useRef, useCallback } from "react";

type EventHandler = (event: Record<string, unknown>) => void;

export function useEventStream(handlers: Record<string, EventHandler>) {
  const eventSourceRef = useRef<EventSource | null>(null);

  const connect = useCallback(() => {
    if (eventSourceRef.current) return;

    const es = new EventSource("/api/stream");
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as Record<string, unknown>;
        const type = String(data.type ?? "");
        if (handlers[type]) {
          handlers[type](data);
        }
      } catch {
        console.warn("SSE parse error:", event.data);
      }
    };

    es.onerror = () => {
      es.close();
      eventSourceRef.current = null;
      setTimeout(connect, 5000);
    };
  }, [handlers]);

  useEffect(() => {
    connect();
    return () => {
      eventSourceRef.current?.close();
      eventSourceRef.current = null;
    };
  }, [connect]);
}
