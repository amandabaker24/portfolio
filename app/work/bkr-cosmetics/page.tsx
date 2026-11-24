import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CaseLabel } from "@/components/product-case-shared";
import "@/components/product-case-studies.css";
import "./bkr-case-study.css";

export const metadata: Metadata = {
  title: "bkr cosmetics — Amanda Baker",
  description: "A prelaunch skincare e-commerce website with a skincare survey, product concept voting, and an email waitlist.",
};

export default function BkrCosmeticsPage() {
  return (
    <article className="pc-case pc-bkr">
      <header className="pc-hero">
        <div className="pc-breadcrumb">
          <Link href="/#project-bkr-cosmetics">Selected work</Link>
          <span>E-COMMERCE WEBSITE</span>
        </div>
        <div className="bkr-case-hero">
          <div>
            <h1>bkr cosmetics</h1>
            <p>A prelaunch skincare website where shoppers can help shape what the brand develops first.</p>
            <a className="bkr-live-link" href="https://www.bkrcosmetics.com/">
              Visit bkr cosmetics
            </a>
          </div>
          <Image
            src="/bkr-cosmetics/fountain-vial.webp"
            width={1122}
            height={1402}
            sizes="(max-width: 700px) 100vw, 50vw"
            alt="Glass vial beneath a stone fountain in the bkr homepage artwork"
            preload
          />
        </div>
        <div className="pc-meta">
          <div><span>MY ROLE</span><p>Full Stack Software Engineer</p></div>
          <div><span>PROJECT TYPE</span><p>Prelaunch e-commerce</p></div>
          <div><span>THE STACK</span><p>Next.js / TypeScript / PostgreSQL / Prisma</p></div>
        </div>
      </header>

      <section className="pc-section" aria-labelledby="bkr-experience">
        <CaseLabel>THE EXPERIENCE</CaseLabel>
        <div className="pc-section-heading">
          <h2 id="bkr-experience">From skincare routines to product decisions</h2>
        </div>
        <div className="pc-three-up">
          <div><h3>Skin Discovery</h3><p>An anonymous survey asks about skincare routines, priorities, and concerns.</p></div>
          <div><h3>Product Lab</h3><p>Visitors can compare four concepts and vote on which one bkr should develop first.</p></div>
          <div><h3>Waitlist</h3><p>Visitors can sign up for development updates and receive a branded welcome email.</p></div>
        </div>
      </section>

      <section className="pc-section" aria-labelledby="bkr-research">
        <CaseLabel>RESEARCH TOOLS</CaseLabel>
        <div className="pc-split bkr-case-research">
          <Image
            src="/bkr-cosmetics/radiance.webp"
            width={1254}
            height={1254}
            sizes="(max-width: 700px) 100vw, 44vw"
            alt="Amber dropper bottle from the bkr Product Lab"
          />
          <div className="pc-prose">
            <h2 id="bkr-research">A dashboard for prelaunch feedback</h2>
            <p>The admin dashboard brings survey responses, concept votes, and waitlist activity together. The team can review preferences by audience segment and export research data for further analysis.</p>
          </div>
        </div>
      </section>
    </article>
  );
}
