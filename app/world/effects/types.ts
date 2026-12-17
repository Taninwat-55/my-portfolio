import type { ComponentType } from "react";

/**
 * The contract every world's effects meet, so swapping worlds never touches a
 * page. An effect is decoration: it draws at a real DOM element, which keeps
 * its own text, video and links whether or not the effect runs.
 *
 * Shaped by the phase 1 prototype (app/world/effects/crystallize). Phase 2
 * moves pages onto it through world.config.ts.
 */
export type RevealProps = {
  title: string;
  label?: string;
  /** hero: plays on load (faster on a repeat visit this session). view: plays when scrolled into view. */
  trigger: "hero" | "view";
  className?: string;
};

export type WorldEffects = {
  /** Signal resolving into a project's clip box. */
  Reveal: ComponentType<RevealProps>;
  /** The threshold into the work: the grid lines bending flat to tunnel to portal. */
  Door: ComponentType;
};
