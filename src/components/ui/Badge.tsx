import type { ReactNode } from "react";

export type BadgeTone = "success" | "warning" | "danger" | "neutral";

interface BadgeProps {
  tone: BadgeTone;
  dot?: boolean;
  children: ReactNode;
}

export function Badge({ tone, dot = false, children }: BadgeProps) {
  return <span className={`badge badge--${tone}${dot ? " badge--dot" : ""}`}>{children}</span>;
}

