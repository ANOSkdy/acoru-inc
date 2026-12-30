import { NextResponse } from "next/server";

import { submitContact } from "@/lib/content";
import { attribution } from "@/lib/quality-flow";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 64 * 1024;
const PRIVACY_POLICY_VERSION = "2026-07-31";

function textField(
  body: Record<string, unknown>,
  name: string,
  maxLength: number,
): string | null {
  const value = body[name];
  if (value === undefined || value === null) {
    return "";
  }
  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim();
  return normalized.length <= maxLength ? normalized : null;
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    parsed = null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const body = parsed as Record<string, unknown>;
  // 人には見えないダミー欄が埋まっていれば自動送信とみなし、保存せずに成功を返す
  // （失敗を返すと、ツールが別の入力で送り直すきっかけになるため）。
  const website = body.website;
  if (website !== undefined && (typeof website !== "string" || website.trim() !== "")) {
    console.warn("[api/contact] Dropped a submission that filled the hidden field.");
    return NextResponse.json({ ok: true }, { status: 200 });
  }
  const companyName = textField(body, "companyName", 200);
  const personName = textField(body, "personName", 200);
  const email = textField(body, "email", 320);
  // 返信はメールに統一する。DB関数の既存引数には空文字を渡す。
  const phone = "";
  const message = textField(body, "message", 10_000);
  const serviceInterest = textField(body, "category", 200);
  const referrerName = textField(body, "referrerName", 200);

  if (
    referrerName === null ||
    companyName === null ||
    personName === null ||
    email === null ||
    message === null ||
    serviceInterest === null ||
    body.privacyAgreed !== true ||
    !personName ||
    !email ||
    !message
  ) {
    return NextResponse.json(
      { error: "Missing or invalid fields." },
      { status: 400 },
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Invalid email address." },
      { status: 400 },
    );
  }

  try {
    await submitContact({
      companyName,
      personName,
      email,
      phone,
      // DB関数の引数を増やさず、紹介者名は本文の先頭に残す。
      message: referrerName ? `【紹介者】${referrerName}\n\n${message}` : message,
      serviceInterest,
      attribution: attribution(body.attribution, serviceInterest),
      privacyAccepted: true,
      privacyPolicyVersion: PRIVACY_POLICY_VERSION,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    console.error("[api/contact] Contact submission failed.");
    return NextResponse.json(
      { error: "Unable to submit the contact request." },
      { status: 500 },
    );
  }
}
