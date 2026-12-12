"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

import { brandMessage, primaryCta, valueMessage } from "@/lib/messaging";
import { drawScene, getHeroProgress, getSceneLayout, INTRO_MS, overlayState, sceneProgress, type CardRect, type Rect, type SceneLayout } from "./scene";
import "./invention-hero.css";

export type HeroCase = { slug: string; company: string; headline: string; tag: string; image?: string };

const MOBILE = 760;
const quoteEnd = brandMessage.indexOf("」") + 1;
const taglineLines = [brandMessage.slice(0, quoteEnd), brandMessage.slice(quoteEnd)];

// Free region for the box and parts: right of the copy on desktop, above it on phones.
// On desktop the region mirrors the copy's left margin on the right and is centred on
// the copy vertically, so copy and box read as one centred composition on wide screens.
export function sceneRegion(width: number, height: number, header: number, copy: Rect): Rect {
  if (width < MOBILE) {
    const top = header + 12;
    return { x: 12, y: top, w: width - 24, h: Math.max(140, copy.y - 16 - top) };
  }
  const left = copy.x + copy.w + 24;
  const w = Math.max(200, width - copy.x - left);
  const top = header + 24, bottom = height - 40;
  const h = Math.max(200, Math.min(bottom - top, w * 0.95));
  const y = Math.min(bottom - h, Math.max(top, copy.y + copy.h / 2 - h / 2));
  return { x: left, y, w, h };
}

export function InventionHero({ cases }: { cases: HeroCase[] }) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const stage = hero.querySelector<HTMLElement>(".inv-stage")!;
    const canvas = hero.querySelector<HTMLCanvasElement>(".inv-canvas")!;
    const copy = hero.querySelector<HTMLElement>(".inv-copy")!;
    const region = hero.querySelector<HTMLElement>(".inv-cases")!;
    const head = hero.querySelector<HTMLElement>(".inv-cases-head")!;
    const cards = [...hero.querySelectorAll<HTMLElement>("[data-case-card]")];
    const context = canvas.getContext("2d");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let layout: SceneLayout | null = null;
    let scale = 1, frame = 0, inView = true, motion = false;
    // The intro clock runs only while the hero is on screen.
    let introElapsed = 0, introLast = 0;

    const setAccessible = (element: HTMLElement, hidden: boolean) => {
      if (element.getAttribute("aria-hidden") !== String(hidden)) element.setAttribute("aria-hidden", String(hidden));
      if (element.inert !== hidden) element.inert = hidden;
    };
    const relative = (element: Element, origin: DOMRect): Rect => {
      const bounds = element.getBoundingClientRect();
      return { x: bounds.left - origin.left, y: bounds.top - origin.top, w: bounds.width, h: bounds.height };
    };
    const cardRect = (card: HTMLElement, origin: DOMRect): CardRect => {
      const rect = relative(card, origin);
      const image = card.querySelector(".inv-case-thumb");
      if (!image) return rect;
      const thumb = relative(image, origin);
      return { ...rect, thumb: { ...thumb, x: thumb.x - rect.x, y: thumb.y - rect.y } };
    };
    const build = () => {
      const origin = stage.getBoundingClientRect();
      const width = stage.clientWidth, height = stage.clientHeight;
      scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const header = document.querySelector("header")?.getBoundingClientRect().height ?? 78;
      layout = getSceneLayout(width, height, sceneRegion(width, height, header, relative(copy, origin)), cards.map((card) => cardRect(card, origin)));
    };
    const render = () => {
      frame = 0;
      if (!motion || !context) return;
      if (!layout) build();
      const bounds = hero.getBoundingClientRect();
      const scroll = getHeroProgress(bounds.top, hero.offsetHeight, stage.offsetHeight);
      const now = performance.now();
      if (introElapsed < INTRO_MS) introElapsed = scroll > 0 ? INTRO_MS : introElapsed + Math.min(50, introLast ? now - introLast : 0);
      introLast = now;
      const p = sceneProgress(scroll, introElapsed / INTRO_MS);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      drawScene(context, p, layout!);
      const state = overlayState(p);
      copy.style.opacity = String(state.copyOpacity);
      setAccessible(copy, state.copyInactive);
      head.style.opacity = String(state.headOpacity);
      for (const card of cards) card.style.opacity = String(state.cardsOpacity);
      setAccessible(region, !state.casesActive);
      if (introElapsed < INTRO_MS) schedule();
    };
    const schedule = () => {
      if (motion && inView && !document.hidden && !frame) frame = window.requestAnimationFrame(render);
      else if (!frame) introLast = 0;
    };
    const invalidate = () => { layout = null; schedule(); };
    const reset = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      for (const element of [copy, head, ...cards]) element.style.removeProperty("opacity");
      for (const element of [copy, region]) setAccessible(element, false);
      context?.clearRect(0, 0, canvas.width, canvas.height);
    };
    const update = () => {
      motion = Boolean(context) && !preference.matches;
      introElapsed = 0; introLast = 0;
      hero.dataset.scrollMotion = String(motion);
      reset();
      invalidate();
    };

    const resizer = new ResizeObserver(invalidate);
    for (const element of [stage, copy, region]) resizer.observe(element);
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); });
    visibility.observe(hero);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", schedule);
    preference.addEventListener("change", update);
    update();

    return () => {
      window.cancelAnimationFrame(frame);
      resizer.disconnect();
      visibility.disconnect();
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
      preference.removeEventListener("change", update);
    };
  }, [cases.length]);

  return (
    <section ref={heroRef} className="inv-hero" data-motion-hero aria-labelledby="inv-hero-title">
      <div className="inv-stage">
        <div className="inv-screen">
          <canvas className="inv-canvas" aria-hidden="true" />
          <Image className="inv-static" src="/hero-static.svg" alt="" aria-hidden="true" width={640} height={560} unoptimized />
          <noscript><style>{".inv-static{display:block}"}</style></noscript>
          <div className="inv-copy">
            <p className="inv-eyebrow">北海道・札幌発</p>
            {/* 「…」までを1行目、「を、発明する。」を2行目に固定する。
                登場時は箱と呼応して、カギかっこが中央から左右へ開き、中の言葉が現れる */}
            <h1 id="inv-hero-title">
              <span className="inv-title-line">
                <span className="inv-quote inv-quote-open">{taglineLines[0].slice(0, 1)}</span>
                <span className="inv-quote-body">{taglineLines[0].slice(1, -1)}</span>
                <span className="inv-quote inv-quote-close">{taglineLines[0].slice(-1)}</span>
              </span>
              <span className="inv-title-line"><span className="inv-title-verb">{taglineLines[1]}</span></span>
            </h1>
            {/* 文ごとに行を分け、幅が足りないときは文節の切れ目で折り返す */}
            <p className="inv-lead">{valueMessage.split(/(?<=。)/).map((sentence) => <span key={sentence} className="inv-lead-line">{sentence}</span>)}</p>
            <div className="inv-ctas">
              <Link className="inv-btn" href={primaryCta.href}>{primaryCta.label}<span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
        <div className="inv-cases" id="featured-cases" role="region" aria-labelledby="inv-cases-title">
          <div className="inv-cases-head">
            <div>
              <p className="inv-eyebrow">導入事例</p>
              <h2 id="inv-cases-title">「できたらいいな」が、形になった現場</h2>
            </div>
            <Link className="inv-more" href="/cases">導入事例一覧へ <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="inv-case-list">
            {cases.map((item) => (
              <li key={item.slug} data-case-card>
                <Link className="inv-case" href={`/cases/${item.slug}`}>
                  {item.image && (
                    <span className="inv-case-thumb">
                      <Image src={item.image} alt="" fill sizes="(min-width: 761px) 33vw, 96px" />
                    </span>
                  )}
                  <span className="inv-case-body">
                    <span className="inv-case-tag">{item.tag}</span>
                    <span className="inv-case-company">{item.company}</span>
                    <h3>{item.headline}</h3>
                    <span className="inv-case-more">事例を読む <span aria-hidden="true">→</span></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {cases.length === 0 && <p>導入事例は現在準備中です。</p>}
        </div>
      </div>
    </section>
  );
}
