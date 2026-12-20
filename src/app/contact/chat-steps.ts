// お問い合わせのチャット。こちらから定型の質問を1つずつ出し、1問ずつ答えてもらう。
// 一般的なフォームの形（会社名・氏名・メール・本文の入力欄が並ぶ形）を持たないので、
// フォームを探して一斉送信する営業ツールは入力欄を見つけられない。

export const inquiryTypes = [
  { value: "system-invention", label: "業務の困りごと（仕組みの発明）" },
  { value: "product-invention", label: "新しいサービス・事業の構想（事業の発明）" },
  { value: "data-foundation", label: "業務データ診断" },
  { value: "system-quality", label: "業務システムの品質診断" },
  { value: "ai-nippo", label: "Osasal" },
  { value: "dx-design", label: "デジタル顧問" },
  { value: "other", label: "その他" },
] as const;

export type Answers = {
  category: string;
  message: string;
  companyName: string;
  personName: string;
  email: string;
  referrerName: string;
};
export type StepId = keyof Answers;
export type Step = {
  id: StepId;
  /** 質問文。入力欄のラベルにもなる。 */
  question: string;
  /** 回答一覧での項目名。 */
  label: string;
  kind: "choice" | "text" | "textarea" | "email";
  optional: boolean;
  maxLength: number;
  autoComplete?: string;
};

export const steps: readonly Step[] = [
  { id: "category", label: "ご相談の種類", question: "お問い合わせありがとうございます。まず、ご相談の種類をお選びください。", kind: "choice", optional: true, maxLength: 200 },
  { id: "message", label: "ご相談の内容", question: "ご相談の内容をお聞かせください。やりたいことが固まっていなくても大丈夫です。", kind: "textarea", optional: false, maxLength: 10_000 },
  { id: "companyName", label: "会社名", question: "会社名を教えてください。個人の方はスキップしてください。", kind: "text", optional: true, maxLength: 200, autoComplete: "organization" },
  { id: "personName", label: "お名前", question: "お名前を教えてください。", kind: "text", optional: false, maxLength: 200, autoComplete: "name" },
  { id: "email", label: "メールアドレス", question: "ご返信先のメールアドレスを教えてください。お返事はメールでお送りします。", kind: "email", optional: false, maxLength: 320, autoComplete: "email" },
  { id: "referrerName", label: "紹介者", question: "ご紹介でお越しの場合は、紹介者の会社名・お名前を教えてください。ない場合はスキップしてください。", kind: "text", optional: true, maxLength: 200 },
];

export const emptyAnswers: Answers = { category: "", message: "", companyName: "", personName: "", email: "", referrerName: "" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 回答の誤りを返す。問題なければ null。 */
export function validateAnswer(step: Step, raw: string): string | null {
  const value = raw.trim();
  if (!value) return step.optional ? null : `${step.label}を入力してください。`;
  if (value.length > step.maxLength) return `${step.label}は${step.maxLength.toLocaleString("ja-JP")}文字以内で入力してください。`;
  if (step.kind === "email" && !EMAIL.test(value)) return "メールアドレスの形式をご確認ください。";
  if (step.kind === "choice" && !inquiryTypes.some((type) => type.value === value)) return "ご相談の種類を選び直してください。";
  return null;
}

/** チャットに表示する回答。 */
export function displayAnswer(step: Step, value: string): string {
  if (!value) return "（スキップ）";
  if (step.kind === "choice") return inquiryTypes.find((type) => type.value === value)?.label ?? value;
  return value;
}

/** 答え終わった質問の次に出す質問の番号。すべて答え終わっていれば steps.length（確認）。 */
export function nextStep(answered: ReadonlySet<StepId>, from: number): number {
  for (let index = from + 1; index < steps.length; index++) if (!answered.has(steps[index].id)) return index;
  return steps.length;
}

/** /api/contact へ送る内容。website は人には見えないダミー欄（埋まっていれば自動送信とみなす）。 */
export function buildPayload(answers: Answers, privacyAgreed: boolean, website: string) {
  return {
    companyName: answers.companyName.trim(),
    personName: answers.personName.trim(),
    email: answers.email.trim(),
    phone: "",
    referrerName: answers.referrerName.trim(),
    category: answers.category.trim(),
    message: answers.message.trim(),
    privacyAgreed,
    website,
  };
}
