/**
 * Shared types and the seven label dimensions. Safe to import from the
 * browser: no Node, no Cloudflare, no Effect runtime.
 */

export const DIMENSIONS = ["format", "hook", "angle", "offer", "proof", "objection", "cta"] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export type Label = { value: string; confidence: number };
export type Labels = Partial<Record<Dimension, Label>>;

/** A label's value as words: "talking_head" → "Talking head". */
export const title = (s: unknown) =>
  String(s || "unknown")
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
