"use client";

import { QualityView, recordStep } from "../quality-events";
import type { Attribution } from "@/lib/quality-flow";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { acoruMarkPaths } from "@/components/brand/acoru-mark";

import { buildPayload, displayAnswer, emptyAnswers, inquiryTypes, nextStep, steps, validateAnswer, type Answers, type StepId } from "./chat-steps";

type Status = "idle" | "submitting" | "success" | "error";

const osasalMessage = {
  materials: "Osasal（オササル）の資料を希望します。",
  consultation: "Osasal（オササル）について相談したいです。\n現在の記録方法：\n利用予定人数：\n相談したいこと：",
} as const;

const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-[#534491] focus:bg-white min-h-[44px]";

function Bot({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#534491]">
        <svg viewBox="0 0 500 500" className="h-5 w-5 fill-white">{Object.values(acoruMarkPaths).map((d) => <path key={d} d={d} />)}</svg>
      </span>
      <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#534491]/[.07] px-4 py-3 text-sm leading-relaxed text-slate-800">{children}</div>
    </div>
  );
}

function User({ children, onEdit, editLabel }: { children: React.ReactNode; onEdit?: () => void; editLabel: string }) {
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-[#534491] px-4 py-3 text-sm leading-relaxed text-white">{children}</div>
      {onEdit && (
        <button type="button" onClick={onEdit} className="text-xs font-semibold text-[#534491] underline underline-offset-2" aria-label={`${editLabel}を修正する`}>
          修正する
        </button>
      )}
    </div>
  );
}

export function ContactChat({ osasalRequest = null, attribution, initialMessage }: {
  osasalRequest?: "consultation" | "materials" | null;
  attribution?: Attribution;
  initialMessage?: string;
}) {
  const quality = !osasalRequest && attribution && attribution.via !== "related";
  const started = useRef(false);
  const start = () => {
    if (quality && !started.current) {
      started.current = true;
      recordStep(attribution.origin, "form_start");
    }
  };
  // 記事の下書きと流入経路は別々に持ち、種類を選び直せるようにする。
  const [answers, setAnswers] = useState<Answers>(() => osasalRequest ? { ...emptyAnswers, category: "ai-nippo", message: osasalMessage[osasalRequest] }
    : { ...emptyAnswers, category: quality ? "system-quality" : "", message: initialMessage ? initialMessage + "\n" : "" });
  const [answered, setAnswered] = useState<ReadonlySet<StepId>>(() => new Set(osasalRequest || quality ? ["category"] : []));
  const [current, setCurrent] = useState(osasalRequest || quality ? 1 : 0);
  const [draft, setDraft] = useState(osasalRequest || quality ? answers.message : "");
  const [error, setError] = useState<string | null>(null);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const honeypot = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const interacted = useRef(false);

  const step = current < steps.length ? steps[current] : null;

  // 新しい質問が出たら、やりとりの末尾を見せて入力欄へ移る（最初の表示ではページを動かさない）。
  useEffect(() => {
    if (!interacted.current) return;
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
    fieldRef.current?.focus();
  }, [current, status]);

  const answer = (value: string) => {
    if (!step) return;
    if (step.id === "message") start();
    const message = validateAnswer(step, value);
    if (message) { setError(message); return; }
    interacted.current = true;
    const nextAnswers = { ...answers, [step.id]: value.trim() };
    const nextAnswered = new Set(answered).add(step.id);
    const next = nextStep(nextAnswered, current);
    setAnswers(nextAnswers);
    setAnswered(nextAnswered);
    setError(null);
    setCurrent(next);
    setDraft(next < steps.length ? nextAnswers[steps[next].id] : "");
  };

  const edit = (index: number) => {
    interacted.current = true;
    const target = steps[index];
    const nextAnswered = new Set(answered);
    nextAnswered.delete(target.id);
    setAnswered(nextAnswered);
    setCurrent(index);
    setDraft(answers[target.id]);
    setError(null);
    setStatus("idle");
  };

  const onStepSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    answer(draft);
  };

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!privacyAgreed) { setError("個人情報の取り扱いに同意いただく必要があります。"); return; }
    interacted.current = true;
    setError(null);
    setStatus("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...buildPayload(answers, privacyAgreed, honeypot.current?.value ?? ""), attribution }),
      });
      if (!response.ok) throw new Error("送信に失敗しました。");
      setStatus("success");
    } catch (err) {
      console.error(err);
      setStatus("error");
      setError("送信に失敗しました。時間をおいて再度お試しください。");
    }
  }

  const done = status === "success";
  const history = steps.slice(0, step ? current : steps.length).map((item, index) => ({ item, index })).filter(({ item }) => answered.has(item.id));
  // 修正のために戻った質問より後で、すでに答えている質問も見せる。
  const later = step ? steps.map((item, index) => ({ item, index })).filter(({ item, index }) => index > current && answered.has(item.id)) : [];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-100/70">
      {quality && <QualityView origin={attribution.origin} step="form_view" />}
      <div ref={logRef} role="log" aria-live="polite" aria-label="お問い合わせのやりとり" className="max-h-[min(70vh,640px)] space-y-4 overflow-y-auto px-4 py-6 sm:px-8">
        {osasalRequest && (
          <Bot>{osasalRequest === "materials" ? "Osasal（オササル）の資料をご希望ですね。いくつか質問にお答えください。" : "Osasal（オササル）についてのご相談を承ります。いくつか質問にお答えください。"}</Bot>
        )}
        {[...history, ...later].sort((a, b) => a.index - b.index).map(({ item, index }) => (
          <div key={item.id} className="space-y-3">
            <Bot>{item.id === "category" && quality ? "ご相談の種類は変更できます。" : item.question}</Bot>
            <User onEdit={done ? undefined : () => edit(index)} editLabel={item.label}>{displayAnswer(item, answers[item.id])}</User>
          </div>
        ))}
        {step && <Bot><span id="chat-question">{step.question}</span>{step.optional && <span className="mt-1 block text-xs text-slate-500">（任意）</span>}</Bot>}
        {!step && !done && <Bot>ありがとうございます。この内容で送信します。修正したい項目は「修正する」から直せます。</Bot>}
        {done && <Bot>送信が完了しました。内容を確認のうえ、担当者よりメールでご連絡いたします。</Bot>}
      </div>

      {!done && (
        <div className="relative border-t border-slate-200 bg-slate-50/60 px-4 py-4 sm:px-8">
          {/* 人には見えないダミー欄。自動送信ツールだけが埋める。 */}
          <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
            <label>ウェブサイト<input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
          </div>

          {step?.kind === "choice" && (
            <div role="group" aria-labelledby="chat-question" className="flex flex-wrap gap-2">
              {inquiryTypes.map((type) => (
                <button key={type.value} type="button" onClick={() => answer(type.value)}
                  className="min-h-[44px] rounded-full border border-[#534491]/30 bg-white px-4 text-sm font-semibold text-[#534491] transition hover:border-[#534491] hover:bg-[#534491]/5">
                  {type.label}
                </button>
              ))}
              <button type="button" onClick={() => answer("")} className="min-h-[44px] rounded-full px-4 text-sm font-semibold text-slate-500 underline underline-offset-2">スキップ</button>
            </div>
          )}

          {step && step.kind !== "choice" && (
            <form onSubmit={onStepSubmit} className="space-y-2" noValidate>
              <label htmlFor="chat-answer" className="sr-only">{step.question}</label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                {step.kind === "textarea" ? (
                  <textarea id="chat-answer" name="answer" ref={fieldRef} rows={4} maxLength={step.maxLength} value={draft}
                    onChange={(event) => { start(); setDraft(event.target.value); }} className={`${inputClass} min-h-[120px]`} />
                ) : (
                  <input id="chat-answer" name="answer" ref={fieldRef} type={step.kind === "email" ? "email" : "text"} inputMode={step.kind === "email" ? "email" : undefined}
                    autoComplete={step.autoComplete ?? "off"} maxLength={step.maxLength} value={draft} onChange={(event) => setDraft(event.target.value)} className={inputClass} />
                )}
                <div className="flex shrink-0 gap-2">
                  {step.optional && (
                    <button type="button" onClick={() => answer("")} className="min-h-[44px] rounded-full px-4 text-sm font-semibold text-slate-500 underline underline-offset-2">スキップ</button>
                  )}
                  <button type="submit" className="min-h-[44px] rounded-full bg-[#534491] px-6 text-sm font-semibold text-white transition hover:bg-[#433676]">次へ</button>
                </div>
              </div>
              {step.kind === "textarea" && <p className="text-xs text-slate-500">改行は Enter、送信は「次へ」です。</p>}
            </form>
          )}

          {!step && (
            <form onSubmit={send} className="space-y-3" noValidate>
              <label className="flex items-start gap-3 text-sm text-slate-700">
                <input type="checkbox" checked={privacyAgreed} onChange={(event) => setPrivacyAgreed(event.target.checked)} className="mt-[2px] h-5 w-5 rounded border-slate-300" />
                <span>個人情報の取り扱い<a href="#privacy" className="underline underline-offset-2">（こちら）</a>を確認し、同意しました。</span>
              </label>
              <button type="submit" disabled={status === "submitting"}
                className="min-h-[48px] w-full rounded-full bg-[#534491] px-8 text-sm font-semibold tracking-[0.12em] text-white transition hover:bg-[#433676] disabled:opacity-60 sm:w-auto">
                {status === "submitting" ? "送信中…" : "この内容で送信する"}
              </button>
            </form>
          )}

          {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
        </div>
      )}
      <noscript>
        <p className="border-t border-slate-200 px-4 py-4 text-sm text-slate-700 sm:px-8">
          お問い合わせのチャットには JavaScript が必要です。<a href="mailto:support@acoru.jp" className="font-semibold underline">support@acoru.jp</a> へメールでもご相談いただけます。
        </p>
      </noscript>
    </div>
  );
}
