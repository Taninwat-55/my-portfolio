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
/** A clip that hasn't started playing by then is shown as a still instead. */
const STALL_MS = 4000;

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
 * A clip the browser refuses to play (iOS Low Power Mode blocks even muted
 * autoplay) or that stalls falls back to its poster as a still, so the reel
 * never freezes.
 *
 * Quiet world (reduced motion, data saver, weak device): posters only,
 * nothing moves on its own; the numbered steps switch by hand. Without JS,
 * only the first poster shows.
 */
export function HookReel({ items, className }: { items: ReelItem[]; className?: string }) {
  const mode = useWorldMode();
  const figure = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [i, setI] = useState(0);
  // Bumped on every cut, even to the same project (a one-item reel loops),
  // so the clip reloads from its start and the bar restarts.
  const [cut, setCut] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [paused, setPaused] = useState(false);
  // The cut whose clip is actually playing (it fades in over the poster).
  const [liveCut, setLiveCut] = useState(-1);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  const item = items[i];
  const moving = mode === "full" && loaded;
  const hasClip = Boolean(item.clip) && !failed[i];
  const live = hasClip && liveCut === cut;
  const visible = inView && tabVisible;
  const playable = moving && hasClip;
  const running = moving && visible && !paused && (live || !hasClip);

  const go = (n: number) => {
    setI(n);
    setCut((c) => c + 1);
  };
  const next = () => go((i + 1) % items.length);
  const nextIndex = (i + 1) % items.length;

  // Wait for the page's own load, so the clip never competes with the
  // poster, fonts and CSS for the first paint.
  useEffect(() => {
    if (mode !== "full") return;
    const start = () => setTimeout(() => setLoaded(true), 200);
    if (document.readyState === "complete") {
      const t = start();
      return () => clearTimeout(t);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [mode]);

  // Off screen or in a hidden tab: stop. Two flags, so coming back to the
  // tab never restarts a reel that is scrolled away.
  useEffect(() => {
    if (!figure.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(figure.current);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // A new cut: load its clip (if any) from the start. Playing is the next
  // effect's job, so a cut made while paused or off screen stays still.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!playable) {
      v.removeAttribute("src");
      v.load();
      return;
    }
    v.src = item.clip!;
    v.currentTime = 0;
  }, [cut, playable, item.clip]);

  // Play and pause with the clock. A refused play() is a failed clip.
  useEffect(() => {
    const v = video.current;
    if (!v || !playable) return;
    if (!visible || paused) {
      v.pause();
      return;
    }
    const n = i;
    v.play().catch(() => setFailed((f) => ({ ...f, [n]: true })));
  }, [cut, playable, visible, paused, i]);

  // A clip that never starts (slow network, stalled load) becomes a still.
  useEffect(() => {
    if (!playable || live || !visible || paused) return;
    const n = i;
    const t = setTimeout(() => setFailed((f) => ({ ...f, [n]: true })), STALL_MS);
    return () => clearTimeout(t);
  }, [cut, playable, live, visible, paused, i]);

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
          onPlaying={() => setLiveCut(cut)}
          onError={() => item.clip && setFailed((f) => ({ ...f, [i]: true }))}
        />
      </div>

      {/* Caption, then Pause, then the steps: the control that stops the
          movement comes before the eight steps in the tab order. */}
      <div className={styles.head}>
        <figcaption className={styles.caption}>
          <span className={styles.count}>
            {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </span>
          <Link href={`/cases/${item.id}`} className={styles.captionLink}>
            {item.title} <span aria-hidden="true">→</span>
          </Link>
          <span className={styles.note}>{item.note}</span>
        </figcaption>
        {moving && (
          <button type="button" className={styles.pause} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>

      <ol className={styles.steps} aria-label="Projects">
        {items.map((it, n) => (
          <li key={it.id}>
            <button
              type="button"
              className={styles.step}
              aria-label={`Show ${it.title}`}
              aria-current={n === i ? "true" : undefined}
              onClick={() => go(n)}
            >
              {n === i && moving ? (
                <span
                  key={`${cut}-${hasClip}`}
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
    </figure>
  );
}
