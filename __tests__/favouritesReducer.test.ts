/* eslint-disable dot-notation */
import favouritesReducer, {
  toggleFavourite,
  removeFavourite,
  setNote,
  removeNote,
  setPhoto,
  removePhoto,
} from '../src/features/favourites/favouritesSlice';
import { BookItem } from '../src/types/book';

describe('Favourites Slice & Twist Feature (Personal Notes & Photos)', () => {
  const sampleBook: BookItem = {
    id: 'OL45804W',
    key: '/works/OL45804W',
    title: 'The Great Gatsby',
    authorNames: ['F. Scott Fitzgerald'],
    firstPublishYear: 1925,
    coverUrl: 'https://covers.openlibrary.org/b/id/12345-M.jpg',
  };

  const initialEmptyState = {
    items: {},
    isLoading: false,
  };

  it('should toggle favourite ON when adding a book', () => {
    const nextState = favouritesReducer(initialEmptyState, toggleFavourite(sampleBook));
    expect(nextState.items['OL45804W']).toBeDefined();
    expect(nextState.items['OL45804W'].book.title).toBe('The Great Gatsby');
  });

  it('should toggle favourite OFF when removing an already favourited book', () => {
    const stateWithBook = {
      items: {
        OL45804W: {
          book: sampleBook,
          addedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      isLoading: false,
    };
    const nextState = favouritesReducer(stateWithBook, toggleFavourite(sampleBook));
    expect(nextState.items['OL45804W']).toBeUndefined();
  });

  it('should explicitly remove a favourite using removeFavourite', () => {
    const stateWithBook = {
      items: {
        OL45804W: {
          book: sampleBook,
          addedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      isLoading: false,
    };
    const nextState = favouritesReducer(stateWithBook, removeFavourite('OL45804W'));
    expect(nextState.items['OL45804W']).toBeUndefined();
  });

  it('Twist: should attach and update a personal reading note', () => {
    const stateWithBook = {
      items: {
        OL45804W: {
          book: sampleBook,
          addedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      isLoading: false,
    };

    const nextState = favouritesReducer(
      stateWithBook,
      setNote({ bookId: 'OL45804W', note: 'Loved the green light symbolism.' })
    );

    expect(nextState.items['OL45804W'].note).toBe('Loved the green light symbolism.');
    expect(nextState.items['OL45804W'].updatedAt).toBeDefined();
  });

  it('Twist: should remove a personal note from a favourite', () => {
    const stateWithNote = {
      items: {
        OL45804W: {
          book: sampleBook,
          addedAt: '2026-01-01T00:00:00.000Z',
          note: 'Loved the green light symbolism.',
        },
      },
      isLoading: false,
    };

    const nextState = favouritesReducer(stateWithNote, removeNote('OL45804W'));
    expect(nextState.items['OL45804W'].note).toBeUndefined();
  });

  it('Twist: should attach a photo URI to a favourite', () => {
    const stateWithBook = {
      items: {
        OL45804W: {
          book: sampleBook,
          addedAt: '2026-01-01T00:00:00.000Z',
        },
      },
      isLoading: false,
    };

    const nextState = favouritesReducer(
      stateWithBook,
      setPhoto({ bookId: 'OL45804W', photoUri: 'file:///data/user/0/images/my_copy.jpg' })
    );

    expect(nextState.items['OL45804W'].photoUri).toBe(
      'file:///data/user/0/images/my_copy.jpg'
    );
  });

  it('Twist: should remove an attached photo URI', () => {
    const stateWithPhoto = {
      items: {
        OL45804W: {
          book: sampleBook,
          addedAt: '2026-01-01T00:00:00.000Z',
          photoUri: 'file:///data/user/0/images/my_copy.jpg',
        },
      },
      isLoading: false,
    };

    const nextState = favouritesReducer(stateWithPhoto, removePhoto('OL45804W'));
    expect(nextState.items['OL45804W'].photoUri).toBeUndefined();
  });
});
