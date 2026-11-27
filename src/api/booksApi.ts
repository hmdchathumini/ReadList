import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { BookDetail, BookItem, OpenLibrarySearchResponse } from '../types/book';

const OPEN_LIBRARY_BASE = 'https://openlibrary.org';

function parseWorkId(key: string): string {
  // e.g. "/works/OL45804W" -> "OL45804W"
  return key.replace('/works/', '').replace(/^\/+/, '');
}

export const booksApi = createApi({
  reducerPath: 'booksApi',
  baseQuery: fetchBaseQuery({ baseUrl: OPEN_LIBRARY_BASE }),
  tagTypes: ['Books', 'BookDetail'],
  endpoints: (builder) => ({
    getBooks: builder.query<BookItem[], { query?: string; subject?: string; limit?: number }>({
      query: ({ query, subject, limit = 25 }) => {
        if (subject && !query) {
          return `/subjects/${encodeURIComponent(subject.toLowerCase())}.json?limit=${limit}`;
        }
        const q = query ? encodeURIComponent(query.trim()) : 'reading';
        return `/search.json?q=${q}&limit=${limit}`;
      },
      transformResponse: (response: any, _meta, _arg): BookItem[] => {
        // If subject response
        if (response.works && Array.isArray(response.works)) {
          return response.works.map((item: any): BookItem => {
            const id = parseWorkId(item.key);
            const coverId = item.cover_id;
            return {
              id,
              key: item.key,
              title: item.title,
              authorNames: item.authors?.map((a: any) => a.name) || ['Unknown Author'],
              firstPublishYear: item.first_publish_year,
              coverId,
              coverUrl: coverId
                ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
                : undefined,
              subjects: item.subject,
              editionCount: item.edition_count,
            };
          });
        }

        // Search response
        const searchRes = response as OpenLibrarySearchResponse;
        if (searchRes.docs && Array.isArray(searchRes.docs)) {
          return searchRes.docs.map((doc): BookItem => {
            const id = parseWorkId(doc.key);
            const coverId = doc.cover_i;
            return {
              id,
              key: doc.key,
              title: doc.title,
              authorNames: doc.author_name || ['Unknown Author'],
              firstPublishYear: doc.first_publish_year,
              coverId,
              coverUrl: coverId
                ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
                : undefined,
              subjects: doc.subject?.slice(0, 5),
              editionCount: doc.edition_count,
            };
          });
        }

        return [];
      },
      providesTags: ['Books'],
    }),

    getBookDetails: builder.query<BookDetail, string>({
      query: (workId) => `/works/${workId}.json`,
      transformResponse: (res: any, _meta, workId): BookDetail => {
        // Description can be a string or { type: '/type/text', value: '...' }
        let description = 'No description available for this work.';
        if (typeof res.description === 'string') {
          description = res.description;
        } else if (res.description && typeof res.description.value === 'string') {
          description = res.description.value;
        }

        const coverId = Array.isArray(res.covers) && res.covers.length > 0 ? res.covers[0] : undefined;

        return {
          id: workId,
          key: res.key || `/works/${workId}`,
          title: res.title || 'Untitled',
          description,
          covers: res.covers,
          coverUrl: coverId
            ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
            : undefined,
          subjects: Array.isArray(res.subjects) ? res.subjects.slice(0, 10) : [],
          firstPublishDate: res.first_publish_date,
        };
      },
      providesTags: (_res, _err, id) => [{ type: 'BookDetail', id }],
    }),
  }),
});

export const { useGetBooksQuery, useGetBookDetailsQuery } = booksApi;
