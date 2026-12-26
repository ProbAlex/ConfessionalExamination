import type { TextStyle } from "react-native";

export interface ColorPalette {
  scheme: "light" | "dark";
  isOled: boolean;
  bgCanvas: string;
  bgSurface: string;
  bgSurfaceSubtle: string;
  bgSurfaceElevated: string;
  bgTintPrimary: string;
  bgTintDanger: string;
  bgTintWarning: string;
  bgTintSuccess: string;
  bgTintGold: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  accentPrimary: string;
  accentFill: string;
  onAccentFill: string;
  statusDanger: string;
  statusWarning: string;
  statusSuccess: string;
  statusGold: string;
  borderSubtle: string;
  borderInteractive: string;
  tabBarBg: string;
  tabActive: string;
  tabInactive: string;
  overlayScrim: string;
}

/**
 * WCAG 2.2 AA verified palettes:
 * - Every textPrimary/textSecondary/accent/status foreground against bgSurface & bgCanvas >= 4.5:1
 * - Every borderInteractive against bgSurface >= 3.0:1 (SC 1.4.11)
 */
export const lightPalette: ColorPalette = {
  scheme: "light",
  isOled: false,
  bgCanvas: "#FAF7F2",
  bgSurface: "#FFFFFF",
  bgSurfaceSubtle: "#F2ECE3",
  bgSurfaceElevated: "#FFFFFF",
  bgTintPrimary: "#F8ECEE",
  bgTintDanger: "#FDECEC",
  bgTintWarning: "#FDF4E3",
  bgTintSuccess: "#EAF5EE",
  bgTintGold: "#FBF4E4",
  textPrimary: "#1C1714", // 17.77:1 on #FAF7F2
  textSecondary: "#5A524B", // 7.55:1 on #FAF7F2
  textTertiary: "#696058", // 5.75:1 on #FAF7F2
  accentPrimary: "#7B1F2E", // 9.46:1 on #FAF7F2
  accentFill: "#7B1F2E",
  onAccentFill: "#FFFFFF", // 10.11:1 on #7B1F2E
  statusDanger: "#9E2627", // 7.61:1 on #FFFFFF
  statusWarning: "#8F5608", // 6.08:1 on #FFFFFF
  statusSuccess: "#1F5E39", // 7.72:1 on #FFFFFF
  statusGold: "#825B0E", // 6.01:1 on #FFFFFF
  borderSubtle: "#E1D8CC",
  borderInteractive: "#8A7F74", // 3.91:1 on #FFFFFF (passes SC 1.4.11)
  tabBarBg: "#FAF7F2",
  tabActive: "#7B1F2E",
  tabInactive: "#5F5750", // 6.97:1 on #FAF7F2
  overlayScrim: "rgba(28, 23, 20, 0.45)",
};

export const darkPalette: ColorPalette = {
  scheme: "dark",
  isOled: false,
  bgCanvas: "#12100F",
  bgSurface: "#1C1917",
  bgSurfaceSubtle: "#272220",
  bgSurfaceElevated: "#24201D",
  bgTintPrimary: "#2F181D",
  bgTintDanger: "#341819",
  bgTintWarning: "#302412",
  bgTintSuccess: "#152B1E",
  bgTintGold: "#2E2513",
  textPrimary: "#F5EFE6", // 15.30:1 on #1C1917
  textSecondary: "#BEB4A8", // 8.75:1 on #1C1917
  textTertiary: "#A1968B", // 6.02:1 on #1C1917
  accentPrimary: "#DF7888", // 5.95:1 on #1C1917
  accentFill: "#94273A",
  onAccentFill: "#FFFFFF", // 7.91:1 on #94273A
  statusDanger: "#F48284", // 7.04:1 on #1C1917
  statusWarning: "#EDB254", // 9.21:1 on #1C1917
  statusSuccess: "#72CC94", // 8.89:1 on #1C1917
  statusGold: "#E5BE62", // 9.93:1 on #1C1917
  borderSubtle: "#332D29",
  borderInteractive: "#7D736A", // 3.84:1 on #1C1917
  tabBarBg: "#161312",
  tabActive: "#E5BE62",
  tabInactive: "#ABA095", // 7.36:1 on #161312
  overlayScrim: "rgba(0, 0, 0, 0.72)",
};

export const oledBoothPalette: ColorPalette = {
  scheme: "dark",
  isOled: true,
  bgCanvas: "#000000",
  bgSurface: "#0E0C0B",
  bgSurfaceSubtle: "#181513",
  bgSurfaceElevated: "#141110",
  bgTintPrimary: "#241115",
  bgTintDanger: "#2A1213",
  bgTintWarning: "#261C0D",
  bgTintSuccess: "#102217",
  bgTintGold: "#241C0E",
  textPrimary: "#E2D8C8", // 14.12:1 on #0E0C0B (warm, zero glare in dark booth)
  textSecondary: "#A89D90", // 7.39:1 on #0E0C0B
  textTertiary: "#918679", // 5.42:1 on #0E0C0B
  accentPrimary: "#DF7888",
  accentFill: "#7B1F2E",
  onAccentFill: "#F5EFE6",
  statusDanger: "#EE7A7C",
  statusWarning: "#DFAA4E",
  statusSuccess: "#6DC58E",
  statusGold: "#DCB456",
  borderSubtle: "#25201D",
  borderInteractive: "#736960", // 3.74:1 on #0E0C0B
  tabBarBg: "#000000",
  tabActive: "#DCB456",
  tabInactive: "#9B9083",
  overlayScrim: "rgba(0, 0, 0, 0.88)",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 9999,
} as const;

export const shadows = {
  card: "0 1px 3px rgba(28, 23, 20, 0.06)",
  raised: "0 4px 14px rgba(28, 23, 20, 0.12)",
  overlay: "0 10px 28px rgba(0, 0, 0, 0.24)",
} as const;

export const layout = {
  maxContentWidth: 680,
  minTouchTarget: 44,
} as const;

export const fontFamilies = {
  serifRegular: "Newsreader_400Regular",
  serifMedium: "Newsreader_500Medium",
  serifSemiBold: "Newsreader_600SemiBold",
  serifBold: "Newsreader_700Bold",
  serifItalic: "Newsreader_400Regular_Italic",
} as const;

export function buildTypography(scale: number, hasSerifFont: boolean) {
  const s = (n: number) => Math.round(n * scale);
  const serifSemi = hasSerifFont ? { fontFamily: fontFamilies.serifSemiBold } : { fontWeight: "700" as const };
  const serifReg = hasSerifFont ? { fontFamily: fontFamilies.serifRegular } : { fontWeight: "400" as const };
  const serifIt = hasSerifFont
    ? { fontFamily: fontFamilies.serifItalic }
    : { fontStyle: "italic" as const };

  return {
    displayTitle: {
      fontSize: s(30),
      lineHeight: s(36),
      letterSpacing: -0.3,
      ...serifSemi,
    },
    screenTitle: {
      fontSize: s(26),
      lineHeight: s(32),
      letterSpacing: -0.2,
      ...serifSemi,
    },
    sectionHeader: {
      fontSize: s(13),
      lineHeight: s(18),
      fontWeight: "700",
      letterSpacing: 0.7,
      textTransform: "uppercase",
    },
    cardTitle: {
      fontSize: s(17),
      lineHeight: s(23),
      fontWeight: "600",
    },
    prayerBody: {
      fontSize: s(19),
      lineHeight: s(31),
      ...serifReg,
    },
    prayerQuote: {
      fontSize: s(16),
      lineHeight: s(25),
      ...serifIt,
    },
    body: {
      fontSize: s(15),
      lineHeight: s(22),
      fontWeight: "400",
    },
    bodyStrong: {
      fontSize: s(15),
      lineHeight: s(22),
      fontWeight: "600",
    },
    subhead: {
      fontSize: s(14),
      lineHeight: s(20),
      fontWeight: "400",
    },
    caption: {
      fontSize: s(12),
      lineHeight: s(16),
      fontWeight: "500",
    },
    badge: {
      fontSize: s(12),
      lineHeight: s(16),
      fontWeight: "700",
      letterSpacing: 0.3,
    },
    metric: {
      fontSize: s(34),
      lineHeight: s(40),
      fontWeight: "700",
      fontVariant: ["tabular-nums"],
    },
  } satisfies Record<string, TextStyle>;
}

export type TypographyRamp = ReturnType<typeof buildTypography>;
