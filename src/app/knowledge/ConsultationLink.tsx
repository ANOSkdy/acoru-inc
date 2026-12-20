"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";

export function GuideLink({ slug, service, name }: { slug: string; service: string; name: string }) {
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
