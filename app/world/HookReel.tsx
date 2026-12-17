"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWorldMode } from "./useWorldMode";
import styles from "./reel.module.css";

export type ReelItem = {
  id: string;
  title: string;
  /** A few words: what it is, and "concept" when there is no client. */
  note: string;
  poster: { src: string; srcSet: string };
  clip?: string;
};

/** How long each project holds the frame before the next cuts in. */
const CLIP_MS = 5000;
const STILL_MS = 3500;

/**
 * The homepage hero's reel (2026-12-17): the work plays in the first screen
 * instead of only behind the door, because a visitor decides in seconds.
 * One <video>, one project at a time, so only the clip on screen is ever
 * downloaded.
 *
 * The poster <img> paints with the HTML (it is the LCP); the video starts
 * only after the page's load event, then fades in over the poster once it is
 * actually playing. The progress bar's CSS animation is the clock: when it
 * ends, the next project cuts in, so pausing the bar pauses everything.
 *
 * Quiet world (reduced motion, data saver, weak device) and no JS: posters
 * only, nothing moves on its own; the numbered steps switch by hand.
 */
export function HookReel({ items, className }: { items: ReelItem[]; className?: string }) {
  const mode = useWorldMode();
  const figure = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  // Which project's clip is actually playing (it fades in over the poster).
  const [liveIndex, setLiveIndex] = useState(-1);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  const item = items[i];
  const moving = mode === "full" && loaded;
  const hasClip = Boolean(item.clip) && !failed[i];
  const live = liveIndex === i;
  const running = moving && visible && !paused && (live || !hasClip);

  // Wait for the page's own load, so the clip never competes with the
  // poster, fonts and CSS for the first paint.
  useEffect(() => {
    if (mode !== "full") return;
    const go = () => setTimeout(() => setLoaded(true), 200);
    if (document.readyState === "complete") {
      const t = go();
      return () => clearTimeout(t);
    }
    window.addEventListener("load", go, { once: true });
    return () => window.removeEventListener("load", go);
  }, [mode]);

  // Off screen or in a hidden tab: stop.
  useEffect(() => {
    if (!figure.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(figure.current);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // New project: load its clip (if any) from the start.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!moving || !hasClip) {
      v.removeAttribute("src");
      v.load();
      return;
    }
    v.src = item.clip!;
    v.currentTime = 0;
    v.play().catch(() => {});
  }, [i, moving, hasClip, item.clip]);

  // Pause and resume with the clock.
  useEffect(() => {
    const v = video.current;
    if (!v || !moving || !hasClip) return;
    if (visible && !paused) v.play().catch(() => {});
    else v.pause();
  }, [visible, paused, moving, hasClip]);

  const next = () => setI((n) => (n + 1) % items.length);
  const nextIndex = (i + 1) % items.length;

  return (
    <figure ref={figure} className={`${styles.reel} ${className ?? ""}`} aria-label="Selected work">
      <div className={styles.screen}>
        {/* Current and next poster only: the next is warm before its cut. */}
        {items.map((it, n) =>
          n === i || (moving && n === nextIndex) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={it.id}
              className={styles.poster}
              data-on={n === i}
              data-first={n === 0}
              src={it.poster.src}
              srcSet={it.poster.srcSet}
              sizes="(min-width: 900px) 55vw, 100vw"
              alt=""
              fetchPriority={n === 0 ? "high" : "low"}
              decoding="async"
            />
          ) : null,
        )}
        <video
          ref={video}
          className={styles.video}
          data-on={live}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => setLiveIndex(i)}
          onError={() => item.clip && setFailed((f) => ({ ...f, [i]: true }))}
        />
      </div>

      <figcaption className={styles.caption}>
        <span className={styles.count}>
          {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <Link href={`/cases/${item.id}`} className={styles.captionLink}>
          {item.title} <span aria-hidden="true">→</span>
        </Link>
        <span className={styles.note}>{item.note}</span>
      </figcaption>

      <div className={styles.controls}>
        <ol className={styles.steps} aria-label="Projects">
          {items.map((it, n) => (
            <li key={it.id}>
              <button
                type="button"
                className={styles.step}
                aria-label={it.title}
                aria-current={n === i ? "true" : undefined}
                onClick={() => setI(n)}
              >
                {n === i && moving ? (
                  <span
                    key={`${i}-${hasClip}`}
                    className={styles.fill}
                    data-running={running}
                    style={{ animationDuration: `${hasClip ? CLIP_MS : STILL_MS}ms` }}
                    onAnimationEnd={next}
                  />
                ) : (
                  <span className={styles.fill} data-static={n < i || (n === i && !moving)} />
                )}
              </button>
            </li>
          ))}
        </ol>
        {moving && (
          <button type="button" className={styles.pause} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </figure>
  );
}
