export type BookCategory = 'Roman' | 'Öykü' | 'Deneme' | 'Şiir';

export type ShelfStatus = 'reading' | 'want' | 'finished';

export type ReaderTheme = 'paper' | 'sepia' | 'night';

export type ReaderFont = 'serif' | 'sans';

export type ReaderWidth = 'narrow' | 'medium' | 'wide';

export type ReaderMode = 'scroll' | 'paged';

export type HighlightColor = 'amber' | 'sage' | 'cobalt';

export type AppView = 'discover' | 'library' | 'notes' | 'stats';

export interface Chapter {
  id: string;
  order: number;
  title: string;
  content: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  year: string;
  summary: string;
  coverImage?: string;
  coverAccent: string;
  estimatedMinutes: number;
  chapters: Chapter[];
  isCustom?: boolean;
}

export interface UserPreferences {
  ownerId: string;
  dailyGoalMinutes: number;
  readerTheme: ReaderTheme;
  readerFont: ReaderFont;
  readerFontSize: number;
  readerLineHeight: number;
  readerWidth: ReaderWidth;
  readerMode: ReaderMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LibraryEntry {
  ownerId: string;
  bookId: string;
  status: ShelfStatus;
  currentChapter: number;
  currentPage: number;
  totalChapters: number;
  progressPercent: number;
  totalMinutesRead: number;
  lastReadAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Bookmark {
  id: string;
  ownerId: string;
  bookId: string;
  bookTitle: string;
  chapterIndex: number;
  chapterTitle: string;
  excerpt: string;
  createdAtMs: number;
}

export interface ReadingNote {
  id: string;
  ownerId: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  chapterIndex: number;
  chapterTitle: string;
  paragraphIndex: number;
  quote: string;
  note: string;
  color: HighlightColor;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ReadingLog {
  ownerId: string;
  dateKey: string;
  minutes: number;
  pagesRead: number;
}

export const DEFAULT_PREFERENCES: Omit<UserPreferences, 'ownerId'> = {
  dailyGoalMinutes: 25,
  readerTheme: 'paper',
  readerFont: 'serif',
  readerFontSize: 18,
  readerLineHeight: 1.75,
  readerWidth: 'medium',
  readerMode: 'scroll',
};

export const CATEGORY_LABELS: Array<'Tümü' | BookCategory | 'Kişisel'> = [
  'Tümü',
  'Roman',
  'Öykü',
  'Deneme',
  'Şiir',
  'Kişisel',
];

export const SHELF_LABELS: Record<ShelfStatus, string> = {
  reading: 'Okuyor',
  want: 'Okunacak',
  finished: 'Tamamlandı',
};

export const HIGHLIGHT_LABELS: Record<HighlightColor, string> = {
  amber: 'Altın',
  sage: 'Adaçayı',
  cobalt: 'Lacivert',
};
