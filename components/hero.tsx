"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { mountPortrait } from "./portrait-motion";
import { VenomButton } from "./venom-button";
import { emailHref } from "./contact";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const portrait = {
  src: "/amandaAnimation4/0.webp",
  fill: true,
  sizes: "(max-width:760px) 60vw, 45vh",
} as const;

function Portrait() {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (frame.current && canvas.current)
      return mountPortrait(frame.current, canvas.current);
  }, []);

  return (
    <div className="figure">
      <div className="portrait-frame" ref={frame}>
        <Image
          {...portrait}
          className="portrait-poster"
          unoptimized
          alt="Amanda Baker in a burgundy halter top and black trousers"
          loading="eager"
          fetchPriority="high"
        />
        <canvas ref={canvas} width={832} height={1806} aria-hidden="true" />
      </div>
    </div>
  );
}

function mountEntrance(stage: HTMLElement) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const nav = stage.closest(".wrap")?.querySelector(".nav-pill");
  const title = stage.querySelector("h1 svg")!;
  const [first, last] = title.querySelectorAll("text");
  const poster = stage.querySelector<HTMLImageElement>(".portrait-poster")!;
  const details = [
    ...(nav ? [nav] : []),
    stage.querySelector(".identity")!,
    stage.querySelector(".hero-hire")!,
    stage.querySelector(".manifesto")!,
  ];
  let timeline: gsap.core.Timeline | undefined;
  let finished = false;

  function finish() {
    finished = true;
    stage.removeAttribute("data-opening");
    timeline?.revert();
    timeline = undefined;
    motion.removeEventListener("change", finish);
    window.removeEventListener("focusin", finish);
    window.removeEventListener("scroll", finish);
  }

  if (motion.matches || window.scrollY > 0 || location.hash) {
    finish();
    return;
  }

  stage.dataset.opening = "pending";
  motion.addEventListener("change", finish);
  window.addEventListener("focusin", finish);
  window.addEventListener("scroll", finish, { passive: true });

  // Wait only for the first still and the typeface used by the name.
  const font = getComputedStyle(first).fontFamily;
  Promise.allSettled([poster.decode(), document.fonts.load(`790 316px ${font}`)])
    .then(() => {
      if (finished) return;
      timeline = gsap.timeline({
        defaults: { ease: "power4.out" },
        onStart: () => {
          stage.dataset.opening = "running";
        },
        onComplete: finish,
      });
      // Move each word through a stationary window in the SVG's 1200-unit viewBox.
      timeline
        .from(first, { attr: { x: 635 }, duration: 1.16 }, 0)
        .from(last, { attr: { x: 85 }, duration: 1.16 }, 0)
        .fromTo(
          details,
          { opacity: 0, y: 9 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.065 },
          1.1,
        );
    });
  return finish;
}

export function Hero() {
  const stage = useRef<HTMLElement>(null);
  useEffect(() => mountEntrance(stage.current!), []);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const depth = useTransform(scrollY, [0, 950], [0, 105]);
  return (
    <section className="portrait-stage" ref={stage} data-opening="pending">
      <motion.h1 aria-label="Amanda Baker" style={{ y: reduce ? 0 : depth }}>
        <svg
          aria-hidden="true"
          color="#638cbe"
          viewBox="0 0 1200 244"
          preserveAspectRatio="none"
        >
          <g className="name-left">
            <text x="-4" y="233" textLength="567" lengthAdjust="spacingAndGlyphs">
              AMANDA
            </text>
          </g>
          <g className="name-right">
            <text x="694" y="233" textLength="508" lengthAdjust="spacingAndGlyphs">
              BAKER
            </text>
          </g>
        </svg>
      </motion.h1>
      <Portrait />
      <div className="identity">
        <h2>Software Engineer</h2>
      </div>
      <div className="manifesto">
        <p>
          I build full-stack applications and thoughtful digital experiences at
          the intersection of engineering and design.
        </p>
      </div>
      <VenomButton href={emailHref} className="hero-hire" />
    </section>
  );
}
