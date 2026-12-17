import type { Metadata } from "next";
import Link from "next/link";
import { cases, leadCaseIds, personalInfo, siteContent } from "@/app/data";
import { GridLines } from "@/app/world/GridLines";
import { SmoothScroll } from "@/app/world/SmoothScroll";
import { WorldFooter } from "@/app/world/WorldFooter";
import { WorldNav } from "@/app/world/WorldNav";
import { WorldShell } from "@/app/world/WorldShell";
import { AskSiteLazy } from "@/app/world/AskSiteLazy";
import { worldImage } from "@/app/world/worldImage";
import { Door } from "@/app/world/effects/crystallize/Door";
import { Hall } from "@/app/world/effects/crystallize/Hall";
import { Scramble } from "@/app/world/effects/crystallize/Scramble";
import { HookReel, type ReelItem } from "./HookReel";
import home from "../../home.module.css";
import styles from "./hook.module.css";

/**
 * LAB, not linked, not indexed (2026-12-17). Two hero hooks for the
 * 5-second test, everything below the hero as on the live home:
 *   ?v=b  "Your website gets 50 milliseconds. Mine just used them."
 *   ?v=c  "Six projects. None of them look alike." (an open loop,
 *         closed at the bottom of the page)
 * No loader: the first frame is the hero itself. The work plays in it.
 * The winner moves to `/`, and this folder is deleted.
 */
export const metadata: Metadata = {
  title: "Hook lab",
  robots: { index: false, follow: false },
};

const STATEMENT =
  "Most of building good software is judgment: what is worth building, what to cut, and how it should feel when it is done.";

// Short labels for the reel. Concepts say so (no client behind them).
const NOTES: Record<string, string> = {
  trailr: "AI video startup, platform redesign",
  bevisly: "Skill-proof product",
  mockmate: "AI interview practice",
  racha: "Client site, wellness studio",
  lumina: "Harbour bathhouse, concept",
  saep: "Thai chef's table, concept",
};

const lead = leadCaseIds.flatMap((id) => cases.filter((c) => c.id === id));

// Reel order is not the hall's: the first frame carries the 50 ms
// judgment, so it opens on the calmest, most striking screen (Lumina), then
// the client site, then range. Busy product UI comes later.
const REEL_ORDER = ["lumina", "racha", "saep", "trailr", "mockmate", "bevisly"];

const reel: ReelItem[] = REEL_ORDER.flatMap((id) => lead.filter((c) => c.id === id)).map((c) => {
  const poster = c.clip
    ? {
        src: `/world/${c.id}/clip-poster.webp`,
        srcSet: `/world/${c.id}/clip-poster-720.webp 720w, /world/${c.id}/clip-poster.webp 1280w`,
      }
    : worldImage(c.images[0]);
  return { id: c.id, title: c.title, note: NOTES[c.id] ?? c.tag, poster, clip: c.clip };
});

const projects = lead.map((c) => ({ id: c.id, title: c.title, sub: c.sub, tag: c.tag, image: c.images[0], clip: c.clip }));

type Variant = "b" | "c";

const HOOK: Record<Variant, { lines: [string, string]; nudge: string }> = {
  b: {
    lines: ["Your website gets 50 milliseconds.", "Mine just used them."],
    nudge: "Keep scrolling. Yours is next.",
  },
  c: {
    lines: ["Six projects.", "None of them look alike."],
    nudge: "Scroll to see why.",
  },
};

export default async function HookLab({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  // C won Ice's look (2026-12-17); B stays reachable until the 5-second test.
  const variant: Variant = v === "b" ? "b" : "c";
  const hook = HOOK[variant];

  return (
    <WorldShell>
      <SmoothScroll />

      <nav className={styles.lab} aria-label="Lab variants">
        <span>Lab</span>
        <Link href="/lab/hook?v=b" aria-current={variant === "b" ? "page" : undefined}>B</Link>
        <Link href="/lab/hook?v=c" aria-current={variant === "c" ? "page" : undefined}>C</Link>
        <Link href="/">Live</Link>
      </nav>

      <main id="main-content">
        <div className={home.outside}>
          <GridLines />

          <section className={styles.hero} aria-label="Introduction">
            <WorldNav workHref="#work-title" home className={home.heroNav} />

            <p className={styles.who}>
              {personalInfo.name} <em>({personalInfo.nickname})</em>
              <span className={styles.role}>
                {siteContent.roleLabel} and creative developer, Copenhagen
              </span>
            </p>

            <h1 className={styles.hook}>
              <span className={styles.hookLine}>{hook.lines[0]}</span>{" "}
              <span className={`${styles.hookLine} ${styles.hookSecond}`}>{hook.lines[1]}</span>
            </h1>

            <HookReel items={reel} className={styles.reelPlace} />

            <div className={styles.intro}>
              <p className={styles.nudge}>
                {hook.nudge} <span aria-hidden="true">↓</span>
              </p>
              <p className={home.status}>Open to full-time roles and client projects</p>
              <div className={home.ctas}>
                <Link className={home.ctaPrimary} href="/services">
                  Build my website <span aria-hidden="true">→</span>
                </Link>
                <Link className={home.ctaSecondary} href="/about">
                  Hire me <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>

          {/* C keeps its loop open until the bottom; B keeps the statement. */}
          {variant === "b" && (
            <section className={home.statement} aria-label="How I work">
              <Scramble className={home.statementText} text={STATEMENT} trigger="scroll" />
            </section>
          )}
        </div>

        <Door />

        <div data-tone="ink" className={home.inside}>
          <Hall projects={projects} />

          {variant === "c" && (
            <section className={styles.payoff} aria-labelledby="why-title">
              <h2 id="why-title" className={styles.payoffKicker}>
                Why none of them look alike
              </h2>
              <p className={styles.payoffText}>
                Lumina is slow and quiet, because people go to a sauna to slow down. Trailr is
                dense, because film marketers work in it all day. Each design starts from the
                people who will use it.
              </p>
              <p className={styles.payoffSmall}>{STATEMENT}</p>
            </section>
          )}

          <section className={home.close} aria-labelledby="close-title">
            <h2 id="close-title" className={home.closeTitle}>
              {variant === "b" ? "Now picture yours." : "What brings you here?"}
            </h2>
            <ul className={home.doors}>
              <li>
                <Link href="/services">Build mine</Link>
              </li>
              <li>
                <Link href="/about">Hire me</Link>
              </li>
            </ul>
            <AskSiteLazy className={home.askSite} />
          </section>
        </div>
      </main>

      <div data-tone="ink" className={home.inside}>
        <WorldFooter />
      </div>
    </WorldShell>
  );
}
