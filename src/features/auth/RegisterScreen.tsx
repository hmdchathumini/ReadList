import React, { useState } from 'react';
import {
  Alert,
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
import { useAppDispatch } from '../../app/store';
import { registerUser } from './authSlice';
import { RegisterFormValues, registerSchema } from './schemas';
import { AuthStackParamList } from '../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { theme, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      setIsSubmitting(true);
      await dispatch(registerUser(values)).unwrap();
      Alert.alert(
        'Registration Successful',
        'Your account has been simulated on DummyJSON. You can now log in with your credentials.',
        [
          {
            text: 'Proceed to Login',
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Registration Failed', err || 'Something went wrong');
    } finally {
      setIsSubmitting(false);
    }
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
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={[
            styles.backButton,
            { minWidth: spacing.minTouchTarget, minHeight: spacing.minTouchTarget },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <AppIcon name="arrow-left" size={24} color={theme.textPrimary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={[typography.h1, { color: theme.textPrimary }]}>
            Create Account
          </Text>
          <Text
            style={[
              typography.body,
              { color: theme.textSecondary, marginTop: spacing.xs, marginBottom: spacing.xl },
            ]}
          >
            Join ReadList and personalize your book collection
          </Text>
        </View>

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppTextInput
                  label="First Name"
                  placeholder="e.g. Emily"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.firstName?.message}
                />
              )}
            />
          </View>
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppTextInput
                  label="Last Name"
                  placeholder="e.g. Johnson"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.lastName?.message}
                />
              )}
            />
          </View>
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Email Address"
              placeholder="emily@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="username"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Username"
              placeholder="e.g. emilys"
              autoCapitalize="none"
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
              placeholder="Minimum 6 characters"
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

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <AppTextInput
              label="Confirm Password"
              placeholder="Re-enter password"
              isPassword
              autoCapitalize="none"
              leftIcon="check-circle"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <AppButton
          title="Create Account"
          onPress={handleSubmit(onSubmit)}
          isLoading={isSubmitting}
          iconName="user-plus"
          size="lg"
          style={{ marginTop: spacing.md }}
        />

        <View style={[styles.footerRow, { marginTop: spacing.xl }]}>
          <Text style={[typography.body, { color: theme.textSecondary }]}>
            Already have an account?{' '}
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Login')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text
              style={[
                typography.bodyBold,
                { color: theme.primary, textDecorationLine: 'underline' },
              ]}
            >
              Log In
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
    paddingBottom: 40,
  },
  backButton: {
    justifyContent: 'center',
    marginBottom: 8,
  },
  header: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
