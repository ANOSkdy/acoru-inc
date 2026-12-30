// src/app/contact/page.tsx
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ContactChat } from "./ContactChat";
import { getNewsBySlug } from "@/lib/content";
import { guideFor } from "@/lib/knowledge-guides";
import { topicFor, type Attribution } from "@/lib/quality-flow";
import { knowledgeTopic } from "@/lib/news-editorial";
import { pageMetadata } from "@/lib/messaging";
import { notoSansJp } from "@/lib/knowledge-font";

export const runtime = "nodejs";

export const metadata: Metadata = pageMetadata("contact", "/contact");

export default async function ContactPage({ searchParams }: {
  searchParams: Promise<Partial<Record<"product" | "request" | "service" | "knowledge" | "from" | "via" | "issue", string | string[]>>>;
}) {
  const params = await searchParams;
  const source = typeof params.knowledge === "string" && params.knowledge.length <= 120
    ? await getNewsBySlug(params.knowledge).catch(() => null)
    : null;
  const knowledgeSlug = source && knowledgeTopic(source.category) ? source.slug : undefined;
  const guide = knowledgeSlug ? guideFor(knowledgeSlug) : undefined;
  const osasalRequest = params.product === "osasal"
    ? params.request === "materials" ? "materials" : "consultation"
    : null;
  const quality = !osasalRequest && (guide?.service === "system-quality" || params.service === "system-quality");
  const origin = knowledgeSlug ?? (params.from === "knowledge" ? "@list" : "@direct");
  const attribution: Attribution | undefined = quality
    ? { origin, via: params.via === "service" || origin === "@direct" ? "service" : "knowledge" }
    : knowledgeSlug && !osasalRequest ? { origin: knowledgeSlug, via: "related" } : undefined;
  const draft = topicFor(origin, params.issue)?.example ?? "業務システムの品質診断について、確認する範囲と費用を相談したいです。";
  const context = quality ? draft : attribution && source
    ? `「${source.title}」を読んで、${guide?.name ?? "記事の内容"}について相談したいです。` : undefined;
  return (
    <div className={quality ? notoSansJp.className : undefined}>
      <Section className="pt-10 md:pt-12 pb-6">
        <Container>
          <div className="space-y-3 max-w-3xl">
            <p className="text-[12px] font-semibold tracking-[0.26em] text-slate-500">お問い合わせ</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {quality ? "品質診断のご相談" : "アイデアの段階から、ご相談ください"}
            </h1>
            <div className="space-y-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {!quality && <p>やりたいことが固まっていなくても大丈夫です。日々の業務の困りごとも、新しいサービスや事業の構想も、まずはお聞かせください。紙やExcelのままでも構いません。</p>}
              <p>
                {quality ? "下書きは自由に書き換えられます。困っている業務や利用開始予定日を、分かる範囲でお知らせください。顧客情報・パスワード・実データは不要です。" :
                  "今の記録と手作業の流れから整理したい場合は、業務データ診断（15万円・税抜）もご案内できます。"}
              </p>
              {!quality && context && <p className="font-semibold">ご相談内容の下書きは、自由に編集・削除できます。<br />{context}</p>}
              {quality && <p>内容を伺い、確認範囲や費用、日程をご案内します。この送信で診断の発注は確定しません。</p>}
              <p>{quality ? "最後に内容を確認してから送信できます。" : "下のチャットで、いくつかの質問に順番にお答えください。最後に内容を確認してから送信します。"}</p>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="pt-0 pb-10">
        <Container>
          <ContactChat key={[osasalRequest, attribution?.origin, attribution?.via, context].join("/")} osasalRequest={osasalRequest} attribution={attribution} initialMessage={context} />
        </Container>
      </Section>

      <Section id="privacy" className="pt-0 pb-20">
        <Container>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-sm leading-relaxed text-slate-700 shadow-sm shadow-slate-100/70 sm:px-7 sm:py-6 sm:text-base">
            <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-500">個人情報の取り扱いについて</h2>
            <p className="mt-3">記事や品質診断からのご相談では、関連する記事や経路を本文とは別に記録します。記事の閲覧や相談の操作は個人を識別せずに集計し、ご案内の改善に役立てます。</p>
            <div className="mt-3 space-y-2">
              <p>
                ご入力いただいた氏名・連絡先・お問い合わせ内容等の個人情報は、お問い合わせへの回答および当社サービスのご案内のためにのみ利用いたします。ご本人の同意なく、法令に基づく場合を除き第三者へ提供することはありません。
              </p>
              <p>
                また、一定期間経過後は適切な方法により破棄・削除いたします。詳細な取扱いについては、別途定めるプライバシーポリシーに従います。
              </p>
            </div>
          </div>
        </Container>
      </Section>
    </div>
  );
}
