import React, { createContext, useContext, useMemo } from "react";
import { useColorScheme } from "react-native";

import type { ReadingScale, ThemeMode } from "@/types";
import {
  buildTypography,
  darkPalette,
  lightPalette,
  oledBoothPalette,
  type ColorPalette,
  type TypographyRamp,
} from "./tokens";

interface ThemeContextValue {
  colors: ColorPalette;
  type: TypographyRamp;
  readingScaleMultiplier: number;
  hasSerifFont: boolean;
}

const SCALE_MAP: Record<ReadingScale, number> = {
  standard: 1,
  large: 1.12,
  extra_large: 1.26,
};

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightPalette,
  type: buildTypography(1, false),
  readingScaleMultiplier: 1,
  hasSerifFont: false,
});

interface ThemeProviderProps {
  themeMode: ThemeMode;
  readingScale: ReadingScale;
  hasSerifFont: boolean;
  forceOled?: boolean;
  children: React.ReactNode;
}

export function ThemeProvider({
  themeMode,
  readingScale,
  hasSerifFont,
  forceOled = false,
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();

  const value = useMemo<ThemeContextValue>(() => {
    let colors: ColorPalette;
    if (forceOled || themeMode === "oled") {
      colors = oledBoothPalette;
    } else if (themeMode === "dark") {
      colors = darkPalette;
    } else if (themeMode === "light") {
      colors = lightPalette;
    } else {
      colors = systemScheme === "dark" ? darkPalette : lightPalette;
    }
    const mult = SCALE_MAP[readingScale] ?? 1;
    return {
      colors,
      type: buildTypography(mult, hasSerifFont),
      readingScaleMultiplier: mult,
      hasSerifFont,
    };
  }, [themeMode, readingScale, hasSerifFont, forceOled, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
