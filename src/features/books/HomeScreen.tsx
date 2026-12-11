import React, { useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { AppIcon, BookCard, EmptyState, ErrorView, LoadingView } from '../../components';
import { useGetBooksQuery } from '../../api/booksApi';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { toggleFavourite } from '../favourites/favouritesSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { BookItem } from '../../types/book';
import { RootStackParamList } from '../../types/navigation';

const CATEGORIES = [
  'Fiction',
  'Classic',
  'Science',
  'Mystery',
  'History',
  'Philosophy',
  'Poetry',
  'Biography',
];

export const HomeScreen: React.FC = () => {
  const { theme, spacing, typography } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);
  const favourites = useAppSelector((state) => state.favourites.items);

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 450);
  const [activeCategory, setActiveCategory] = useState<string>('Fiction');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // RTK Query hook (uses debounced search query to avoid spamming API)
  const {
    data: books,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetBooksQuery({
    query: debouncedQuery.trim().length > 0 ? debouncedQuery : undefined,
    subject: debouncedQuery.trim().length > 0 ? undefined : activeCategory,
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const handleBookPress = (book: BookItem) => {
    // Pass only the ID as required: "Receives an item ID (not the whole object), loads its own data"
    navigation.navigate('BookDetails', { bookId: book.id });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Top Header with User Greeting */}
      <View
        style={[
          styles.headerContainer,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.md,
            paddingBottom: spacing.sm,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[typography.caption, { color: theme.textSecondary }]}>
              Welcome back,
            </Text>
            <Text style={[typography.h2, { color: theme.textPrimary }]}>
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.username || 'Reader'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Main', { screen: 'ProfileTab' })}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={[
              styles.avatarMini,
              { backgroundColor: theme.primaryLight, borderColor: theme.primary },
            ]}
          >
            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.avatarImage} />
            ) : (
              <AppIcon name="user" size={20} color={theme.primary} />
            )}
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchBar,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.border,
              borderRadius: spacing.radiusMd,
              marginTop: spacing.md,
              minHeight: spacing.minTouchTarget,
            },
          ]}
        >
          <AppIcon name="search" size={18} color={theme.textMuted} />
          <TextInput
            placeholder="Search book title, author, or subject..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
            style={[
              styles.searchInput,
              typography.body,
              { color: theme.textPrimary, marginLeft: spacing.sm },
            ]}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearchQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <AppIcon name="x" size={18} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Filter Chips */}
        {searchQuery.length === 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.categoriesScroll, { marginTop: spacing.md }]}
          >
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setActiveCategory(cat)}
                  activeOpacity={0.7}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? theme.primary : theme.surfaceElevated,
                      borderColor: isSelected ? theme.primary : theme.border,
                      marginRight: spacing.sm,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      {
                        color: isSelected ? '#FFFFFF' : theme.textSecondary,
                        fontWeight: isSelected ? '700' : '500',
                      },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Main Content: Loading, Error, Empty, or Book List */}
      {isLoading ? (
        <LoadingView message="Discovering books from Open Library..." />
      ) : isError ? (
        <ErrorView
          message="Could not load books from Open Library. Please check your internet connection."
          onRetry={refetch}
        />
      ) : books && books.length > 0 ? (
        <FlatList
          data={books}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const fav = favourites[item.id];
            const isFav = !!fav;
            return (
              <BookCard
                book={item}
                isFavourite={isFav}
                onPress={() => handleBookPress(item)}
                onToggleFavourite={() => dispatch(toggleFavourite(item))}
                hasNote={!!fav?.note}
                hasPhoto={!!fav?.photoUri}
              />
            );
          }}
          contentContainerStyle={[styles.listContent, { padding: spacing.lg }]}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing || isFetching}
              onRefresh={handleRefresh}
              colors={[theme.primary]}
              tintColor={theme.primary}
            />
          }
        />
      ) : (
        <EmptyState
          iconName="book"
          title="No Books Found"
          description={
            searchQuery
              ? `No results matching "${searchQuery}". Try a different keyword.`
              : 'No books available in this category right now.'
          }
          actionTitle={searchQuery ? 'Clear Search' : 'Refresh'}
          onAction={() => {
            if (searchQuery) setSearchQuery('');
            else refetch();
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    borderBottomWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  avatarMini: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
  },
  categoriesScroll: {
    paddingBottom: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
});
