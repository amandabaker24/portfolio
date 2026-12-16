import Image from "next/image";
import { notFound } from "next/navigation";
import { work } from "@/components/work";
import { ArrowIcon } from "@/components/arrow-icon";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return work.map(({ slug }) => ({ slug }));
}
async function findStudy({ params }: Props) {
  const { slug } = await params;
  return work.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await findStudy(props);
  return {
    title: p.name + " | Amanda Baker",
    description: p.summary,
    openGraph: { images: [p.image] },
  };
}
export default async function Study(props: Props) {
  const p = await findStudy(props);
  const next = work[(work.indexOf(p) + 1) % work.length];
  return (
    <article className="study">
      <a className="back" href={"/#project-" + p.slug}>
        ← Selected work
      </a>
      <header className="cover">
        <Image
          src={p.image}
          style={{ viewTransitionName: p.slug }}
          fill
          sizes="94vw"
          alt=""
          preload
        />
        <div>
          <span className="micro">
            {p.number} — {p.category}
          </span>
          <h1>{p.name}</h1>
        </div>
      </header>
      {[
        ["Overview", p.summary],
        ["My role", p.role],
        ["The problem", p.problem],
        ["Technical challenge", p.challenge],
        ["System architecture", p.architecture],
        [
          "Technology stack",
          p.stack.join(" · ") || "Stack details pending confirmation.",
        ],
        ["Engineering trade-offs", p.decision],
        ["Key features", p.features],
        [
          "Interface",
          p.screen
            ? ""
            : p.slug === "quantum-med"
              ? "Interface images withheld for privacy."
              : "Screenshots pending review.",
        ],
        [
          "Results & lessons",
          p.result || "Project outcomes and lessons pending review.",
        ],
      ].map(([heading, body]) => (
        <section className="row" key={heading}>
          <h2 className="micro">{heading}</h2>
          {body ? (
            <p>{body}</p>
          ) : (
            <Image
              src={p.screen!}
              width={3022}
              height={1606}
              sizes="(max-width:760px) 92vw, 61vw"
              alt="Menoviq website builder with section controls and restaurant preview"
            />
          )}
        </section>
      ))}
      <a className="next" href={next.href}>
        <span className="micro">Next project</span>
        {next.name} <ArrowIcon />
      </a>
    </article>
  );
}
