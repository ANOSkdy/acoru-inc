import { Noto_Sans_JP } from "next/font/google";
import "./brand.generated.css";
import "./knowledge.css";

const notoSansJp = Noto_Sans_JP({ weight: ["400", "700"], subsets: ["latin"], display: "swap", variable: "--font-knowledge", preload: false });

export default function KnowledgeLayout({ children }: { children: React.ReactNode }) {
  return <div className={`knowledge-shell ${notoSansJp.variable}`}>{children}</div>;
}
