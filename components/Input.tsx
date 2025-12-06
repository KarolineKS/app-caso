import { Ionicons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

interface InputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: React.ReactNode;
  error?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

const Input = React.memo<InputProps>(function Input({
  label,
  icon,
  rightIcon,
  error,
  containerStyle,
  inputStyle,
  labelStyle,
  accessibilityLabel,
  accessibilityHint,
  testID,
  ...props
}) {
  const inputContainerStyle = useMemo(() => {
    const baseStyle: ViewStyle[] = [styles.inputContainer];
    if (error) {
      baseStyle.push(styles.errorContainer);
    }
    return baseStyle;
  }, [error]);

  const iconColor = useMemo(() => {
    return error ? "#FF6B6B" : "#8455EC";
  }, [error]);

  const defaultAccessibilityLabel = useMemo(() => {
    return accessibilityLabel || label || props.placeholder || "Input";
  }, [accessibilityLabel, label, props.placeholder]);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text
          style={[styles.label, labelStyle]}
          accessibilityRole="text"
        >
          {label}
        </Text>
      )}

      <View style={inputContainerStyle}>
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={iconColor}
            style={styles.icon}
            accessibilityRole="none"
          />
        )}

        <TextInput
          style={[styles.input, inputStyle]}
          placeholderTextColor="#999"
          accessibilityLabel={defaultAccessibilityLabel}
          accessibilityHint={accessibilityHint}
          accessibilityState={{ disabled: !!error }}
          testID={testID}
          {...props}
        />

        {rightIcon && (
          <View style={styles.rightIconContainer} accessibilityRole="none">
            {rightIcon}
          </View>
        )}
      </View>

      {error && (
        <Text
          style={styles.errorText}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          {error}
        </Text>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FAFAFA",
    borderRadius: 14,
    paddingHorizontal: 18,
    height: 56,
    borderWidth: 1.5,
    borderColor: "#E8E8E8",
  },
  errorContainer: {
    borderColor: "#FF6B6B",
    borderWidth: 2,
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#1A1A1A",
  },
  errorText: {
    fontSize: 14,
    color: "#FF6B6B",
    marginTop: 4,
    marginLeft: 4,
  },
  rightIconContainer: {
    marginLeft: 8,
  },
});

export default Input;
