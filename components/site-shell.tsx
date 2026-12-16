import { email, emailHref } from "@/components/contact";
import Link from "next/link";
import "./site-shell.css";
import { ArrowIcon } from "./arrow-icon";
import { ProfileLinks } from "./profile-links";
import { SiteHeader } from "./site-header";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap" id="top">
      <SiteHeader>
        <Link href="/" className="brand" aria-label="Amanda Baker home">
          AB
        </Link>
        <nav aria-label="Main">
          <Link href="/#about">About</Link>
          <Link href="/#skills">Skills</Link>
          <Link href="/#work">Work</Link>
          <Link href="/#experience">Experience</Link>
        </nav>
      </SiteHeader>
      <main>{children}</main>
      <footer id="contact">
        <h2>
          Let’s build something <em>meaningful.</em>
        </h2>
        <div className="flex flex-wrap items-center gap-6">
          <a href={emailHref}>{email}</a>
          <ProfileLinks />
          <a href="/AmandaBaker_SWE.pdf">
            Resume <ArrowIcon />
          </a>
          <a className="ml-auto" href="#top">
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
