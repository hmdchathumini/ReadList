import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppButton, AppIcon } from '../../components';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { logoutUser } from '../auth/authSlice';

export const ProfileScreen: React.FC = () => {
  const { theme, spacing, typography, isDark, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.items);

  const favList = Object.values(favourites);
  const totalNotes = favList.filter((item) => !!item.note).length;
  const totalPhotos = favList.filter((item) => !!item.photoUri).length;

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of ReadList?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => dispatch(logoutUser()),
      },
    ]);
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { padding: spacing.lg }]}
      >
      {/* Header Profile Card */}
      <View
        style={[
          styles.profileCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderRadius: spacing.radiusLg,
            padding: spacing.xl,
          },
        ]}
      >
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: theme.primaryLight, borderColor: theme.primary },
          ]}
        >
          {user?.image ? (
            <Image source={{ uri: user.image }} style={styles.avatarImage} />
          ) : (
            <AppIcon name="user" size={40} color={theme.primary} />
          )}
        </View>

        <Text style={[typography.h2, { color: theme.textPrimary, marginTop: spacing.md }]}>
          {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Emily Johnson'}
        </Text>
        <Text style={[typography.body, { color: theme.textSecondary }]}>
          @{user?.username || 'emilys'}
        </Text>
        <Text style={[typography.caption, { color: theme.textMuted, marginTop: 2 }]}>
          {user?.email || 'emily.johnson@x.dummyjson.com'}
        </Text>
      </View>

      {/* Stats Summary */}
      <View
        style={[
          styles.statsRow,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderRadius: spacing.radiusMd,
            padding: spacing.md,
            marginTop: spacing.md,
          },
        ]}
      >
        <View style={styles.statItem}>
          <Text style={[typography.h2, { color: theme.primary }]}>{favList.length}</Text>
          <Text style={[typography.small, { color: theme.textSecondary }]}>Favourites</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <Text style={[typography.h2, { color: theme.secondary }]}>{totalNotes}</Text>
          <Text style={[typography.small, { color: theme.textSecondary }]}>Notes</Text>
        </View>
        <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
        <View style={styles.statItem}>
          <Text style={[typography.h2, { color: theme.warning }]}>{totalPhotos}</Text>
          <Text style={[typography.small, { color: theme.textSecondary }]}>Photos</Text>
        </View>
      </View>

      {/* Preferences Section: Bonus Feature - Dark Mode Toggle */}
      <View
        style={[
          styles.settingsSection,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderRadius: spacing.radiusMd,
            padding: spacing.lg,
            marginTop: spacing.lg,
          },
        ]}
      >
        <Text
          style={[
            typography.caption,
            { color: theme.textSecondary, fontWeight: '700', marginBottom: spacing.md },
          ]}
        >
          APP PREFERENCES (BONUS)
        </Text>

        <View style={styles.preferenceRow}>
          <View style={styles.preferenceLabelGroup}>
            <View
              style={[
                styles.iconMiniCircle,
                { backgroundColor: theme.surfaceElevated, marginRight: spacing.sm },
              ]}
            >
              <AppIcon name={isDark ? 'moon' : 'sun'} size={18} color={theme.primary} />
            </View>
            <View>
              <Text style={[typography.bodyBold, { color: theme.textPrimary }]}>
                Dark Mode
              </Text>
              <Text style={[typography.caption, { color: theme.textMuted }]}>
                Persisted across app restarts
              </Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor={isDark ? '#FFFFFF' : '#FFFFFF'}
          />
        </View>
      </View>

      {/* About App Info */}
      <View
        style={[
          styles.settingsSection,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderRadius: spacing.radiusMd,
            padding: spacing.lg,
            marginTop: spacing.md,
          },
        ]}
      >
        <Text
          style={[
            typography.caption,
            { color: theme.textSecondary, fontWeight: '700', marginBottom: spacing.md },
          ]}
        >
          ASSIGNMENT SPECIFICATIONS
        </Text>

        <View style={styles.infoRow}>
          <Text style={[typography.caption, { color: theme.textSecondary }]}>App Topic</Text>
          <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
            Discovery App (React Native)
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[typography.caption, { color: theme.textSecondary }]}>Domain</Text>
          <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
            Books & Reading (Open Library)
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[typography.caption, { color: theme.textSecondary }]}>Twist Feature</Text>
          <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
            Personal Notes & Photos
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[typography.caption, { color: theme.textSecondary }]}>Auth API</Text>
          <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '700' }]}>
            DummyJSON + Keystore/Keychain
          </Text>
        </View>
      </View>

      {/* Logout Action Button */}
      <AppButton
        title="Sign Out"
        iconName="log-out"
        variant="danger"
        size="md"
        onPress={handleLogout}
        style={{ marginTop: spacing.xl }}
      />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  profileCard: {
    alignItems: 'center',
    borderWidth: 1,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderWidth: 1,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 36,
  },
  settingsSection: {
    borderWidth: 1,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preferenceLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconMiniCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
});
