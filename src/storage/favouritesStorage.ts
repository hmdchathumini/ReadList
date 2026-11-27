import AsyncStorage from '@react-native-async-storage/async-storage';
import { FavouriteBook } from '../types/favourite';

const FAVOURITES_STORAGE_KEY = '@readlist_favourites_v1';

/**
 * Loads persisted favourites dictionary from AsyncStorage across app restarts.
 */
export async function loadFavouritesFromStorage(): Promise<Record<string, FavouriteBook>> {
  try {
    const data = await AsyncStorage.getItem(FAVOURITES_STORAGE_KEY);
    if (!data) return {};
    return JSON.parse(data);
  } catch (error) {
    console.warn('Failed to load favourites from AsyncStorage:', error);
    return {};
  }
}

/**
 * Persists favourites dictionary to AsyncStorage.
 */
export async function saveFavouritesToStorage(
  favourites: Record<string, FavouriteBook>
): Promise<void> {
  try {
    await AsyncStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favourites));
  } catch (error) {
    console.warn('Failed to save favourites to AsyncStorage:', error);
  }
}
