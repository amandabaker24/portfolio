"use client";
import { useEffect, useRef, useState } from "react";
import { work } from "./work";
function Activity() {
  const [activity, setActivity] = useState("View public activity");
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        fetch(
          "https://api.github.com/users/amandabaker24/events/public?per_page=1",
          {
            signal: controller.signal,
            credentials: "omit",
            referrerPolicy: "no-referrer",
          },
        )
          .then((r) => (r.ok ? r.json() : null))
          .then((events) => {
            if (events?.[0]?.created_at)
              setActivity(
                "Latest public activity · " +
                  new Date(events[0].created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }),
              );
          })
          .catch(() => {
            /* The profile link remains usable offline or when rate limited. */
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(link.current!);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, []);
  return (
    <a ref={link} href="https://github.com/amandabaker24">
      <span className="micro">GitHub</span>
      <strong>@amandabaker24</strong>
      {activity} ↗
    </a>
  );
}
export function Milestones() {
  return (
    <section className="chapter milestones">
      <h2 className="display">
        Small wins, <em>big milestones.</em>
      </h2>
      <div className="ledger">
        <Activity />
        <a href="#work">
          <span className="micro">Selected work</span>
          <strong>{String(work.length).padStart(2, "0")} case studies</strong>
          Explore the projects ↑
        </a>
        <a href={work[0].href}>
          <span className="micro">Professional work</span>
          <strong>QuantumMed</strong>Full-stack healthcare applications ↗
        </a>
      </div>
    </section>
  );
}
