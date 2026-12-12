"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { businessAxes, nurtureAxis } from "@/lib/messaging";
import "./business-cards.css";

// ホーム中段の事業紹介。「仕組み」「事業」「育てる」を横並びの3枚で、絵の動きだけで直感的に伝える。
// JS がなければ完成形の絵を表示し、JS があれば画面に入ったときに1回だけ組み上がる（その後は小さな動きを繰り返す）。
// 動きを減らす設定では、最初から完成形を表示する。
const cards = [
  { ...businessAxes[0], en: "SYSTEM", Art: FlowArt },
  { ...businessAxes[1], en: "PRODUCT", Art: LaunchArt },
  { ...nurtureAxis, en: "GROWTH", Art: GrowArt },
] as const;

export function BusinessCards() {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    list.dataset.bz = "ready";
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      list.dataset.bz = "play";
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <ul ref={listRef} className="bz-list">
      {cards.map(({ id, title, short, href, en, Art }) => (
        <li key={id}>
          <Link href={href} className="bz-card group">
            <span className="bz-art" aria-hidden="true"><Art /></span>
            <span className="bz-en" lang="en">{en}</span>
            <span className="bz-title">{title}</span>
            <span className="bz-short">{short}</span>
            <span className="bz-more">詳しく見る <span aria-hidden="true">→</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// 仕組みの発明：散らばった紙・表・スマホが一列に並び、線でつながって、データが流れ続ける。
function FlowArt() {
  return (
    <svg viewBox="0 0 240 140">
      <path className="bz-flow-line" d="M44 74 H196" pathLength={1} />
      <g className="bz-node bz-node-1">
        <rect x="26" y="52" width="36" height="44" rx="5" className="bz-solid" />
        <path d="M34 64 h20 M34 72 h20 M34 80 h12" className="bz-ink" />
      </g>
      <g className="bz-node bz-node-2">
        <rect x="100" y="54" width="40" height="40" rx="5" className="bz-solid" />
        <path d="M100 67 h40 M100 80 h40 M113 54 v40 M127 54 v40" className="bz-ink" />
      </g>
      <g className="bz-node bz-node-3">
        <rect x="176" y="52" width="40" height="44" rx="5" className="bz-solid" />
        <rect x="185" y="76" width="6" height="12" rx="1" className="bz-bar bz-bar-1" />
        <rect x="194" y="70" width="6" height="18" rx="1" className="bz-bar bz-bar-2" />
        <rect x="203" y="63" width="6" height="25" rx="1" className="bz-bar bz-bar-3" />
      </g>
      <circle cx="44" cy="74" r="4.5" className="bz-dot" />
    </svg>
  );
}

// 事業の発明：点線の下書きが画面になり、中身が入って、使う人が集まってくる。
function LaunchArt() {
  return (
    <svg viewBox="0 0 240 140">
      <rect x="62" y="22" width="116" height="92" rx="10" className="bz-sketch" pathLength={1} />
      <g className="bz-screen">
        <rect x="62" y="22" width="116" height="92" rx="10" className="bz-solid" />
        <path d="M62 40 H178" className="bz-ink" />
        <circle cx="72" cy="31" r="2.5" className="bz-dot-ink" />
        <rect x="76" y="52" width="40" height="8" rx="4" className="bz-fill" />
        <rect x="76" y="66" width="84" height="6" rx="3" className="bz-soft" />
        <rect x="76" y="78" width="64" height="6" rx="3" className="bz-soft" />
        <rect x="76" y="92" width="34" height="12" rx="6" className="bz-fill" />
      </g>
      <g className="bz-users">
        <g className="bz-user bz-user-1"><circle cx="200" cy="44" r="6" /><path d="M190 62 a10 8 0 0 1 20 0 z" /></g>
        <g className="bz-user bz-user-2"><circle cx="206" cy="82" r="6" /><path d="M196 100 a10 8 0 0 1 20 0 z" /></g>
        <g className="bz-user bz-user-3"><circle cx="38" cy="66" r="6" /><path d="M28 84 a10 8 0 0 1 20 0 z" /></g>
      </g>
    </svg>
  );
}

// 発明を、育てる：芽が伸びて葉が開き、まわりの矢印が回り続ける（使いながら良くし続ける）。
function GrowArt() {
  return (
    <svg viewBox="0 0 240 140">
      <g className="bz-cycle">
        <path d="M120 22 a48 48 0 1 1 -46 34" className="bz-ring" />
        <path d="M67 62 L74 56 L77 65" className="bz-ring" />
      </g>
      <path d="M96 112 H144" className="bz-ink" />
      <path d="M120 112 V64" className="bz-stem" pathLength={1} />
      <path d="M120 84 C104 84 96 74 96 62 C110 62 120 70 120 84 Z" className="bz-leaf bz-leaf-l" />
      <path d="M120 74 C136 74 146 64 146 50 C130 50 120 60 120 74 Z" className="bz-leaf bz-leaf-r" />
    </svg>
  );
}
