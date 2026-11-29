/**
 * Luxtronics Design System Tokens
 *
 * Approved Visual Direction: DARK LUXURY
 * - Deep black & charcoal surfaces for an established, authoritative electronics retailer
 * - Warm ivory primary text and muted stone secondary text
 * - Restrained champagne gold accents (used sparingly for active states, hairlines, and key CTAs)
 */

export const COLORS = {
  // Primary Dark Luxury Surfaces
  bgPrimary: "#09090B",
  bgCharcoal: "#121216",
  bgElevated: "#18181D",
  bgSurfaceHover: "#1F1F26",

  // Ink / Typography
  inkPrimary: "#F5F3EE",
  inkSecondary: "#B3AEA4",
  inkMuted: "#7D786E",

  // Champagne Gold Accent (restrained usage)
  accentGold: "#C8A96A",
  accentGoldHover: "#D6BA80",
  accentGoldMuted: "rgba(200, 169, 106, 0.14)",
  accentGoldBorder: "rgba(200, 169, 106, 0.35)",

  // Hairline Borders
  borderSubtle: "rgba(255, 255, 255, 0.08)",
  borderStrong: "rgba(255, 255, 255, 0.16)",

  // Semantic Status
  statusSuccess: "#3B8B63",
  statusWarning: "#C68B2C",
  statusError: "#B84242",
} as const;

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export const LAYOUT = {
  containerMaxWidth: "none",
  containerPadding: {
    mobile: "18px",
    tablet: "24px",
    desktop1280: "36px",
    desktop1600: "48px",
    desktop1920: "56px",
  },
  headerHeightDesktop: "76px",
  headerHeightMobile: "64px",
  sectionSpacingY: {
    mobile: "3.5rem",
    desktop: "5.5rem",
  },
} as const;

export const ICON_DEFAULTS = {
  strokeWidth: 1.5,
  sizeSm: 16,
  sizeMd: 20,
  sizeLg: 24,
} as const;
