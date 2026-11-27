import { BookItem } from './book';

export interface FavouriteBook {
  book: BookItem;
  addedAt: string;
  // Twist: Personal notes & photos
  note?: string;
  photoUri?: string;
  updatedAt?: string;
}

export interface FavouritesState {
  items: Record<string, FavouriteBook>;
  isLoading: boolean;
}
