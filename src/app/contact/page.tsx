// src/app/contact/page.tsx
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ContactChat } from "./ContactChat";
import { getNewsBySlug } from "@/lib/content";
import { guideFor } from "@/lib/knowledge-guides";
import { knowledgeTopic } from "@/lib/news-editorial";
import { pageMetadata } from "@/lib/messaging";

export const runtime = "nodejs";

export const metadata: Metadata = pageMetadata("contact", "/contact");

export default async function ContactPage({ searchParams }: {
  searchParams: Promise<{ product?: string | string[]; request?: string | string[]; service?: string | string[]; knowledge?: string | string[] }>;
}) {
  const params = await searchParams;
  const source = typeof params.knowledge === "string" && params.knowledge.length <= 120
    ? await getNewsBySlug(params.knowledge).catch(() => null)
    : null;
  const knowledgeSlug = source && knowledgeTopic(source.category) ? source.slug : undefined;
  const guide = knowledgeSlug ? guideFor(knowledgeSlug) : undefined;
  const quality = guide?.service === "system-quality" || params.service === "system-quality";
  const osasalRequest = params.product === "osasal"
    ? params.request === "materials" ? "materials" : "consultation"
    : null;
  const reference = !osasalRequest && knowledgeSlug && source ? source.title : undefined;
  const context = reference
    ? `「${reference}」を読んで、${guide?.name ?? "記事の内容"}について相談したいです。`
    : quality ? "業務システムの品質診断について相談したいです。" : undefined;
  return (
    <>
      <Section className="pt-10 md:pt-12 pb-6">
        <Container>
          <div className="space-y-3 max-w-3xl">
            <p className="text-[12px] font-semibold tracking-[0.26em] text-slate-500">お問い合わせ</p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              アイデアの段階から、
              ご相談ください
            </h1>
            <div className="space-y-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                やりたいことが固まっていなくても大丈夫です。日々の業務の困りごとも、新しいサービスや事業の構想も、まずはお聞かせください。紙やExcelのままでも構いません。
              </p>
              <p>
                {quality ? "品質診断では、期待した結果と実際の違いをお聞かせください。個人情報を含む業務データやパスワードは送らないでください。" :
                  "今の記録と手作業の流れから整理したい場合は、業務データ診断（15万円・税抜）もご案内できます。"}
              </p>
              {context && <p className="font-semibold">ご相談内容の下書きは、自由に編集・削除できます。<br />{context}</p>}
              <p>
                下のチャットで、いくつかの質問に順番にお答えください。最後に内容を確認してから送信します。
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section className="pt-0 pb-10">
        <Container>
          <ContactChat key={osasalRequest ?? knowledgeSlug ?? context ?? "general"} osasalRequest={osasalRequest} knowledgeSlug={osasalRequest ? undefined : knowledgeSlug} initialMessage={context} />
        </Container>
      </Section>

      <Section id="privacy" className="pt-0 pb-20">
        <Container>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-5 text-sm leading-relaxed text-slate-700 shadow-sm shadow-slate-100/70 sm:px-7 sm:py-6 sm:text-base">
            <h2 className="text-sm font-semibold tracking-[0.18em] text-slate-500">個人情報の取り扱いについて</h2>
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
    </>
  );
}
