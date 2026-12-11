import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppButton, AppIcon, ErrorView, LoadingView } from '../../components';
import { useGetBookDetailsQuery } from '../../api/booksApi';
import { useAppDispatch, useAppSelector } from '../../app/store';
import {
  removeNote,
  removePhoto,
  setNote,
  setPhoto,
  toggleFavourite,
} from '../favourites/favouritesSlice';
import { requestCameraPermission, requestGalleryPermission } from '../notes/permissionUtils';
import { RootStackParamList } from '../../types/navigation';
import { BookItem } from '../../types/book';

type Props = NativeStackScreenProps<RootStackParamList, 'BookDetails'>;

export const BookDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { bookId } = route.params;
  const { theme, spacing, typography } = useTheme();
  const dispatch = useAppDispatch();

  // Redux state
  const favouriteItem = useAppSelector((state) => state.favourites.items[bookId]);
  const isFavourite = !!favouriteItem;

  // RTK Query: fetch book details by ID
  const {
    data: bookDetail,
    isLoading,
    isError,
    refetch,
  } = useGetBookDetailsQuery(bookId);

  // Twist State: Note modal & input
  const [isNoteModalVisible, setIsNoteModalVisible] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [isPhotoPickerVisible, setIsPhotoPickerVisible] = useState(false);
  const [isPhotoPreviewVisible, setIsPhotoPreviewVisible] = useState(false);

  // Toggle favourite
  const handleToggleFav = () => {
    if (!bookDetail) return;
    const item: BookItem = {
      id: bookDetail.id,
      key: bookDetail.key,
      title: bookDetail.title,
      authorNames: bookDetail.authorNames || ['Author'],
      coverUrl: bookDetail.coverUrl,
      subjects: bookDetail.subjects,
    };
    dispatch(toggleFavourite(item));
  };

  // Open note editor
  const handleOpenNoteEditor = () => {
    setNoteInput(favouriteItem?.note || '');
    setIsNoteModalVisible(true);
  };

  // Save note
  const handleSaveNote = () => {
    if (noteInput.trim().length === 0) {
      Alert.alert('Empty Note', 'Please enter some text or cancel.');
      return;
    }
    dispatch(setNote({ bookId, note: noteInput.trim() }));
    setIsNoteModalVisible(false);
  };

  // Delete note
  const handleDeleteNote = () => {
    Alert.alert('Remove Note', 'Are you sure you want to remove your note for this book?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => dispatch(removeNote(bookId)),
      },
    ]);
  };

  // Camera capture
  const handleLaunchCamera = async () => {
    setIsPhotoPickerVisible(false);
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await launchCamera({
        mediaType: 'photo',
        quality: 0.8,
        saveToPhotos: false,
      });

      if (result.didCancel) return;
      if (result.errorCode) {
        Alert.alert('Camera Error', result.errorMessage || 'Unable to open camera');
        return;
      }

      const asset = result.assets?.[0];
      if (asset?.uri) {
        dispatch(setPhoto({ bookId, photoUri: asset.uri }));
      }
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to capture photo');
    }
  };

  // Gallery picker
  const handleLaunchGallery = async () => {
    setIsPhotoPickerVisible(false);
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) return;

    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
      });

      if (result.didCancel) return;
      if (result.errorCode) {
        Alert.alert('Gallery Error', result.errorMessage || 'Unable to open gallery');
        return;
      }

      const asset = result.assets?.[0];
      if (asset?.uri) {
        dispatch(setPhoto({ bookId, photoUri: asset.uri }));
      }
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to pick photo');
    }
  };

  // Explicit save confirmation for note & photo
  const handleSaveNoteAndPhoto = () => {
    if (!favouriteItem?.note && !favouriteItem?.photoUri) {
      Alert.alert(
        'Nothing to Save Yet',
        'Attach a personal note or a photo first, then tap Save.'
      );
      return;
    }

    Alert.alert(
      'Saved',
      'Your personal note and photo are saved and will remain here even after you restart the app.'
    );
  };

  // Remove photo
  const handleDeletePhoto = () => {
    Alert.alert('Remove Photo', 'Are you sure you want to remove the attached photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => dispatch(removePhoto(bookId)),
      },
    ]);
  };

  if (isLoading) {
    return <LoadingView message="Loading book details..." />;
  }

  if (isError || !bookDetail) {
    return (
      <ErrorView
        message="Unable to fetch book details from Open Library."
        onRetry={refetch}
      />
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Custom Header Bar */}
      <View
        style={[
          styles.headerBar,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
            paddingHorizontal: spacing.md,
            minHeight: spacing.minTouchTarget,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <AppIcon name="arrow-left" size={24} color={theme.textPrimary} />
        </TouchableOpacity>

        <Text
          numberOfLines={1}
          style={[typography.h3, { color: theme.textPrimary, flex: 1, marginHorizontal: spacing.md }]}
        >
          {bookDetail.title}
        </Text>

        <TouchableOpacity
          onPress={handleToggleFav}
          style={[
            styles.headerButton,
            {
              backgroundColor: isFavourite ? theme.errorBackground : 'transparent',
              borderRadius: 20,
            },
          ]}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel={isFavourite ? 'Remove favourite' : 'Add to favourites'}
        >
          <AppIcon
            name="heart"
            size={22}
            color={isFavourite ? theme.error : theme.textPrimary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { padding: spacing.lg }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Book Cover + Basic Meta */}
        <View style={styles.heroSection}>
          <View
            style={[
              styles.coverBox,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.border,
                borderRadius: spacing.radiusMd,
              },
            ]}
          >
            {bookDetail.coverUrl ? (
              <Image
                source={{ uri: bookDetail.coverUrl }}
                style={styles.coverImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholderCover}>
                <AppIcon name="book" size={54} color={theme.textMuted} />
              </View>
            )}
          </View>

          <Text
            style={[
              typography.h2,
              { color: theme.textPrimary, textAlign: 'center', marginTop: spacing.md },
            ]}
          >
            {bookDetail.title}
          </Text>

          {bookDetail.firstPublishDate && (
            <View style={[styles.metaRow, { marginTop: spacing.xs }]}>
              <AppIcon name="calendar" size={14} color={theme.textMuted} />
              <Text
                style={[
                  typography.caption,
                  { color: theme.textMuted, marginLeft: spacing.xs },
                ]}
              >
                Published {bookDetail.firstPublishDate}
              </Text>
            </View>
          )}

          {/* Quick Favourite Status Button */}
          <AppButton
            title={isFavourite ? 'In Favourites' : 'Add to Favourites'}
            iconName={isFavourite ? 'check' : 'heart'}
            variant={isFavourite ? 'secondary' : 'outline'}
            onPress={handleToggleFav}
            size="sm"
            style={{ marginTop: spacing.md, alignSelf: 'center' }}
          />
        </View>

        {/* Subjects / Categories */}
        {bookDetail.subjects && bookDetail.subjects.length > 0 && (
          <View style={{ marginTop: spacing.lg }}>
            <Text
              style={[
                typography.caption,
                { color: theme.textSecondary, marginBottom: spacing.xs, fontWeight: '700' },
              ]}
            >
              SUBJECTS & THEMES
            </Text>
            <View style={styles.subjectsRow}>
              {bookDetail.subjects.map((sub, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.subjectTag,
                    {
                      backgroundColor: theme.surfaceElevated,
                      borderColor: theme.border,
                      marginRight: spacing.xs,
                      marginBottom: spacing.xs,
                    },
                  ]}
                >
                  <Text style={[typography.small, { color: theme.textSecondary }]}>
                    {sub}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Description Section */}
        <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border, marginTop: spacing.lg }]}>
          <Text
            style={[
              typography.h3,
              { color: theme.textPrimary, marginBottom: spacing.sm },
            ]}
          >
            About this Work
          </Text>
          <Text style={[typography.body, { color: theme.textSecondary, lineHeight: 24 }]}>
            {bookDetail.description}
          </Text>
        </View>

        {/* ================================================================= */}
        {/* TWIST FEATURE: PERSONAL NOTES & PHOTOS (Persists across restarts) */}
        {/* ================================================================= */}
        <View
          style={[
            styles.twistContainer,
            {
              backgroundColor: theme.surface,
              borderColor: isFavourite ? theme.primary : theme.border,
              borderWidth: isFavourite ? 1.5 : 1,
              borderRadius: spacing.radiusLg,
              padding: spacing.lg,
              marginTop: spacing.xl,
            },
          ]}
        >
          <View style={styles.twistHeaderRow}>
            <View style={[styles.twistHeaderLeft, { flex: 1, paddingRight: spacing.sm }]}>
              <View
                style={[
                  styles.twistIconBadge,
                  { backgroundColor: isFavourite ? theme.primaryLight : theme.surfaceElevated },
                ]}
              >
                <AppIcon
                  name="edit-3"
                  size={18}
                  color={isFavourite ? theme.primary : theme.textMuted}
                />
              </View>
              <Text
                style={[typography.h3, { color: theme.textPrimary, marginLeft: spacing.sm, flexShrink: 1 }]}
                numberOfLines={1}
              >
                Personal Notes & Photo
              </Text>
            </View>
            {isFavourite && (favouriteItem.note || favouriteItem.photoUri) ? (
              <View
                style={[
                  styles.twistPill,
                  { backgroundColor: theme.primaryLight },
                ]}
              >
                <Text style={[typography.small, { color: theme.primaryDark, fontWeight: '700' }]}>
                  Saved
                </Text>
              </View>
            ) : null}
          </View>

          {isFavourite ? (
            <View style={{ marginTop: spacing.md }}>
              {/* Note Subsection */}
              <View style={[styles.subSection, { borderBottomColor: theme.border }]}>
                <View style={styles.subSectionHeader}>
                  <Text style={[typography.bodyBold, { color: theme.textPrimary }]}>
                    Your Personal Note
                  </Text>
                  {favouriteItem.note ? (
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        onPress={handleOpenNoteEditor}
                        style={styles.iconAction}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <AppIcon name="edit-2" size={16} color={theme.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleDeleteNote}
                        style={styles.iconAction}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <AppIcon name="trash-2" size={16} color={theme.error} />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>

                {favouriteItem.note ? (
                  <View
                    style={[
                      styles.noteCard,
                      {
                        backgroundColor: theme.surfaceElevated,
                        borderColor: theme.border,
                        borderRadius: spacing.radiusMd,
                        padding: spacing.md,
                        marginTop: spacing.sm,
                      },
                    ]}
                  >
                    <Text style={[typography.body, { color: theme.textPrimary, fontStyle: 'italic' }]}>
                      "{favouriteItem.note}"
                    </Text>
                    {favouriteItem.updatedAt && (
                      <Text
                        style={[
                          typography.small,
                          { color: theme.textMuted, marginTop: spacing.xs },
                        ]}
                      >
                        Last updated {new Date(favouriteItem.updatedAt).toLocaleDateString()}
                      </Text>
                    )}
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={handleOpenNoteEditor}
                    style={[
                      styles.emptyAddBox,
                      {
                        borderColor: theme.border,
                        borderRadius: spacing.radiusMd,
                        marginTop: spacing.sm,
                      },
                    ]}
                  >
                    <AppIcon name="plus-circle" size={18} color={theme.primary} />
                    <Text
                      style={[
                        typography.caption,
                        { color: theme.primary, marginLeft: spacing.xs, fontWeight: '600' },
                      ]}
                    >
                      Attach your thoughts or quote
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Photo Subsection */}
              <View style={{ marginTop: spacing.md }}>
                <View style={styles.subSectionHeader}>
                  <Text style={[typography.bodyBold, { color: theme.textPrimary }]}>
                    Attached Photo (Camera / Gallery)
                  </Text>
                  {favouriteItem.photoUri ? (
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        onPress={() => setIsPhotoPickerVisible(true)}
                        style={styles.iconAction}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <AppIcon name="camera" size={16} color={theme.secondary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleDeletePhoto}
                        style={styles.iconAction}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <AppIcon name="trash-2" size={16} color={theme.error} />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>

                {favouriteItem.photoUri ? (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setIsPhotoPreviewVisible(true)}
                    style={{ marginTop: spacing.sm }}
                    accessibilityLabel="View full size photo"
                  >
                    <Image
                      source={{ uri: favouriteItem.photoUri }}
                      style={[
                        styles.attachedPhoto,
                        {
                          borderRadius: spacing.radiusMd,
                          borderColor: theme.border,
                        },
                      ]}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => setIsPhotoPickerVisible(true)}
                    style={[
                      styles.emptyAddBox,
                      {
                        borderColor: theme.border,
                        borderRadius: spacing.radiusMd,
                        marginTop: spacing.sm,
                      },
                    ]}
                  >
                    <AppIcon name="camera" size={18} color={theme.secondary} />
                    <Text
                      style={[
                        typography.caption,
                        { color: theme.secondary, marginLeft: spacing.xs, fontWeight: '600' },
                      ]}
                    >
                      Take or choose a photo
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              {/* Explicit Save Button for Clear UX */}
              <AppButton
                title="Save Note & Photo"
                iconName="check-circle"
                variant="primary"
                size="md"
                onPress={handleSaveNoteAndPhoto}
                style={{ marginTop: spacing.lg }}
              />
            </View>
          ) : (
            <View style={{ marginTop: spacing.md, alignItems: 'center' }}>
              <Text
                style={[
                  typography.caption,
                  { color: theme.textSecondary, textAlign: 'center', marginBottom: spacing.sm },
                ]}
              >
                Add this book to your favourites to attach personal notes and photos from your camera or gallery!
              </Text>
              <AppButton
                title="Save to Favourites"
                iconName="heart"
                variant="outline"
                size="sm"
                onPress={handleToggleFav}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Note Editing Modal */}
      <Modal
        visible={isNoteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsNoteModalVisible(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.backdrop }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surface,
                borderRadius: spacing.radiusLg,
                padding: spacing.xl,
              },
            ]}
          >
            <Text style={[typography.h3, { color: theme.textPrimary, marginBottom: spacing.xs }]}>
              {favouriteItem?.note ? 'Edit Note' : 'Add Personal Note'}
            </Text>
            <Text
              style={[
                typography.caption,
                { color: theme.textSecondary, marginBottom: spacing.md },
              ]}
            >
              Write your personal reflections, review, or favorite quotes for this book.
            </Text>

            <TextInput
              style={[
                styles.modalTextInput,
                typography.body,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.border,
                  borderRadius: spacing.radiusMd,
                  padding: spacing.md,
                },
              ]}
              multiline
              numberOfLines={4}
              placeholder="e.g. Chapter 4 was breathtaking..."
              placeholderTextColor={theme.textMuted}
              value={noteInput}
              onChangeText={setNoteInput}
              autoFocus
            />

            <View style={[styles.modalActionsRow, { marginTop: spacing.lg }]}>
              <AppButton
                title="Cancel"
                variant="ghost"
                onPress={() => setIsNoteModalVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title="Save Note"
                variant="primary"
                onPress={handleSaveNote}
                style={{ flex: 1, marginLeft: spacing.sm }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Photo Picker Options Modal */}
      <Modal
        visible={isPhotoPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsPhotoPickerVisible(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.backdrop }]}>
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surface,
                borderRadius: spacing.radiusLg,
                padding: spacing.xl,
              },
            ]}
          >
            <Text style={[typography.h3, { color: theme.textPrimary, marginBottom: spacing.xs }]}>
              Attach Photo
            </Text>
            <Text
              style={[
                typography.caption,
                { color: theme.textSecondary, marginBottom: spacing.lg },
              ]}
            >
              Attach a picture of your physical copy, bookmark, or bookstore receipt.
            </Text>

            <AppButton
              title="Take Photo with Camera"
              iconName="camera"
              variant="primary"
              onPress={handleLaunchCamera}
              style={{ marginBottom: spacing.md }}
            />

            <AppButton
              title="Choose from Gallery"
              iconName="image"
              variant="secondary"
              onPress={handleLaunchGallery}
              style={{ marginBottom: spacing.md }}
            />

            <AppButton
              title="Cancel"
              variant="ghost"
              onPress={() => setIsPhotoPickerVisible(false)}
            />
          </View>
        </View>
      </Modal>

      {/* Full-Screen Photo Preview Modal */}
      <Modal
        visible={isPhotoPreviewVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPhotoPreviewVisible(false)}
      >
        <View style={styles.previewBackdrop}>
          <TouchableOpacity
            onPress={() => setIsPhotoPreviewVisible(false)}
            style={styles.previewCloseButton}
            accessibilityLabel="Close photo preview"
          >
            <AppIcon name="x" size={26} color="#FFFFFF" />
          </TouchableOpacity>
          {favouriteItem?.photoUri ? (
            <Image
              source={{ uri: favouriteItem.photoUri }}
              style={styles.previewFullImage}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroSection: {
    alignItems: 'center',
  },
  coverBox: {
    width: 140,
    height: 210,
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderCover: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subjectsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  subjectTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  twistContainer: {
    borderWidth: 1,
  },
  twistHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  twistHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  twistIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  twistPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  subSection: {
    borderBottomWidth: 1,
    paddingBottom: 14,
  },
  subSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconAction: {
    marginLeft: 12,
    padding: 4,
  },
  noteCard: {
    borderWidth: 1,
  },
  emptyAddBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  attachedPhoto: {
    width: '100%',
    height: 180,
    borderWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
  },
  modalTextInput: {
    height: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
  },
  modalActionsRow: {
    flexDirection: 'row',
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  previewCloseButton: {
    position: 'absolute',
    top: 48,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  previewFullImage: {
    width: '100%',
    height: '80%',
  },
});
