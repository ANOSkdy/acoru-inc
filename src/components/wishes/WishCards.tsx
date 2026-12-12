"use client";

import { useEffect, useRef } from "react";

import { wishes } from "@/lib/messaging";
import "./wish-cards.css";

// ホームの「できたらいいな」。3つの例を、大きめの説明と、できるようになった様子を描いた動く絵で見せる。
// JS がなければ完成形の絵を表示し、JS があれば画面に入ったときに1回だけ組み上がる（その後は小さな動きを繰り返す）。
// 動きを減らす設定では、最初から完成形を表示する。
const arts = [ProfitArt, TapArt, PayrollArt];

export function WishCards() {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    list.dataset.wz = "ready";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      list.dataset.wz = "play";
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={listRef} className="wz-list">
      {wishes.map((item, index) => {
        const Art = arts[index];
        return (
          <li key={item.wish} className="wz-card">
            {Art ? <span className="wz-art" aria-hidden="true"><Art /></span> : null}
            <p className="wz-num">{String(index + 1).padStart(2, "0")}</p>
            <p className="wz-wish">
              {/* 読点ごとにまとまりを保ち、語の途中で折り返さない */}
              {item.wish.split(/(?<=、)/).map((part) => <span key={part}>{part}</span>)}
            </p>
            <p className="wz-detail">{item.detail}</p>
          </li>
        );
      })}
    </ul>
  );
}

// 月末を待たずに、会社の利益が分かる：月の途中の日に印がつき、利益の線が伸びて、金額が見える。
function ProfitArt() {
  return (
    <svg viewBox="0 0 240 140">
      <g className="wz-cal">
        <rect x="24" y="28" width="80" height="84" rx="8" className="wz-solid" />
        <path d="M24 46 H104" className="wz-ink" />
        <path d="M44 22 v12 M84 22 v12" className="wz-ink" />
        {[0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3].map((col) => (
          <circle key={`${row}-${col}`} cx={38 + col * 17} cy={60 + row * 14} r="2.6" className="wz-day" />
        )))}
      </g>
      <circle cx="55" cy="74" r="7.5" className="wz-today" />
      <path d="M128 112 H222 M128 112 V36" className="wz-axis" />
      <path d="M134 102 L152 92 L168 96 L186 74 L204 62" className="wz-line" pathLength={1} />
      <g className="wz-coin">
        <circle cx="206" cy="42" r="13" className="wz-fill" />
        <text x="206" y="47.5" textAnchor="middle" className="wz-coin-text">¥</text>
      </g>
    </svg>
  );
}

// スマホをかざすだけで、日報が完成する：スマホがタグに近づき、電波が広がって、日報が埋まっていく。
function TapArt() {
  return (
    <svg viewBox="0 0 240 140">
      <rect x="20" y="58" width="34" height="34" rx="7" className="wz-fill" />
      <circle cx="37" cy="75" r="6" className="wz-tag-dot" />
      <g className="wz-waves">
        <path d="M62 62 a16 16 0 0 1 0 26" className="wz-wave wz-wave-1" />
        <path d="M70 56 a24 24 0 0 1 0 38" className="wz-wave wz-wave-2" />
      </g>
      <g className="wz-phone">
        <rect x="80" y="38" width="38" height="70" rx="8" className="wz-solid" />
        <path d="M93 46 h12" className="wz-ink" />
        <circle cx="99" cy="99" r="3" className="wz-day" />
      </g>
      <g className="wz-doc">
        <rect x="150" y="24" width="68" height="92" rx="8" className="wz-solid" />
        <rect x="160" y="36" width="30" height="7" rx="3.5" className="wz-fill" />
        <rect x="160" y="52" width="48" height="5" rx="2.5" className="wz-row wz-row-1" />
        <rect x="160" y="64" width="40" height="5" rx="2.5" className="wz-row wz-row-2" />
        <rect x="160" y="76" width="46" height="5" rx="2.5" className="wz-row wz-row-3" />
        <g className="wz-check">
          <circle cx="204" cy="100" r="10" className="wz-fill" />
          <path d="M199 100 l3.5 3.5 l6.5 -7" className="wz-check-mark" />
        </g>
      </g>
    </svg>
  );
}

// 手書きの出勤簿から、給与計算ができる：手書きの出勤簿から、転記なしで給与明細ができあがる。
function PayrollArt() {
  return (
    <svg viewBox="0 0 240 140">
      <rect x="22" y="22" width="70" height="96" rx="6" className="wz-solid" />
      <path d="M32 38 c6 -4 10 4 16 0 s10 -4 14 0 M32 54 c5 -3 9 3 14 0 s9 -3 13 0 s8 3 12 0 M32 70 c6 -4 10 4 16 0 s8 -3 12 0 M32 86 c5 -3 9 3 14 0 s9 -3 13 0 s8 3 12 0 M32 102 c6 -4 10 4 16 0"
        className="wz-hand" pathLength={1} />
      <path d="M104 70 H140" className="wz-flow" />
      <path d="M134 62 l8 8 l-8 8" className="wz-axis" />
      <g className="wz-slip">
        <rect x="152" y="28" width="66" height="84" rx="8" className="wz-solid" />
        <circle cx="168" cy="44" r="8" className="wz-fill" />
        <text x="168" y="48" textAnchor="middle" className="wz-coin-text wz-coin-text-s">¥</text>
        <rect x="182" y="41" width="26" height="6" rx="3" className="wz-soft" />
        <rect x="162" y="62" width="46" height="5" rx="2.5" className="wz-soft" />
        <rect x="162" y="74" width="38" height="5" rx="2.5" className="wz-soft" />
        <path d="M162 88 H208" className="wz-ink" />
        <rect x="178" y="94" width="30" height="8" rx="4" className="wz-fill wz-total" />
      </g>
    </svg>
  );
}
