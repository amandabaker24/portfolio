"use client";
import { useState } from "react";

const groups = [
  "All",
  "Frontend",
  "Backend",
  "Databases",
  "Infrastructure",
  "Development tools",
];
const elements: [string, string, number, string][] = [
  [
    "Ts",
    "TypeScript",
    1,
    "I model the shapes of data shared by interfaces and services so mismatches surface before runtime.",
  ],
  [
    "Js",
    "JavaScript",
    1,
    "I use browser events and asynchronous functions to make interfaces respond to input.",
  ],
  [
    "Re",
    "React",
    1,
    "I break a workflow into components and keep shared state close to the components that need it.",
  ],
  [
    "Nx",
    "Next.js",
    1,
    "I pair pre-rendered pages with interactive client components, including the project gallery on this site.",
  ],
  [
    "Nd",
    "Node.js",
    2,
    "I build services that coordinate database requests and third-party API calls.",
  ],
  [
    "Ns",
    "NestJS",
    2,
    "I separate request handling from application logic using controllers and injectable services.",
  ],
  [
    "Ap",
    "REST APIs",
    2,
    "I design request and response contracts and account for errors at integration boundaries.",
  ],
  [
    "Pg",
    "PostgreSQL",
    3,
    "I model relationships and use database constraints to keep related records consistent.",
  ],
  [
    "Rd",
    "Redis",
    3,
    "I use expiring keys for data that should only be kept temporarily.",
  ],
  [
    "Pr",
    "Prisma",
    3,
    "I describe models in a schema and use typed queries to work with application data.",
  ],
  [
    "Aw",
    "AWS",
    4,
    "I work with cloud infrastructure to run applications outside the local development environment.",
  ],
  [
    "Dk",
    "Docker",
    4,
    "I package services with their dependencies to keep environments consistent.",
  ],
  [
    "Gt",
    "Git",
    5,
    "I use branches and focused commits to make changes easier to review and reverse.",
  ],
  [
    "Ci",
    "CI/CD",
    5,
    "I automate checks so changes can be tested consistently before a release.",
  ],
];
export function Skills() {
  const [filter, setFilter] = useState(0);
  const [active, show] = useState(0);

  return (
    <section className="chapter" id="skills">
      <h2 className="display">
        Technical <em>elements.</em>
      </h2>
      <div
        className="filters"
        role="group"
        aria-label="Filter technical elements"
      >
        {groups.map((group, i) => (
          <button
            key={group}
            aria-pressed={i === filter}
            onClick={() => {
              setFilter(i);
              show(i ? elements.findIndex((el) => el[2] === i) : 0);
            }}
          >
            {group}
          </button>
        ))}
      </div>
      <div className="skill-layout">
        <div className="elements">
          {elements.map(([symbol, name, category], i) => (
            <button
              key={name}
              disabled={filter !== 0 && category !== filter}
              data-group={category}
              aria-pressed={active === i}
              onClick={() => show(i)}
              onFocus={() => show(i)}
              onMouseEnter={(event) => {
                if (!event.currentTarget.disabled) show(i);
              }}
            >
              <small>{String(i + 1).padStart(2, "0")}</small>
              <b>{symbol}</b>
              {name}
            </button>
          ))}
        </div>
        <div className="explain" aria-live="polite" aria-atomic="true">
          <span className="micro">{groups[elements[active][2]]}</span>
          <h3>{elements[active][1]}</h3>
          <p>{elements[active][3]}</p>
        </div>
      </div>
    </section>
  );
}
