import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme';
import { BookCard, EmptyState } from '../../components';
import { useAppDispatch, useAppSelector } from '../../app/store';
import { toggleFavourite } from './favouritesSlice';
import { MainTabParamList, RootStackParamList } from '../../types/navigation';
import { BookItem } from '../../types/book';

type Props = BottomTabScreenProps<MainTabParamList, 'FavouritesTab'>;

export const FavouritesScreen: React.FC<Props> = () => {
  const { theme, spacing, typography } = useTheme();
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const dispatch = useAppDispatch();

  const favouritesMap = useAppSelector((state) => state.favourites.items);
  const favouritesList = Object.values(favouritesMap);

  const handleBookPress = (book: BookItem) => {
    rootNavigation.navigate('BookDetails', { bookId: book.id });
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
          },
        ]}
      >
        <Text style={[typography.h2, { color: theme.textPrimary }]}>
          My Reading Wishlist
        </Text>
        <Text style={[typography.caption, { color: theme.textSecondary, marginTop: 2 }]}>
          {favouritesList.length} {favouritesList.length === 1 ? 'book' : 'books'} saved
        </Text>
      </View>

      {/* List or Empty State */}
      {favouritesList.length > 0 ? (
        <FlatList
          data={favouritesList}
          keyExtractor={(item) => item.book.id}
          renderItem={({ item }) => (
            <BookCard
              book={item.book}
              isFavourite={true}
              onPress={() => handleBookPress(item.book)}
              onToggleFavourite={() => dispatch(toggleFavourite(item.book))}
              hasNote={!!item.note}
              hasPhoto={!!item.photoUri}
            />
          )}
          contentContainerStyle={[styles.listContent, { padding: spacing.lg }]}
        />
      ) : (
        <EmptyState
          iconName="heart"
          title="No Favourites Yet"
          description="You haven't saved any books to your reading list. Discover books and tap the heart icon to save them here!"
          actionTitle="Explore Books"
          onAction={() => rootNavigation.navigate('Main', { screen: 'HomeTab' })}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
  },
  listContent: {
    paddingBottom: 24,
  },
});
