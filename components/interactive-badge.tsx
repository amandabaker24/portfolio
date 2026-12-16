"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import "@fontsource/caveat/latin-500.css";
import "./interactive-badge.css";

const Scene = dynamic(() => import("./badge-scene"), { ssr: false });

function StillBadge() {
  const [back, setBack] = useState(false);
  return (
    <button
      type="button"
      className="badge-still"
      aria-label="Flip employee badge"
      aria-pressed={back}
      onClick={() => setBack(!back)}
    >
      <Image
        src={back ? "/badge-back.webp" : "/badge-front.webp"}
        alt=""
        width={720}
        height={1000}
        unoptimized
      />
    </button>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <StillBadge /> : this.props.children;
  }
}

export function InteractiveBadge() {
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "still" | "live">("pending");
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = stage.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let supported: boolean | undefined;
    let near = false;
    function prepare() {
      if (reduce.matches) return setMode("still");
      if (!near) return;
      if (supported === undefined) {
        const context = document.createElement("canvas").getContext("webgl2");
        supported = !!context;
        context?.getExtension("WEBGL_lose_context")?.loseContext();
      }
      setMode(supported ? "live" : "still");
    }
    const preload = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near = true;
        preload.disconnect();
        prepare();
      },
      { rootMargin: "500px" },
    );
    const view = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    preload.observe(node);
    view.observe(node);
    reduce.addEventListener("change", prepare);
    return () => {
      preload.disconnect();
      view.disconnect();
      reduce.removeEventListener("change", prepare);
    };
  }, []);
  return (
    <div className="employee-badge" ref={stage}>
      <div className="badge-note" aria-hidden="true">
        {mode === "still" ? "Tap to flip!" : "Go ahead, grab me!"}
        <svg
          viewBox="0 0 90 76"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 5Q2 63 80 65M65 54L81 65L65 73" />
        </svg>
      </div>
      {mode === "still" && <StillBadge />}
      {mode === "live" && (
        <SceneBoundary>
          <Scene active={visible} />
        </SceneBoundary>
      )}
      <span className="sr-only">
        Amanda Baker, Full Stack Software Engineer at
        &lt;insert your company name&gt;.
        Curious by nature. Engineer by choice. Working at a startup has taught
        me how to adapt quickly, take ownership, and build things from the
        ground up. I&apos;m looking for a team where I can contribute, tackle
        challenging problems, and continue growing as an engineer. Core strengths
        include full-stack development, system architecture, API integrations,
        and problem-solving. Seeking Software Engineering · Full-Stack
        Engineering. Location: Atlanta, Georgia.
      </span>
    </div>
  );
}
