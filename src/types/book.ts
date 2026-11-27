export interface BookItem {
  id: string; // Open Library work key, e.g. "OL45804W"
  key: string; // e.g. "/works/OL45804W"
  title: string;
  authorNames: string[];
  firstPublishYear?: number;
  coverId?: number;
  coverUrl?: string;
  subjects?: string[];
  editionCount?: number;
}

export interface BookDetail {
  id: string;
  key: string;
  title: string;
  description?: string;
  covers?: number[];
  coverUrl?: string;
  subjects?: string[];
  firstPublishDate?: string;
  authorNames?: string[];
}

export interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
  edition_count?: number;
}

export interface OpenLibrarySearchResponse {
  numFound: number;
  start: number;
  docs: OpenLibraryDoc[];
}

export interface OpenLibrarySubjectWork {
  key: string;
  title: string;
  authors?: { key: string; name: string }[];
  cover_id?: number;
  first_publish_year?: number;
  subject?: string[];
}

export interface OpenLibrarySubjectResponse {
  name: string;
  work_count: number;
  works: OpenLibrarySubjectWork[];
}
