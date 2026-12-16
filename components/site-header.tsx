"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function SiteHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = header.current!;
    let compact = false;
    function update() {
      const next = window.scrollY > (compact ? 8 : 32);
      if (next === compact) return;
      compact = next;
      node.toggleAttribute("data-compact", compact);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header ref={header} className="site-header">
      <div className="nav-pill">{children}</div>
    </header>
  );
}
