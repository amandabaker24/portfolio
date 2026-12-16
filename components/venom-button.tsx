"use client";

import { useEffect, useRef } from "react";
import { mountWeb } from "./venom-motion";
import "./venom-button.css";

export function VenomButton({
  href,
  children = "Hire Me",
  className = "",
}: {
  href: string;
  children?: string;
  className?: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => mountWeb(link.current!, canvas.current!), []);
  return (
    <a ref={link} className={`venom-button ${className}`} href={href}>
      <span className="venom-layer" aria-hidden="true">
        <canvas ref={canvas} />
      </span>
      <span className="venom-label">{children}</span>
    </a>
  );
}
