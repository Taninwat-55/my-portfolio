import type { Metadata } from "next";
import Link from "next/link";
import { cases, leadCaseIds, personalInfo, services, siteContent } from "@/app/data";
import { GridLines } from "@/app/world/GridLines";
import { HookReel, type ReelItem } from "@/app/world/HookReel";
import { SmoothScroll } from "@/app/world/SmoothScroll";
import { WorldFooter } from "@/app/world/WorldFooter";
import { WorldNav } from "@/app/world/WorldNav";
import { WorldShell } from "@/app/world/WorldShell";
import { AskSiteLazy } from "@/app/world/AskSiteLazy";
import { worldImage } from "@/app/world/worldImage";
import { Door } from "@/app/world/effects/crystallize/Door";
import { Hall } from "@/app/world/effects/crystallize/Hall";
import styles from "./home.module.css";

/**
 * The homepage, in the Crystallize world.
 *
 * The hook (Ice, 2026-12-17): a visitor decides in seconds, so the first
 * screen opens a question and shows the work moving, with no loader in front.
 * Hero ("Eight projects. None of them look alike.", the reel, two doors) →
 * door → the glyph hall (the evidence) → the payoff that answers the hero's
 * question → close.
 *
 * Title, description and JSON-LD come from the root layout; the world's code
 * only enhances HTML that is already complete without JS.
 */
export const metadata: Metadata = {
  // English only since 2026-10-25: /th, /sv and /da redirect here, so no
  // hreflang alternates (they would point at redirects).
  alternates: { canonical: "https://taninwatkaewpankan.xyz" },
};

// Never advertise how the code gets written (Ice, 2026-10-25: telling people
// about agents cuts both ways; some like it, some stop trusting the work).
const STATEMENT =
  "Most of building good software is judgment: what is worth building, what to cut, and how it should feel when it is done.";

// Short labels for the reel. Concepts say so: there is no client behind them.
const NOTES: Record<string, string> = {
  trailr: "AI video startup, platform redesign",
  bevisly: "Skill-proof product",
  mockmate: "AI interview practice",
  racha: "Client site, wellness studio",
  lumina: "Harbour bathhouse, concept",
  saep: "Thai chef's table, concept",
  "forste-lys": "Harbour café, concept",
  "lag-paa-lag": "Konditori, concept",
};

// The reel's order is not the hall's. Its first frame carries the
// first-glance verdict, so it opens on the calmest, most striking screen
// (Lumina), then the client site, then range. Busy product UI comes later.
// A lead case missing here still plays, at the end.
const REEL_ORDER = ["lumina", "racha", "lag-paa-lag", "trailr", "saep", "forste-lys", "mockmate", "bevisly"];

const lead = leadCaseIds.flatMap((id) => cases.filter((c) => c.id === id));

const rank = (id: string) => (REEL_ORDER.includes(id) ? REEL_ORDER.indexOf(id) : REEL_ORDER.length);
const reel: ReelItem[] = [...lead].sort((a, b) => rank(a.id) - rank(b.id)).map((c) => {
  const poster = c.clip
    ? {
        src: `/world/${c.id}/clip-poster.webp`,
        srcSet: `/world/${c.id}/clip-poster-720.webp 720w, /world/${c.id}/clip-poster.webp 1280w`,
      }
    : worldImage(c.images[0]);
  return { id: c.id, title: c.title, note: NOTES[c.id] ?? c.tag, poster, clip: c.clip };
});

// The hook counts the hall's real projects, so it stays true as the work
// grows (it said "Six" until Første Lys and Lag på Lag arrived).
const COUNT = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const projectCount = COUNT[lead.length] ?? String(lead.length);

const projects = [
  ...lead.map((c) => ({ id: c.id, title: c.title, sub: c.sub, tag: c.tag, image: c.images[0], clip: c.clip })),
  // The hall's last room, kept free for the next client (prototype, Ice
  // 2026-10-31). The price is read from services, never typed here.
  {
    id: "yours",
    title: "Your business, here",
    sub: `A website for your local business, custom-built in code. ${services.offers[0].priceRange}.`,
    tag: "Your project",
    image: "/assets/yours/your-project.webp",
    href: "/services",
    linkLabel: "Build mine",
  },
];

export default function Home() {
  return (
    <WorldShell>
      <SmoothScroll />

      <main id="main-content">
        <div className={styles.outside}>
          <GridLines />

          <section className={styles.hero} aria-label="Introduction">
            <WorldNav workHref="#work-title" home className={styles.heroNav} />

            {/* The h1 is who he is, so search and screen readers start with
                the name; the hook below is the large line people read. */}
            <h1 className={styles.who}>
              {personalInfo.name} <em>({personalInfo.nickname})</em>
              <span className="sr-only">,</span>
              <span className={styles.role}>{siteContent.roleLabel} and creative developer, Copenhagen</span>
            </h1>

            {/* An open loop: the payoff after the hall answers it. */}
            <p className={styles.hook}>
              <span className={styles.hookLine}>{projectCount} projects.</span>{" "}
              <span className={`${styles.hookLine} ${styles.hookSecond}`}>None of them look alike.</span>
            </p>

            <HookReel items={reel} className={styles.reelPlace} />

            <div className={styles.intro}>
              <p className={styles.nudge}>
                Scroll to see why. <span aria-hidden="true">↓</span>
              </p>
              <p className={styles.status}>Open to full-time roles and client projects</p>
              {/* Clients first (Ice, 2026-12-17); recruiters one glance away. */}
              <div className={styles.ctas}>
                <Link className={styles.ctaPrimary} href="/services">
                  Build my website <span aria-hidden="true">→</span>
                </Link>
                <Link className={styles.ctaSecondary} href="/about">
                  Hire me <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>
        </div>

        <Door />

        <div data-tone="ink" className={styles.inside}>
          <Hall projects={projects} />

          {/* The loop closes. Real reasons from real projects only. */}
          <section className={styles.payoff} aria-labelledby="why-title">
            <h2 id="why-title" className={styles.payoffKicker}>
              Why none of them look alike
            </h2>
            <p className={styles.payoffText}>
              Lumina is slow and quiet, because people go to a sauna to slow down. Trailr is dense,
              because film marketers work in it all day. Each design starts from the people who will
              use it.
            </p>
            <p className={styles.payoffSmall}>{STATEMENT}</p>
          </section>

          <section className={styles.close} aria-labelledby="close-title">
            <h2 id="close-title" className={styles.closeTitle}>
              What brings you here?
            </h2>
            <ul className={styles.doors}>
              <li>
                <Link href="/services">Build mine</Link>
                {/* The floor, so a client sees it before clicking (Ice, 2026-10-31). */}
                <span className={styles.doorNote}>{services.offers[0].priceRange.replace("From", "from")}</span>
              </li>
              <li>
                <Link href="/about">Hire me</Link>
              </li>
            </ul>
            <AskSiteLazy className={styles.askSite} />
          </section>
        </div>
      </main>

      {/* Outside <main>, so it is the page's contentinfo landmark; in the ink
          tone, so the dark room runs to the bottom of the page. */}
      <div data-tone="ink" className={styles.inside}>
        <WorldFooter />
      </div>
    </WorldShell>
  );
}
