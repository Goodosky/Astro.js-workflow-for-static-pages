/**
 * Tailwind breakpoints used by components that switch between mobile/desktop.
 * Keep in sync with --breakpoint-* in src/assets/styles/global.css.
 */
export const breakpoints = {
  md: "48rem",
  lg: "64rem",
  xl: "80rem",
  "2xl": "92.1875rem",
} as const;

export type Breakpoint = keyof typeof breakpoints;
