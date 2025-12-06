import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextStyle,
    TouchableOpacity,
    ViewStyle,
} from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

const Button = React.memo<ButtonProps>(function Button({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
  accessibilityHint,
  testID,
}) {
  const buttonStyle = useMemo(() => {
    const baseStyle: ViewStyle[] = [styles.button, styles[size]];

    if (variant === "primary") {
      baseStyle.push(styles.primary);
    } else if (variant === "secondary") {
      baseStyle.push(styles.secondary);
    } else if (variant === "outline") {
      baseStyle.push(styles.outline);
    }

    if (disabled || loading) {
      baseStyle.push(styles.disabled);
    }

    if (style) {
      baseStyle.push(style);
    }

    return baseStyle;
  }, [variant, size, disabled, loading, style]);

  const textStyleMemo = useMemo(() => {
    const baseStyle: TextStyle[] = [styles.text];

    if (variant === "primary") {
      baseStyle.push(styles.primaryText);
    } else if (variant === "secondary") {
      baseStyle.push(styles.secondaryText);
    } else if (variant === "outline") {
      baseStyle.push(styles.outlineText);
    }

    if (size === "small") {
      baseStyle.push(styles.smallText);
    } else if (size === "large") {
      baseStyle.push(styles.largeText);
    }

    if (textStyle) {
      baseStyle.push(textStyle);
    }

    return baseStyle;
  }, [variant, size, textStyle]);

  const iconSize = useMemo(() => {
    if (size === "small") return 16;
    if (size === "large") return 24;
    return 20;
  }, [size]);

  const iconColor = useMemo(() => {
    return variant === "outline" ? "#8455EC" : "#FFF";
  }, [variant]);

  const indicatorColor = useMemo(() => {
    return variant === "outline" ? "#8455EC" : "#FFF";
  }, [variant]);

  const defaultAccessibilityLabel = useMemo(() => {
    return accessibilityLabel || title;
  }, [accessibilityLabel, title]);

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={defaultAccessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: disabled || loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={indicatorColor} size="small" />
      ) : (
        <>
          {icon && (
            <Ionicons
              name={icon}
              size={iconSize}
              color={iconColor}
              style={styles.icon}
              accessibilityRole="none"
            />
          )}
          <Text style={textStyleMemo}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  small: {
    height: 40,
    paddingHorizontal: 16,
    gap: 8,
  },
  medium: {
    height: 48,
    paddingHorizontal: 20,
    gap: 10,
  },
  large: {
    height: 56,
    paddingHorizontal: 24,
    gap: 12,
  },
  primary: {
    backgroundColor: "#8455EC",
    shadowColor: "#8455EC",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  secondary: {
    backgroundColor: "#FF6B9D",
    shadowColor: "#FF6B9D",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#8455EC",
    shadowOpacity: 0.05,
    elevation: 1,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
  smallText: {
    fontSize: 14,
  },
  largeText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  primaryText: {
    color: "#FFF",
  },
  secondaryText: {
    color: "#FFF",
  },
  outlineText: {
    color: "#8455EC",
  },
  icon: {
    marginRight: 4,
  },
});

export default Button;
