import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useTheme } from '../../theme';
import { AppButton, AppIcon, AppTextInput } from '../../components';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { logoutUser, updateUserProfile } from '../auth/authSlice';
import { profileSchema, ProfileFormValues } from './schemas';
import { requestCameraPermission, requestGalleryPermission } from '../notes/permissionUtils';
import { RootStackParamList } from '../../types/navigation';

export const ProfileScreen: React.FC = () => {
  const { theme, spacing, typography, isDark, toggleTheme } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.items);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [collectionModal, setCollectionModal] = useState<'notes' | 'photos' | null>(null);

  const favList = Object.values(favourites);
  const noteItems = favList.filter((item) => !!item.note);
  const photoItems = favList.filter((item) => !!item.photoUri);
  const totalNotes = noteItems.length;
  const totalPhotos = photoItems.length;

  const handleOpenBookDetails = (bookId: string) => {
    setCollectionModal(null);
    navigation.navigate('BookDetails', { bookId });
  };

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      username: user?.username || '',
      email: user?.email || '',
    },
  });

  useEffect(() => {
    if (user && !isEditing) {
      reset({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        username: user.username || '',
        email: user.email || '',
      });
    }
  }, [user, isEditing, reset]);

  const handleStartEdit = () => {
    reset({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      username: user?.username || '',
      email: user?.email || '',
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    reset({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      username: user?.username || '',
      email: user?.email || '',
    });
    setIsEditing(false);
  };

  const onSaveProfile = async (values: ProfileFormValues) => {
    setIsSaving(true);
    try {
      await dispatch(updateUserProfile(values)).unwrap();
      setIsEditing(false);
      Alert.alert('Profile Updated', 'Your profile details have been saved.');
    } catch (err: any) {
      Alert.alert('Update Failed', err || 'Could not save your profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    const result = await launchCamera({
      mediaType: 'photo',
      quality: 0.7,
      saveToPhotos: false,
    });

    const uri = result.assets?.[0]?.uri;
    if (uri) {
      await dispatch(updateUserProfile({ image: uri }));
    }
  };

  const handlePickFromGallery = async () => {
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.7,
      selectionLimit: 1,
    });

    const uri = result.assets?.[0]?.uri;
    if (uri) {
      await dispatch(updateUserProfile({ image: uri }));
    }
  };

  const handleChangeAvatar = () => {
    const options: Array<{ text: string; onPress?: () => void; style?: 'cancel' | 'destructive' }> = [
      { text: 'Take Photo', onPress: handleTakePhoto },
      { text: 'Choose from Gallery', onPress: handlePickFromGallery },
    ];

    if (user?.image) {
      options.push({
        text: 'Remove Photo',
        style: 'destructive',
        onPress: () => {
          dispatch(updateUserProfile({ image: undefined }));
        },
      });
    }

    options.push({ text: 'Cancel', style: 'cancel' });

    Alert.alert('Profile Photo', 'Update your profile picture', options);
  };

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

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user?.username || 'Reader';

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={[styles.content, { padding: spacing.lg }]}
          keyboardShouldPersistTaps="handled"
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
            <TouchableOpacity
              onPress={handleChangeAvatar}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
              style={styles.avatarWrapper}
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
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: theme.primary, borderColor: theme.surface },
                ]}
              >
                <AppIcon name="camera" size={14} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <Text style={[typography.h2, { color: theme.textPrimary, marginTop: spacing.md }]}>
              {displayName}
            </Text>
            <Text style={[typography.body, { color: theme.textSecondary }]}>
              @{user?.username || 'reader'}
            </Text>
            <Text style={[typography.caption, { color: theme.textMuted, marginTop: 2 }]}>
              {user?.email || 'No email added'}
            </Text>
          </View>

          {/* Reading Stats Summary (Interactive) */}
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
            <TouchableOpacity
              style={styles.statItem}
              activeOpacity={0.7}
              onPress={() => navigation.navigate('Main', { screen: 'FavouritesTab' })}
              accessibilityRole="button"
              accessibilityLabel={`View ${favList.length} favourites`}
            >
              <Text style={[typography.h2, { color: theme.primary }]}>{favList.length}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>Favourites</Text>
            </TouchableOpacity>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <TouchableOpacity
              style={styles.statItem}
              activeOpacity={0.7}
              onPress={() => setCollectionModal('notes')}
              accessibilityRole="button"
              accessibilityLabel={`View ${totalNotes} notes`}
            >
              <Text style={[typography.h2, { color: theme.secondary }]}>{totalNotes}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>Notes</Text>
            </TouchableOpacity>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <TouchableOpacity
              style={styles.statItem}
              activeOpacity={0.7}
              onPress={() => setCollectionModal('photos')}
              accessibilityRole="button"
              accessibilityLabel={`View ${totalPhotos} photos`}
            >
              <Text style={[typography.h2, { color: theme.warning }]}>{totalPhotos}</Text>
              <Text style={[typography.small, { color: theme.textSecondary }]}>Photos</Text>
            </TouchableOpacity>
          </View>

          {/* Account Details Section (View & Edit with Validation) */}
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
            <View style={styles.sectionHeaderRow}>
              <Text style={[typography.caption, { color: theme.textSecondary, fontWeight: '700' }]}>
                ACCOUNT DETAILS
              </Text>
              {!isEditing && (
                <TouchableOpacity
                  onPress={handleStartEdit}
                  style={styles.editAction}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Edit profile details"
                >
                  <AppIcon name="edit-2" size={14} color={theme.primary} />
                  <Text
                    style={[
                      typography.caption,
                      { color: theme.primary, fontWeight: '700', marginLeft: 4 },
                    ]}
                  >
                    Edit
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {isEditing ? (
              <View style={{ marginTop: spacing.sm }}>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppTextInput
                      label="First Name"
                      placeholder="Enter your first name"
                      leftIcon="user"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.firstName?.message}
                      autoCapitalize="words"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppTextInput
                      label="Last Name"
                      placeholder="Enter your last name"
                      leftIcon="user"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.lastName?.message}
                      autoCapitalize="words"
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppTextInput
                      label="Username"
                      placeholder="Enter your username"
                      leftIcon="at-sign"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.username?.message}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <AppTextInput
                      label="Email Address"
                      placeholder="Enter your email"
                      leftIcon="mail"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.email?.message}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      containerStyle={{ marginBottom: spacing.md }}
                    />
                  )}
                />

                <View style={styles.editButtonsRow}>
                  <AppButton
                    title="Cancel"
                    variant="outline"
                    size="sm"
                    onPress={handleCancelEdit}
                    style={styles.editButtonHalf}
                  />
                  <AppButton
                    title="Save Changes"
                    iconName="check"
                    variant="primary"
                    size="sm"
                    isLoading={isSaving}
                    onPress={handleSubmit(onSaveProfile)}
                    style={styles.editButtonHalf}
                  />
                </View>
              </View>
            ) : (
              <View style={{ marginTop: spacing.xs }}>
                <View style={[styles.infoRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>First Name</Text>
                  <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '600' }]}>
                    {user?.firstName || '—'}
                  </Text>
                </View>

                <View style={[styles.infoRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>Last Name</Text>
                  <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '600' }]}>
                    {user?.lastName || '—'}
                  </Text>
                </View>

                <View style={[styles.infoRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>Username</Text>
                  <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '600' }]}>
                    @{user?.username || '—'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[typography.caption, { color: theme.textSecondary }]}>Email</Text>
                  <Text
                    style={[
                      typography.caption,
                      { color: theme.textPrimary, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
                    ]}
                    numberOfLines={1}
                  >
                    {user?.email || '—'}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Preferences Section */}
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
              PREFERENCES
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
                    Switch between light and dark themes
                  </Text>
                </View>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* About Section */}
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
                { color: theme.textSecondary, fontWeight: '700', marginBottom: spacing.sm },
              ]}
            >
              ABOUT
            </Text>

            <View style={[styles.infoRow, { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>App</Text>
              <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '600' }]}>
                ReadList
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[typography.caption, { color: theme.textSecondary }]}>Version</Text>
              <Text style={[typography.caption, { color: theme.textPrimary, fontWeight: '600' }]}>
                1.0.0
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
      </KeyboardAvoidingView>

      {/* Notes / Photos Collection Modal */}
      <Modal
        visible={collectionModal !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setCollectionModal(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.backdrop }]}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderTopLeftRadius: spacing.radiusLg,
                borderTopRightRadius: spacing.radiusLg,
                padding: spacing.lg,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[typography.h3, { color: theme.textPrimary }]}>
                {collectionModal === 'notes' ? 'My Notes' : 'My Photos'}
              </Text>
              <TouchableOpacity
                onPress={() => setCollectionModal(null)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <AppIcon name="x" size={22} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={collectionModal === 'notes' ? noteItems : photoItems}
              keyExtractor={(item) => item.book.id}
              contentContainerStyle={styles.modalListContent}
              ListEmptyComponent={
                <View style={styles.modalEmptyState}>
                  <AppIcon
                    name={collectionModal === 'notes' ? 'edit-3' : 'camera'}
                    size={36}
                    color={theme.textMuted}
                  />
                  <Text
                    style={[
                      typography.body,
                      { color: theme.textSecondary, textAlign: 'center', marginTop: spacing.sm },
                    ]}
                  >
                    {collectionModal === 'notes'
                      ? 'No personal notes yet. Open a favourite book to add one!'
                      : 'No attached photos yet. Open a favourite book to take or pick one!'}
                  </Text>
                </View>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => handleOpenBookDetails(item.book.id)}
                  style={[
                    styles.collectionRow,
                    {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.border,
                      borderRadius: spacing.radiusMd,
                      padding: spacing.sm,
                    },
                  ]}
                >
                  {collectionModal === 'photos' && item.photoUri ? (
                    <Image
                      source={{ uri: item.photoUri }}
                      style={[styles.collectionThumb, { borderRadius: spacing.radiusSm }]}
                      resizeMode="cover"
                    />
                  ) : item.book.coverUrl ? (
                    <Image
                      source={{ uri: item.book.coverUrl }}
                      style={[styles.collectionThumb, { borderRadius: spacing.radiusSm }]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View
                      style={[
                        styles.collectionThumb,
                        styles.collectionThumbFallback,
                        { backgroundColor: theme.primaryLight, borderRadius: spacing.radiusSm },
                      ]}
                    >
                      <AppIcon name="book" size={20} color={theme.primary} />
                    </View>
                  )}

                  <View style={styles.collectionMeta}>
                    <Text
                      style={[typography.bodyBold, { color: theme.textPrimary }]}
                      numberOfLines={1}
                    >
                      {item.book.title}
                    </Text>
                    {collectionModal === 'notes' && item.note ? (
                      <Text
                        style={[
                          typography.caption,
                          { color: theme.textSecondary, marginTop: 2 },
                        ]}
                        numberOfLines={2}
                      >
                        "{item.note}"
                      </Text>
                    ) : (
                      <Text
                        style={[
                          typography.caption,
                          { color: theme.textMuted, marginTop: 2 },
                        ]}
                      >
                        Tap to open book & photo
                      </Text>
                    )}
                  </View>

                  <AppIcon name="chevron-right" size={18} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  avatarWrapper: {
    position: 'relative',
  },
  avatarCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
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
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  editAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  editButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  editButtonHalf: {
    flex: 1,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  preferenceLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 12,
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
    alignItems: 'center',
    paddingVertical: 10,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '75%',
    borderTopWidth: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalListContent: {
    paddingBottom: 24,
    gap: 10,
  },
  modalEmptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  collectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  collectionThumb: {
    width: 52,
    height: 68,
    marginRight: 12,
  },
  collectionThumbFallback: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  collectionMeta: {
    flex: 1,
    paddingRight: 8,
  },
});
