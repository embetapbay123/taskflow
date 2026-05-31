"use client";

import { useDroppable } from "@dnd-kit/core";
import type { ReactNode } from "react";

type Props = {
  id: string;
  children: ReactNode;
};

export function KanbanColumn({ id, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        minHeight: 100,
        background: isOver ? "var(--surface-hover)" : undefined,
        transition: "background 0.15s"
      }}
    >
      {children}
    </div>
  );
}
