"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { qualityHref, topicFor } from "@/lib/quality-flow";
import { QualityLink } from "../quality-events";

export function QualityPrompt({ origin }: { origin: string }) {
  const topic = topicFor(origin);
  return (
    <QualityLink origin={origin} step="quality_click" href={qualityHref(origin)} className="knowledge-check">
      <span>{topic ? topic.name + "に不安がある方へ" : "納品されたシステムを、そのまま使って大丈夫？"}</span>
      <strong>品質診断の内容を見る <span aria-hidden="true">→</span></strong>
    </QualityLink>
  );
}

export function QualityContact({ origin }: { origin: string }) {
  return (
    <QualityLink origin={origin} step="contact_click" href={qualityHref(origin, "knowledge")} className="knowledge-cta-button">
      品質診断について相談する
    </QualityLink>
  );
}

export function GuideLink({ slug, service, name }: { slug: string; service: string; name: string }) {
  if (service === "system-quality") return (
    <QualityLink origin={slug} step="quality_click" href={qualityHref(slug)} className="knowledge-guide">
      診断の流れと報告例を見る
    </QualityLink>
  );
  return (
    <Link className="knowledge-guide" href={{ pathname: `/service/${service}`, query: { knowledge: slug } }}
      onClick={() => track("knowledge_service_click", { article: slug, service })}>
      {name}の内容を見る
    </Link>
  );
}

export function ConsultationLink({ slug }: { slug: string }) {
  return (
    <Link className="knowledge-cta-button" href={{ pathname: "/contact", query: { knowledge: slug } }}
      onClick={() => track("knowledge_consultation_click", { article: slug })}>
      この記事のテーマについて相談する
    </Link>
  );
}
