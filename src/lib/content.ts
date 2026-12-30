import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { LEGACY_SUGIMURA_CASE_SLUG, publicCaseSlug, SUGIMURA_CASE_SLUG } from "@/lib/case-urls";
import { caseStructuredData, type CaseStructuredData } from "@/lib/case-structured-data";
import { companyPositioning } from "@/lib/company-positioning";
import { articleSection, type ArticleSection } from "@/lib/news-editorial";

import { querySitePublic } from "@/lib/database";
import { PUBLIC_CONTENT_REVALIDATE_SECONDS, PUBLIC_CONTENT_TAG } from "@/lib/public-content-cache";

export type NewsItem = {
  id: string;
  title: string;
  slug: string;
  date?: string;
  publishedAtIso?: string;
  category?: string;
  summary?: string;
  body?: string;
  externalUrl?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
};

export type Case = {
  id: string;
  title: string;
  slug: string;
  clientName?: string;
  industry?: string;
  summary?: string;
  body?: string;
  publishedAt?: string;
  publishedAtIso?: string;
  heroImageUrl?: string;
  heroImageAlt?: string;
  structuredData?: CaseStructuredData;
};

export type CompanyProfile = {
  name?: string;
  tagline?: string;
  mission?: string;
  vision?: string;
  ceo?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  established?: string;
  map_url?: string;
  sns_x?: string;
};

type NewsRow = {
  id: string;
  title: string;
  slug: string;
  published_date: string | null;
  published_iso: string | null;
  category: string | null;
  summary: string | null;
  body_markdown: string | null;
  external_url: string | null;
  hero_media_url: string | null;
  hero_media_alt_text: string | null;
};

type CaseRow = {
  id: string;
  title: string;
  slug: string;
  client_name: string | null;
  industry: string | null;
  summary: string | null;
  body_markdown: string | null;
  published_date: string | null;
  published_iso: string | null;
  hero_media_url: string | null;
  hero_media_alt_text: string | null;
};

type CompanyRow = {
  name: string | null;
  ceo: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
  established_date: string | null;
  map_url: string | null;
  x_url: string | null;
};

function optional(value: string | null): string | undefined {
  return value ?? undefined;
}

function toNews(row: NewsRow): NewsItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    date: optional(row.published_date),
    publishedAtIso: row.published_iso ? new Date(row.published_iso).toISOString() : undefined,
    category: optional(row.category),
    summary: optional(row.summary),
    body: optional(row.body_markdown),
    externalUrl: optional(row.external_url),
    heroImageUrl: optional(row.hero_media_url),
    heroImageAlt: optional(row.hero_media_alt_text),
  };
}

function toCase(row: CaseRow): Case {
  return {
    id: row.id,
    title: row.title,
    slug: publicCaseSlug(row.slug),
    clientName: optional(row.client_name),
    industry: optional(row.industry),
    summary: optional(row.summary),
    body: optional(row.body_markdown),
    publishedAt: optional(row.published_date),
    publishedAtIso: optional(row.published_iso),
    heroImageUrl: optional(row.hero_media_url),
    heroImageAlt: optional(row.hero_media_alt_text),
    structuredData: caseStructuredData[publicCaseSlug(row.slug)],
  };
}

const NEWS_COLUMNS = `
  id::text,
  title,
  slug,
  to_char(
    published_at AT TIME ZONE 'Asia/Tokyo',
    'YYYY-MM-DD'
  ) AS published_date,
  published_at::text AS published_iso,
  category,
  summary,
  body_markdown,
  external_url,
  hero_media_url,
  hero_media_alt_text
`;

const CASE_COLUMNS = `
  id::text,
  title,
  slug,
  client_name,
  industry,
  summary,
  body_markdown,
  to_char(
    published_at AT TIME ZONE 'Asia/Tokyo',
    'YYYY-MM-DD'
  ) AS published_date,
  published_at::text AS published_iso,
  hero_media_url,
  hero_media_alt_text
`;

async function readNews(): Promise<NewsItem[]> {
  const rows = await querySitePublic<NewsRow>(`
    SELECT ${NEWS_COLUMNS}
    FROM site_public.news
    ORDER BY published_at DESC, sort_order ASC, id DESC
  `);

  return rows.map(toNews);
}

export const getNewsBySlug = cache(async function getNewsBySlug(
  slug: string,
): Promise<NewsItem | null> {
  return (await getNews()).find((item) => item.slug === slug) ?? null;
});

async function readCases(): Promise<Case[]> {
  const rows = await querySitePublic<CaseRow>(`
    SELECT ${CASE_COLUMNS}
    FROM site_public.case_studies
    ORDER BY sort_order ASC, published_at DESC, id DESC
  `);

  // Prefer the canonical row if both the old and new CMS slugs exist.
  const hasCanonical = rows.some((row) => row.slug === SUGIMURA_CASE_SLUG);
  return rows
    .filter((row) => !hasCanonical || row.slug !== LEGACY_SUGIMURA_CASE_SLUG)
    .map(toCase);
}

export const getCaseBySlug = cache(async function getCaseBySlug(
  slug: string,
): Promise<Case | null> {
  const requestedSlug = publicCaseSlug(slug);
  return (await getCases()).find((item) => item.slug === requestedSlug) ?? null;
});

async function readCompanyProfile(): Promise<CompanyProfile | null> {
  const rows = await querySitePublic<CompanyRow>(`
    SELECT
      name,
      ceo,
      address,
      phone,
      email,
      website_url,
      to_char(established_on, 'YYYY-MM-DD') AS established_date,
      map_url,
      x_url
    FROM site_public.company_profile
    LIMIT 1
  `);
  const company = rows[0];

  if (!company) {
    return null;
  }

  return {
    name: optional(company.name),
    ceo: optional(company.ceo),
    address: optional(company.address),
    phone: optional(company.phone),
    email: optional(company.email),
    website: optional(company.website_url),
    established: optional(company.established_date),
    map_url: optional(company.map_url),
    sns_x: optional(company.x_url),
  };
}

const getPublicContent = cache(unstable_cache(
  async () => {
    const [news, cases, company] = await Promise.all([
      readNews(), readCases(), readCompanyProfile(),
    ]);
    return { news, cases, company };
  },
  ["acoru-public-content-v2"],
  { tags: [PUBLIC_CONTENT_TAG], revalidate: PUBLIC_CONTENT_REVALIDATE_SECONDS },
));

export async function getNews(): Promise<NewsItem[]> {
  return (await getPublicContent()).news;
}

export async function getArticlesForSection(section: ArticleSection): Promise<NewsItem[]> {
  return (await getNews()).filter((article) => articleSection(article.category) === section);
}

export async function getCases(): Promise<Case[]> {
  return (await getPublicContent()).cases;
}

export async function getCompanyProfile(): Promise<CompanyProfile | null> {
  const company = (await getPublicContent()).company;
  // The vision is no longer published, so a legacy CMS value must not come back either.
  return company ? { ...company, ...companyPositioning, vision: undefined } : null;
}

export async function submitContact(input: {
  companyName: string;
  personName: string;
  email: string;
  phone: string;
  message: string;
  serviceInterest: string;
  privacyAccepted: boolean;
  privacyPolicyVersion: string;
  attribution?: import("@/lib/quality-flow").Attribution;
}): Promise<void> {
  await querySitePublic<{ inquiry_id: string }>(
    input.attribution
      ? "SELECT site_public.submit_guided_contact($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)::text AS inquiry_id"
      : "SELECT site_public.submit_contact($1,$2,$3,$4,$5,$6,$7,$8)::text AS inquiry_id",
    [
      input.companyName,
      input.personName,
      input.email,
      input.phone,
      input.message,
      input.serviceInterest,
      input.privacyAccepted,
      input.privacyPolicyVersion,
      ...(input.attribution ? [input.attribution.origin, input.attribution.via] : []),
    ],
  );
}
