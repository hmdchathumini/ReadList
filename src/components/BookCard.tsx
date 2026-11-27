import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BookItem } from '../types/book';
import { useTheme } from '../theme';
import { AppIcon } from './AppIcon';

interface BookCardProps {
  book: BookItem;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  hasNote?: boolean;
  hasPhoto?: boolean;
}

export const BookCard: React.FC<BookCardProps> = ({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
  hasNote,
  hasPhoto,
}) => {
  const { theme, spacing, typography } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderRadius: spacing.radiusLg,
          padding: spacing.md,
          marginBottom: spacing.md,
          shadowColor: theme.cardShadow,
        },
      ]}
    >
      {/* Cover image or placeholder */}
      <View
        style={[
          styles.coverContainer,
          {
            backgroundColor: theme.surfaceElevated,
            borderRadius: spacing.radiusSm,
          },
        ]}
      >
        {book.coverUrl ? (
          <Image
            source={{ uri: book.coverUrl }}
            style={styles.coverImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderCover}>
            <AppIcon name="book" size={28} color={theme.textMuted} />
          </View>
        )}
      </View>

      {/* Book details */}
      <View style={styles.infoContainer}>
        <Text
          numberOfLines={2}
          style={[typography.h3, { color: theme.textPrimary, marginBottom: 2 }]}
        >
          {book.title}
        </Text>

        <Text
          numberOfLines={1}
          style={[
            typography.caption,
            { color: theme.textSecondary, marginBottom: spacing.xs },
          ]}
        >
          {book.authorNames.join(', ')}
        </Text>

        {book.firstPublishYear ? (
          <View style={styles.metaRow}>
            <AppIcon name="calendar" size={12} color={theme.textMuted} />
            <Text
              style={[
                typography.small,
                { color: theme.textMuted, marginLeft: 4 },
              ]}
            >
              {book.firstPublishYear}
            </Text>
          </View>
        ) : null}

        {/* Twist indicators for personal note / photo */}
        {(hasNote || hasPhoto) && (
          <View style={styles.twistBadgesRow}>
            {hasNote && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.primaryLight, marginRight: 6 },
                ]}
              >
                <AppIcon name="file-text" size={10} color={theme.primary} />
                <Text
                  style={[
                    typography.small,
                    { color: theme.primaryDark, marginLeft: 2, fontSize: 10 },
                  ]}
                >
                  Note
                </Text>
              </View>
            )}
            {hasPhoto && (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: theme.secondaryLight },
                ]}
              >
                <AppIcon name="image" size={10} color={theme.secondary} />
                <Text
                  style={[
                    typography.small,
                    { color: theme.secondary, marginLeft: 2, fontSize: 10 },
                  ]}
                >
                  Photo
                </Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Favourite Heart Action (meets min 48dp touch target) */}
      <TouchableOpacity
        onPress={onToggleFavourite}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[
          styles.favouriteButton,
          {
            backgroundColor: isFavourite
              ? theme.errorBackground
              : theme.surfaceElevated,
            minWidth: spacing.minTouchTarget,
            minHeight: spacing.minTouchTarget,
          },
        ]}
        accessibilityLabel={
          isFavourite ? 'Remove from favourites' : 'Add to favourites'
        }
      >
        <AppIcon
          name="heart"
          size={20}
          color={isFavourite ? theme.error : theme.textMuted}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 2,
  },
  coverContainer: {
    width: 65,
    height: 95,
    overflow: 'hidden',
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
  infoContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  twistBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  favouriteButton: {
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
