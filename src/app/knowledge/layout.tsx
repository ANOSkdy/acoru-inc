import { Noto_Sans_JP } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import "./brand.generated.css";
import "./knowledge.css";

const notoSansJp = Noto_Sans_JP({ weight: ["400", "700", "900"], subsets: ["latin"], display: "swap", variable: "--font-knowledge", preload: false });

export default function KnowledgeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`knowledge-shell ${notoSansJp.variable}`}>
      {children}
      <aside className="knowledge-colophon" aria-label="この媒体について">
        <Container>
          <Link href="/knowledge" className="knowledge-wordmark">
            <Image src="/brand/acoru-mark-primary.png" alt="" width={45} height={40} />
            <span lang="en">Acoru Knowledge</span>
          </Link>
          <p>北海道の中小企業に向けた、業務システムの実務メディア</p>
          <p>発行　<Link href="/about">Acoru合同会社</Link></p>
        </Container>
      </aside>
    </div>
  );
}
