import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { businessAxes, nurtureAxis, pageMetadata, pricingNote, primaryCta } from "@/lib/messaging";
import { services, type Service } from "./_data";

export const metadata: Metadata = pageMetadata("service", "/service");

const [systemAxis, productAxis] = businessAxes;

function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={`/service/${service.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-100/70 transition hover:-translate-y-1 hover:border-slate-900/70"
    >
      {service.image && (
        <div className="mb-3 overflow-hidden rounded-xl">
          <Image
            src={service.image}
            alt={service.name}
            width={480}
            height={240}
            className="h-32 w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
      )}

      <p className="text-[11px] font-semibold tracking-[0.18em] text-slate-500">{service.category.split("｜").pop()}</p>
      <h3 className="mt-2 text-base font-semibold leading-relaxed text-slate-900 sm:text-lg">{service.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{service.shortDescription}</p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border-t border-slate-200 pt-3">
        <span className="text-[11px] font-semibold tracking-[0.12em] text-[#534491]">{service.priceLabel}</span>
        <span className="text-base font-semibold text-slate-900">{service.price}</span>
      </p>
      <span className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-slate-700 group-hover:text-slate-900">
        詳細を見る →
      </span>
    </Link>
  );
}

function AxisHeading({ id, en, title, lead, items }: { id: string; en?: string; title: string; lead: string; items: readonly string[] }) {
  return (
    <div className="space-y-3">
      {en && <p className="text-[11px] font-semibold tracking-[0.26em] text-[#534491]" lang="en">{en}</p>}
      <h2 id={`${id}-title`} className="text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
      <p className="max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">{lead}</p>
      <ul className="flex flex-wrap gap-2" aria-label={`${title}に含まれるもの`}>
        {items.map((item) => (
          <li key={item} className="rounded-full border border-[#534491]/20 bg-[#534491]/5 px-3 py-1 text-xs font-semibold text-[#534491]">{item}</li>
        ))}
      </ul>
    </div>
  );
}

export default function ServicePage() {
  const systemServices = services.filter((service) => service.axis === "system");
  const nurtureServices = services.filter((service) => service.axis === "nurture");

  return (
    <>
      <Section className="pt-10 md:pt-12">
        <Container>
          <div className="space-y-6">
            <div className="max-w-4xl space-y-4">
              <p className="text-[12px] font-semibold tracking-[0.26em] text-slate-500">サービス・料金</p>
              <h1 className="flex flex-col text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:flex-row sm:gap-x-[1em] sm:text-3xl">
                <span>{systemAxis.title}</span>
                <span>{productAxis.title}</span>
              </h1>
              <p className="max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">
                日々の業務の困りごとも、新しい事業の構想も。まず話を聞かせてください。業務システムや業務データ基盤、AIは、その「できたらいいな」を実現するための手段として選びます。紙やExcelのままでも始められます。
              </p>
            </div>

            <div className="relative h-56 overflow-hidden rounded-3xl md:h-72 lg:h-80">
              <Image
                src="/service-dx-design.jpg"
                alt="Acoruのサービスのイメージ"
                fill
                priority
                sizes="(min-width: 1024px) 960px, (min-width: 768px) 100vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </Container>
      </Section>

      <Section className="pt-2 pb-20">
        <Container>
          <div className="space-y-12">
            <div className="space-y-2">
              <p className="text-[12px] font-semibold tracking-[0.26em] text-slate-500">サービス</p>
              <h2 className="text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">まず話を聞き、つくったあとも発明を育てます</h2>
            </div>

            <section id={systemAxis.id} aria-labelledby={`${systemAxis.id}-title`} className="space-y-5">
              <AxisHeading {...systemAxis} />
              <Link href="/osasal" className="flex min-h-16 flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#534491]/20 bg-[#534491]/5 px-5 py-4 text-sm text-[#534491] focus-visible:outline-2 focus-visible:outline-offset-4">
                <span><strong>Osasal（AI日報）</strong> — スマホをかざすだけで、日報・勤怠が完成する。業務システムの基本プランです。</span>
                <span>製品・料金を見る <span aria-hidden="true">↗</span></span>
              </Link>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {systemServices.map((service) => <ServiceCard key={service.slug} service={service} />)}
              </div>
            </section>

            <section id={productAxis.id} aria-labelledby={`${productAxis.id}-title`} className="space-y-5">
              <AxisHeading {...productAxis} />
              <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-100/70 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:p-8">
                <div className="space-y-3 text-sm leading-7 text-slate-700 sm:text-base">
                  <p>「こんなサービスがあったらいいな」という構想を、実際に使われるプロダクトにします。何をつくるかを一緒に整理するところから、Webアプリの開発、使われ方の分析、選ばれるサービスに育てるまでを担います。</p>
                  <p>まだ企画書がなくても構いません。アイデアの段階でお話を聞かせてください。</p>
                </div>
                <div className="flex flex-col justify-between gap-4 border-t border-slate-200 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#534491]">料金</span>
                    <span className="text-base font-semibold text-slate-900">個別にお見積り</span>
                  </p>
                  <Button href={primaryCta.href} className="w-full justify-center">{primaryCta.label}</Button>
                </div>
              </div>
            </section>

            <section id={nurtureAxis.id} aria-labelledby={`${nurtureAxis.id}-title`} className="space-y-5">
              <AxisHeading {...nurtureAxis} />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {nurtureServices.map((service) => <ServiceCard key={service.slug} service={service} />)}
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-6 text-slate-500 sm:max-w-xl">{pricingNote}業務の困りごとから始める場合は、業務データ診断（15万円・税抜）で今の記録と集計の流れを洗い出すこともできます。</p>
              <Button href={primaryCta.href} className="w-full justify-center sm:w-auto">{primaryCta.label}</Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
