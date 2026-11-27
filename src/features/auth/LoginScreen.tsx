import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppButton, AppIcon, AppTextInput } from '../../components';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { clearAuthError, loginUser } from './authSlice';
import { LoginFormValues, loginSchema } from './schemas';
import { AuthStackParamList } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { theme, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    dispatch(clearAuthError());
    dispatch(loginUser(values));
  };

  const handleDemoFill = () => {
    // DummyJSON working credentials
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { padding: spacing.xxl }]}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header Branding */}
        <View style={styles.brandHeader}>
          <View
            style={[
              styles.logoCircle,
              { backgroundColor: theme.primaryLight, marginBottom: spacing.md },
            ]}
          >
            <AppIcon name="book-open" size={36} color={theme.primary} />
          </View>
          <Text style={[typography.h1, { color: theme.textPrimary, textAlign: 'center' }]}>
            ReadList
          </Text>
          <Text
            style={[
              typography.body,
              { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.xs },
            ]}
          >
            Discover, track and personalize your reading journey
          </Text>
        </View>

        {/* Global Error Banner */}
        {error ? (
          <View
            style={[
              styles.errorBanner,
              {
                backgroundColor: theme.errorBackground,
                borderColor: theme.error,
                borderRadius: spacing.radiusMd,
                marginBottom: spacing.lg,
                padding: spacing.md,
              },
            ]}
          >
            <AppIcon name="alert-circle" size={18} color={theme.error} />
            <Text
              style={[
                typography.caption,
                { color: theme.error, marginLeft: spacing.sm, flex: 1 },
              ]}
            >
              {error}
            </Text>
          </View>
        ) : null}

        {/* Form Inputs */}
        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Username"
              placeholder="e.g. emilys"
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon="user"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.username?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Password"
              placeholder="Enter password"
              isPassword
              autoCapitalize="none"
              leftIcon="lock"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
            />
          )}
        />

        {/* Quick Demo Fill Helper */}
        <TouchableOpacity
          onPress={handleDemoFill}
          style={[
            styles.demoButton,
            {
              backgroundColor: theme.surfaceElevated,
              borderRadius: spacing.radiusSm,
              padding: spacing.sm,
              marginBottom: spacing.xl,
            },
          ]}
        >
          <AppIcon name="zap" size={14} color={theme.primary} />
          <Text
            style={[
              typography.small,
              { color: theme.primary, marginLeft: spacing.xs, fontWeight: '600' },
            ]}
          >
            Use DummyJSON Demo Account (emilys)
          </Text>
        </TouchableOpacity>

        {/* Sign In Button */}
        <AppButton
          title="Sign In"
          onPress={handleSubmit(onSubmit)}
          isLoading={isLoading}
          iconName="log-in"
          size="lg"
        />

        {/* Switch to Register */}
        <View style={[styles.footerRow, { marginTop: spacing.xxl }]}>
          <Text style={[typography.body, { color: theme.textSecondary }]}>
            Don't have an account?{' '}
          </Text>
          <TouchableOpacity
            onPress={() => {
              dispatch(clearAuthError());
              navigation.navigate('Register');
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={[
                typography.bodyBold,
                { color: theme.primary, textDecorationLine: 'underline' },
              ]}
            >
              Register here
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
