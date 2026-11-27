import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { AppButton } from './AppButton';
import { AppIcon } from './AppIcon';

interface ErrorViewProps {
  message?: string;
  onRetry?: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  message = 'Something went wrong while fetching data.',
  onRetry,
}) => {
  const { theme, spacing, typography } = useTheme();

  return (
    <View style={[styles.center, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.errorBackground,
            marginBottom: spacing.md,
          },
        ]}
      >
        <AppIcon name="alert-triangle" size={32} color={theme.error} />
      </View>
      <Text
        style={[
          typography.h3,
          { color: theme.textPrimary, textAlign: 'center', marginBottom: spacing.xs },
        ]}
      >
        Unable to Load Content
      </Text>
      <Text
        style={[
          typography.body,
          {
            color: theme.textSecondary,
            textAlign: 'center',
            marginBottom: spacing.xl,
            paddingHorizontal: spacing.lg,
          },
        ]}
      >
        {message}
      </Text>
      {onRetry && (
        <AppButton
          title="Try Again"
          onPress={onRetry}
          iconName="refresh-cw"
          variant="primary"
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
    padding: 24,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
