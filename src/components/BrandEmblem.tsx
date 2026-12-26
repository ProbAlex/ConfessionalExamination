import { Image, type ImageStyle, type StyleProp } from "react-native";

import { useTheme } from "@/theme";

const LIGHT_EMBLEM = require("../../assets/splash-icon-light.png");
const DARK_EMBLEM = require("../../assets/splash-icon-dark.png");

export interface BrandEmblemProps {
  size?: number;
  style?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
}

export function BrandEmblem({
  size = 72,
  style,
  accessibilityLabel = "Confessitron emblem",
}: BrandEmblemProps) {
  const { colors } = useTheme();
  const source = colors.scheme === "light" ? LIGHT_EMBLEM : DARK_EMBLEM;

  return (
    <Image
      source={source}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={[{ width: size, height: size }, style]}
    />
  );
}
