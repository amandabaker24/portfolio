"use client";
import { useEffect, useRef } from "react";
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

export function Hero() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const depth = useTransform(scrollY, [0, 950], [0, 105]);
  return (
    <section className="portrait-stage">
      <motion.h1 aria-label="Amanda Baker" style={{ y: reduce ? 0 : depth }}>
        <svg
          aria-hidden="true"
          color="#638cbe"
          viewBox="0 0 1200 244"
          preserveAspectRatio="none"
        >
          <text x="-4" y="233" textLength="567" lengthAdjust="spacingAndGlyphs">
            AMANDA
          </text>
          <text
            x="694"
            y="233"
            textLength="508"
            lengthAdjust="spacingAndGlyphs"
          >
            BAKER
          </text>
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
