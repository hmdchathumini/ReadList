import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { useTheme } from '../theme';
import { AppIcon } from './AppIcon';

export interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: string;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

export const AppTextInput: React.FC<AppTextInputProps> = ({
  label,
  error,
  leftIcon,
  containerStyle,
  isPassword = false,
  ...props
}) => {
  const { theme, spacing, typography } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [hidePassword, setHidePassword] = useState(isPassword);

  const borderColor = error
    ? theme.error
    : isFocused
    ? theme.primary
    : theme.border;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[typography.caption, { color: theme.textSecondary, marginBottom: spacing.xs }]}>
          {label}
        </Text>
      )}
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.surface,
            borderColor,
            borderRadius: spacing.radiusMd,
            minHeight: spacing.minTouchTarget,
          },
        ]}
      >
        {leftIcon && (
          <View style={{ paddingLeft: spacing.md }}>
            <AppIcon
              name={leftIcon}
              size={18}
              color={error ? theme.error : isFocused ? theme.primary : theme.textMuted}
            />
          </View>
        )}
        <TextInput
          {...props}
          secureTextEntry={hidePassword}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            typography.body,
            {
              color: theme.textPrimary,
              paddingHorizontal: spacing.md,
            },
            props.style,
          ]}
        />
        {isPassword && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={() => setHidePassword(!hidePassword)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel={hidePassword ? 'Show password' : 'Hide password'}
          >
            <AppIcon
              name={hidePassword ? 'eye-off' : 'eye'}
              size={18}
              color={theme.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <AppIcon name="alert-circle" size={14} color={theme.error} />
          <Text style={[typography.small, { color: theme.error, marginLeft: spacing.xs }]}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingVertical: 12,
  },
  rightIcon: {
    paddingHorizontal: 14,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
});
