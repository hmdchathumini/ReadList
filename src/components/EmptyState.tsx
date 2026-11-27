import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { AppButton } from './AppButton';
import { AppIcon } from './AppIcon';

interface EmptyStateProps {
  iconName?: string;
  title: string;
  description: string;
  actionTitle?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  iconName = 'inbox',
  title,
  description,
  actionTitle,
  onAction,
}) => {
  const { theme, spacing, typography } = useTheme();

  return (
    <View style={[styles.center, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.surfaceElevated,
            marginBottom: spacing.md,
          },
        ]}
      >
        <AppIcon name={iconName} size={36} color={theme.textMuted} />
      </View>
      <Text
        style={[
          typography.h3,
          { color: theme.textPrimary, textAlign: 'center', marginBottom: spacing.xs },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          typography.body,
          {
            color: theme.textSecondary,
            textAlign: 'center',
            marginBottom: onAction ? spacing.lg : 0,
            paddingHorizontal: spacing.xl,
          },
        ]}
      >
        {description}
      </Text>
      {actionTitle && onAction && (
        <AppButton
          title={actionTitle}
          onPress={onAction}
          variant="secondary"
          size="sm"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
