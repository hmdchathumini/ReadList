import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { BookItem } from '../../types/book';
import { FavouritesState } from '../../types/favourite';
import { loadFavouritesFromStorage, saveFavouritesToStorage } from '../../storage/favouritesStorage';

const initialState: FavouritesState = {
  items: {},
  isLoading: true,
};

export const initFavourites = createAsyncThunk('favourites/initFavourites', async () => {
  const loaded = await loadFavouritesFromStorage();
  return loaded;
});

export const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    toggleFavourite: (state, action: PayloadAction<BookItem>) => {
      const book = action.payload;
      if (state.items[book.id]) {
        delete state.items[book.id];
      } else {
        state.items[book.id] = {
          book,
          addedAt: new Date().toISOString(),
        };
      }
      saveFavouritesToStorage(state.items);
    },
    removeFavourite: (state, action: PayloadAction<string>) => {
      const bookId = action.payload;
      if (state.items[bookId]) {
        delete state.items[bookId];
        saveFavouritesToStorage(state.items);
      }
    },
    // Twist: Personal note
    setNote: (state, action: PayloadAction<{ bookId: string; note: string }>) => {
      const { bookId, note } = action.payload;
      if (state.items[bookId]) {
        state.items[bookId].note = note;
        state.items[bookId].updatedAt = new Date().toISOString();
        saveFavouritesToStorage(state.items);
      }
    },
    removeNote: (state, action: PayloadAction<string>) => {
      const bookId = action.payload;
      if (state.items[bookId]) {
        delete state.items[bookId].note;
        state.items[bookId].updatedAt = new Date().toISOString();
        saveFavouritesToStorage(state.items);
      }
    },
    // Twist: Personal photo
    setPhoto: (state, action: PayloadAction<{ bookId: string; photoUri: string }>) => {
      const { bookId, photoUri } = action.payload;
      if (state.items[bookId]) {
        state.items[bookId].photoUri = photoUri;
        state.items[bookId].updatedAt = new Date().toISOString();
        saveFavouritesToStorage(state.items);
      }
    },
    removePhoto: (state, action: PayloadAction<string>) => {
      const bookId = action.payload;
      if (state.items[bookId]) {
        delete state.items[bookId].photoUri;
        state.items[bookId].updatedAt = new Date().toISOString();
        saveFavouritesToStorage(state.items);
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(initFavourites.pending, (state) => {
      state.isLoading = true;
    });
    builder.addCase(initFavourites.fulfilled, (state, action) => {
      state.isLoading = false;
      state.items = action.payload || {};
    });
    builder.addCase(initFavourites.rejected, (state) => {
      state.isLoading = false;
    });
  },
});

export const {
  toggleFavourite,
  removeFavourite,
  setNote,
  removeNote,
  setPhoto,
  removePhoto,
} = favouritesSlice.actions;

export default favouritesSlice.reducer;
