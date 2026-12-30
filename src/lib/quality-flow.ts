export const topics = [
  { key: "release", name: "納品・本番公開", example: "納品されたシステムを本番で使い始める前に、優先して確認する項目を相談したいです。" },
  { key: "numbers", name: "集計・請求のずれ", example: "画面の数字と集計結果が合いません。どの操作から差が出るかを調べたいです。" },
  { key: "access", name: "閲覧・出力の権限", example: "担当者によって見える情報や出力できる範囲が、社内の取り決めに合っているか確認したいです。" },
  { key: "ai", name: "AIで作った機能", example: "AIで作った機能を業務で使うために、必要なテストと合格条件を相談したいです。" },
] as const;

const examples: Record<string, string> = {
  "construction-daily-report-ai-code-quality": "numbers",
  "business-system-quality-report-discrepancies": "numbers",
  "business-system-access-permission-review": "access",
  "ai-development-completion-test-checklist": "ai",
  "business-system-acceptance-check-for-managers": "release",
  "business-system-go-live-checklist": "release",
};

export function topicFor(origin: string, issue?: unknown) {
  return topics.find(item => item.key === (issue ?? examples[origin]));
}

export const steps = ["read", "quality_click", "quality_view", "contact_click", "form_view", "form_start"] as const;
export type Step = typeof steps[number];
export type Attribution = { origin: string; via: "knowledge" | "service" | "related" | "general" };

export function isOrigin(value: unknown): value is string {
  return typeof value === "string" && value.length <= 120 &&
    (value === "@list" || value === "@direct" || /^[a-z0-9]+(-[a-z0-9]+)*$/u.test(value));
}

// The DB also checks publication and category against the live public view.
export function attribution(raw: unknown, interest: string): Attribution | undefined {
  if (raw && typeof raw === "object") {
    const { origin, via } = raw as Record<string, unknown>;
    if (isOrigin(origin) && (via === "service" || (origin !== "@direct" && (via === "knowledge" || via === "related")))) {
      return { origin, via };
    }
  }
  return interest === "system-quality" ? { origin: "@general", via: "general" } : undefined;
}

export function qualityHref(origin: string, via?: "knowledge" | "service", issue?: string) {
  const params = new URLSearchParams();
  if (origin === "@list") params.set("from", "knowledge");
  else if (origin !== "@direct") params.set("knowledge", origin);
  if (via) {
    params.set("service", "system-quality");
    params.set("via", via);
    if (issue) params.set("issue", issue);
  }
  const query = params.toString();
  return (via ? "/contact" : "/service/system-quality") + (query ? "?" + query : "");
}
