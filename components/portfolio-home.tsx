"use client";
import { Hero } from "./hero";
import { InteractiveBadge } from "./interactive-badge";
import { ProfileLinks } from "./profile-links";
import "./profile-links.css";
import { Skills } from "./skills";
import { Milestones } from "./milestones";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { spring } from "framer-motion";
import { work } from "./work";
import { ArrowIcon } from "./arrow-icon";

const easing = String(spring({ keyframes: [0, 1], duration: 650, bounce: 0 }));
function Gallery() {
  const [selected, select] = useState<number | null>(null);
  const active = selected ?? 0;
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    function restore() {
      const index = work.findIndex(
        (p) => location.hash === "#project-" + p.slug,
      );
      select(index >= 0 ? index : 0);
    }
    restore();
    window.addEventListener("hashchange", restore);
    return () => window.removeEventListener("hashchange", restore);
  }, []);
  function step(delta: number) {
    const next = (active + delta + work.length) % work.length;
    select(next);
  }
  return (
    <section id="work" aria-label="Selected work" className="chapter">
      <h2 className="display">
        Things I’ve <em>built.</em>
      </h2>
      <div className="gallery" data-ready={selected !== null}>
        {work.map((p, i) => {
          const open = i === active;
          return (
            <article
              key={p.slug}
              id={"project-" + p.slug}
              className="panel"
              data-open={open}
              style={{ transition: "flex-grow " + easing }}
            >
              <Image
                className="art"
                fill
                src={p.image}
                sizes="(max-width: 760px) 94vw, 58vw"
                alt=""

                style={{ viewTransitionName: p.slug }}
              />
              <button
                type="button"
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                aria-label={p.name}
                aria-expanded={open}
                aria-controls={p.slug}
                onPointerEnter={(e) => {
                  if (
                    e.pointerType === "mouse" &&
                    matchMedia("(hover:hover) and (min-width:761px)").matches &&
                    !e.currentTarget.parentElement?.parentElement?.matches(
                      ":focus-visible, :has(a:focus-visible)",
                    )
                  )
                    select(i);
                }}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  if (
                    [
                      "ArrowRight",
                      "ArrowDown",
                      "ArrowLeft",
                      "ArrowUp",
                    ].includes(e.key)
                  ) {
                    e.preventDefault();
                    const delta = ["ArrowRight", "ArrowDown"].includes(e.key)
                      ? 1
                      : -1;
                    const next = (i + delta + work.length) % work.length;
                    select(next);
                    buttons.current[next]?.focus({ preventScroll: true });
                  }
                }}
              >
                <span className="num">0{i + 1}</span>
                <span className="spine">{p.name}</span>
              </button>
              <div className="details" id={p.slug} inert={!open}>
                <span className="micro category">{p.category}</span>
                <div className="caption">
                  <h3>{p.name}</h3>
                  <p>{p.summary}</p>
                  <div className="responsibility">{p.role}</div>
                  {p.stack.length > 0 && (
                    <div className="tools">
                      {p.stack.slice(0, 4).join("  /  ")}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-x-4 sm:gap-x-7">
                    {p.website && (
                      <a
                        href={p.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${p.name} website (opens in a new tab)`}
                      >
                        Visit Site <ArrowIcon />
                      </a>
                    )}
                    <a
                      href={p.href}
                      onClick={(event) => {
                        if (!event.metaKey && !event.ctrlKey && !event.shiftKey)
                          history.replaceState(
                            history.state,
                            "",
                            "#project-" + p.slug,
                          );
                      }}
                      aria-label={"View " + p.name + " case study"}
                    >
                      View Case Study <ArrowIcon />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="controls">
        <span aria-live="polite" className="micro">
          <span className="sr-only">{work[active].name}</span>0{active + 1}
        </span>
        <div className="track">
          <div style={{ transform: "translateX(" + active * 100 + "%)" }} />
        </div>
        <span className="micro">04</span>
        {[-1, 1].map((d) => (
          <button
            key={d}
            aria-label={d === 1 ? "Next project" : "Previous project"}
            onClick={() => step(d)}
          >
            <ArrowIcon direction={d === 1 ? "right" : "left"} />
          </button>
        ))}
      </div>
    </section>
  );
}

function Timeline() {
  return (
    <section className="chapter timeline" id="experience">
      <h2 className="display">
        Always <em>evolving.</em>
      </h2>
      <details open>
        <summary>
          <span className="micro">Experience · February 2026 – Present</span>
          <span>
            QuantumMed<small>Full-stack software engineer</small>
          </span>
        </summary>
        <div>
          <p>
            At a fast-paced health technology startup, I work across disciplines
            to take a feature from an idea to a working interface. My
            responsibilities include database design, frontend and backend
            architecture, and third-party API integrations.
          </p>
          <a href={work[0].href}>Explore my work at QuantumMed ↗</a>
        </div>
      </details>
      <details>
        <summary>
          <span className="micro">Education</span>
          <span>
            Georgia State University<small>Computer science</small>
          </span>
        </summary>
        <div>
          <p>
            I studied computer science at Georgia State University. I enjoy
            solving complex problems, building systems that scale, and making
            things simple enough that nobody needs to read the documentation.
          </p>
          <a href="#skills">Explore my technical skills ↑</a>
        </div>
      </details>
    </section>
  );
}
export function PortfolioHome() {
  return (
    <>
      <Hero />
      <section id="about" className="chapter bio">
        <div>
          <h2 className="display">
            Hi, I’m <em>Amanda.</em>
          </h2>
          <p>
            Hey, I&apos;m Amanda! I&apos;m a full-stack software engineer based
            in Atlanta and a computer science graduate from Georgia State
            University.
          </p>
          <p>
            I currently work at a health tech startup, where I get to work on
            everything from backend architecture to designing user interfaces.
            I enjoy figuring out how things work, finding better ways to build
            them, and making complicated things easier to use.
          </p>
          <p>
            Outside of work, you&apos;ll usually find me building one of my own
            projects. I&apos;m always coming up with new ideas, experimenting
            with different technologies, and learning something along the way.
          </p>
          <p>
            I genuinely enjoy building things, whether that&apos;s a complex
            software system, a business, or just an idea I wanted to bring to
            life.
          </p>
          <div className="bio-profiles">
            <ProfileLinks />
          </div>
        </div>
        <div className="credentials">
          <InteractiveBadge />
          <p>
            I build things, break things, fix things, and make them look good
            along the way. Currently working at <strong>QuantumMed</strong>.
          </p>
        </div>
      </section>
      <Skills />
      <Gallery />
      <Timeline />
      <Milestones />
    </>
  );
}
