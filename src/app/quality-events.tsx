"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import type { Step } from "@/lib/quality-flow";

// No visitor ID, cookies, page URL, query string or chat content. Never await on navigation.
export function recordStep(origin: string, step: Step) {
  if (navigator.webdriver || navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
  void fetch("/api/quality-step", {
    method: "POST", credentials: "omit", referrerPolicy: "origin", keepalive: true,
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ origin, step }),
  }).catch(() => {});
}

export function QualityView({ origin, step }: { origin: string; step: "read" | "quality_view" | "form_view" }) {
  const last = useRef("");
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== "visible" || last.current === step + origin) return;
      last.current = step + origin;
      recordStep(origin, step);
    };
    onVisible();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [origin, step]);
  return null;
}

export function QualityLink({ href, origin, step, className, children }: {
  href: string; origin: string; step: "quality_click" | "contact_click"; className: string; children: ReactNode;
}) {
  return <Link href={href} prefetch={false} className={className} onClick={() => recordStep(origin, step)}>{children}</Link>;
}
