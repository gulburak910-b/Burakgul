import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ALL_COVER_ACCENTS, CURATED_BOOKS } from '../data/catalog';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  clamp,
  estimateReadingMinutes,
  getTodayDateKey,
  sanitizeId,
  sanitizeText,
  VALIDATION,
} from '../lib/validation';
import {
  type Book,
  type BookCategory,
  type Bookmark,
  type Chapter,
  DEFAULT_PREFERENCES,
  type HighlightColor,
  type LibraryEntry,
  type ReadingLog,
  type ReadingNote,
  type ShelfStatus,
  type UserPreferences,
} from '../types';

const LOCAL_KEY = 'sahife_local_state_v1';

interface LocalState {
  preferences: Omit<UserPreferences, 'ownerId'>;
  library: Record<string, LibraryEntry>;
  customBooks: Book[];
  bookmarks: Bookmark[];
  notes: ReadingNote[];
  readingLogs: Record<string, ReadingLog>;
}

function defaultLocalState(): LocalState {
  return {
    preferences: { ...DEFAULT_PREFERENCES },
    library: {},
    customBooks: [],
    bookmarks: [],
    notes: [],
    readingLogs: {},
  };
}

function loadLocalState(): LocalState {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return defaultLocalState();
    const parsed = JSON.parse(raw) as Partial<LocalState>;
    return {
      preferences: { ...DEFAULT_PREFERENCES, ...(parsed.preferences || {}) },
      library: parsed.library || {},
      customBooks: Array.isArray(parsed.customBooks) ? parsed.customBooks : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      readingLogs: parsed.readingLogs || {},
    };
  } catch {
    return defaultLocalState();
  }
}

function saveLocalState(state: LocalState): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

export interface AddCustomBookInput {
  title: string;
  author: string;
  category: BookCategory;
  summary: string;
  coverAccent: string;
  chapters: Array<{ title: string; content: string }>;
}

export function useSahifeStore() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const initialLocal = useMemo(() => loadLocalState(), []);
  const [preferences, setPreferences] = useState<Omit<UserPreferences, 'ownerId'>>(
    initialLocal.preferences,
  );
  const [libraryMap, setLibraryMap] = useState<Record<string, LibraryEntry>>(initialLocal.library);
  const [customBooks, setCustomBooks] = useState<Book[]>(initialLocal.customBooks);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialLocal.bookmarks);
  const [notes, setNotes] = useState<ReadingNote[]>(initialLocal.notes);
  const [readingLogs, setReadingLogs] = useState<Record<string, ReadingLog>>(
    initialLocal.readingLogs,
  );
  const [prefsDocExists, setPrefsDocExists] = useState(false);
  const prefDebounceRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  // Persist local state when signed out
  useEffect(() => {
    if (!authReady || user) return;
    saveLocalState({
      preferences,
      library: libraryMap,
      customBooks,
      bookmarks,
      notes,
      readingLogs,
    });
  }, [authReady, user, preferences, libraryMap, customBooks, bookmarks, notes, readingLogs]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Fetch user's Firestore data once authenticated
  useEffect(() => {
    if (!authReady || !user) {
      if (authReady && !user) {
        const local = loadLocalState();
        setPreferences(local.preferences);
        setLibraryMap(local.library);
        setCustomBooks(local.customBooks);
        setBookmarks(local.bookmarks);
        setNotes(local.notes);
        setReadingLogs(local.readingLogs);
        setPrefsDocExists(false);
      }
      return;
    }

    const uid = user.uid;
    let cancelled = false;

    async function loadCloudData() {
      setSyncLoading(true);
      try {
        // 1. Preferences
        const prefRef = doc(db, 'users', uid);
        const prefSnap = await getDoc(prefRef).catch((err) => {
          handleFirestoreError(err, OperationType.GET, `users/${uid}`);
        });

        if (!cancelled && prefSnap && prefSnap.exists()) {
          const data = prefSnap.data() as UserPreferences;
          setPreferences({
            dailyGoalMinutes: clamp(data.dailyGoalMinutes, VALIDATION.GOAL_MIN, VALIDATION.GOAL_MAX),
            readerTheme: data.readerTheme,
            readerFont: data.readerFont,
            readerFontSize: clamp(data.readerFontSize, VALIDATION.FONT_MIN, VALIDATION.FONT_MAX),
            readerLineHeight: clamp(
              data.readerLineHeight,
              VALIDATION.LINE_HEIGHT_MIN,
              VALIDATION.LINE_HEIGHT_MAX,
            ),
            readerWidth: data.readerWidth,
            readerMode: data.readerMode,
          });
          setPrefsDocExists(true);
        } else if (!cancelled) {
          setPrefsDocExists(false);
        }

        // 2. Library entries
        const libPath = `users/${uid}/library`;
        const libSnap = await getDocs(
          query(collection(db, libPath), where('ownerId', '==', uid), limit(100)),
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, libPath));

        if (!cancelled && libSnap) {
          const nextLib: Record<string, LibraryEntry> = {};
          libSnap.forEach((d) => {
            nextLib[d.id] = d.data() as LibraryEntry;
          });
          setLibraryMap(nextLib);
        }

        // 3. Custom books (metadata first; chapters loaded lazily on open or small batch)
        const booksPath = `users/${uid}/customBooks`;
        const booksSnap = await getDocs(
          query(collection(db, booksPath), where('ownerId', '==', uid), limit(50)),
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, booksPath));

        if (!cancelled && booksSnap) {
          const loadedBooks: Book[] = booksSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || ''),
              author: String(data.author || ''),
              category: (data.category as BookCategory) || 'Roman',
              year: 'Kişisel',
              summary: String(data.summary || ''),
              coverAccent: String(data.coverAccent || ALL_COVER_ACCENTS[0]),
              estimatedMinutes: Number(data.estimatedMinutes || 5),
              chapters: Array.from({ length: Math.max(1, Number(data.chapterCount || 1)) }).map(
                (_, idx) => ({
                  id: `placeholder-${idx}`,
                  order: idx,
                  title: `Bölüm ${idx + 1}`,
                  content: '',
                }),
              ),
              isCustom: true,
            };
          });
          setCustomBooks(loadedBooks);
        }

        // 4. Bookmarks
        const bmPath = `users/${uid}/bookmarks`;
        const bmSnap = await getDocs(
          query(collection(db, bmPath), where('ownerId', '==', uid), limit(200)),
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, bmPath));

        if (!cancelled && bmSnap) {
          const nextBm: Bookmark[] = bmSnap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerId: String(data.ownerId),
                bookId: String(data.bookId),
                bookTitle: String(data.bookTitle),
                chapterIndex: Number(data.chapterIndex || 0),
                chapterTitle: String(data.chapterTitle),
                excerpt: String(data.excerpt || ''),
                createdAtMs: tsToMs(data.createdAt),
              };
            })
            .sort((a, b) => b.createdAtMs - a.createdAtMs);
          setBookmarks(nextBm);
        }

        // 5. Notes / Highlights
        const notesPath = `users/${uid}/notes`;
        const notesSnap = await getDocs(
          query(collection(db, notesPath), where('ownerId', '==', uid), limit(300)),
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, notesPath));

        if (!cancelled && notesSnap) {
          const nextNotes: ReadingNote[] = notesSnap.docs
            .map((d) => {
              const data = d.data();
              return {
                id: d.id,
                ownerId: String(data.ownerId),
                bookId: String(data.bookId),
                bookTitle: String(data.bookTitle),
                bookAuthor: String(data.bookAuthor),
                chapterIndex: Number(data.chapterIndex || 0),
                chapterTitle: String(data.chapterTitle),
                paragraphIndex: Number(data.paragraphIndex || 0),
                quote: String(data.quote || ''),
                note: String(data.note || ''),
                color: (data.color as HighlightColor) || 'amber',
                createdAtMs: tsToMs(data.createdAt),
                updatedAtMs: tsToMs(data.updatedAt),
              };
            })
            .sort((a, b) => b.createdAtMs - a.createdAtMs);
          setNotes(nextNotes);
        }

        // 6. Daily reading logs
        const logsPath = `users/${uid}/readingLogs`;
        const logsSnap = await getDocs(
          query(collection(db, logsPath), where('ownerId', '==', uid), limit(30)),
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, logsPath));

        if (!cancelled && logsSnap) {
          const nextLogs: Record<string, ReadingLog> = {};
          logsSnap.forEach((d) => {
            const data = d.data();
            nextLogs[d.id] = {
              ownerId: String(data.ownerId),
              dateKey: String(data.dateKey),
              minutes: Number(data.minutes || 0),
              pagesRead: Number(data.pagesRead || 0),
            };
          });
          setReadingLogs(nextLogs);
        }
      } finally {
        if (!cancelled) setSyncLoading(false);
      }
    }

    void loadCloudData();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // All books combined
  const allBooks = useMemo(() => [...CURATED_BOOKS, ...customBooks], [customBooks]);

  // Load chapters for a custom book when opened
  const ensureBookChapters = useCallback(
    async (bookId: string): Promise<Book | undefined> => {
      const target = allBooks.find((b) => b.id === bookId);
      if (!target) return undefined;
      if (!target.isCustom || !user) return target;

      const hasLoaded = target.chapters.some((c) => c.content.trim().length > 0);
      if (hasLoaded) return target;

      const chPath = `users/${user.uid}/customBooks/${bookId}/chapters`;
      const snap = await getDocs(
        query(collection(db, chPath), where('ownerId', '==', user.uid), limit(100)),
      ).catch((err) => handleFirestoreError(err, OperationType.LIST, chPath));

      if (!snap) return target;
      const chapters: Chapter[] = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            order: Number(data.order || 0),
            title: String(data.title || 'Bölüm'),
            content: String(data.content || ''),
          };
        })
        .sort((a, b) => a.order - b.order);

      const hydrated: Book = {
        ...target,
        chapters: chapters.length > 0 ? chapters : target.chapters,
      };
      setCustomBooks((prev) => prev.map((b) => (b.id === bookId ? hydrated : b)));
      return hydrated;
    },
    [allBooks, user],
  );

  // Auth actions
  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Kütüphaneniz eşitlendi.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Giriş yapılamadı.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError('Google ile giriş yapılamadı. Lütfen tekrar deneyin.');
      }
    }
  }, [showToast]);

  const logOut = useCallback(async () => {
    await signOut(auth);
    showToast('Oturum kapatıldı.');
  }, [showToast]);

  // Update reader preferences (debounced cloud save)
  const updatePreferences = useCallback(
    (patch: Partial<Omit<UserPreferences, 'ownerId'>>) => {
      setPreferences((prev) => {
        const next: Omit<UserPreferences, 'ownerId'> = {
          dailyGoalMinutes: clamp(
            patch.dailyGoalMinutes ?? prev.dailyGoalMinutes,
            VALIDATION.GOAL_MIN,
            VALIDATION.GOAL_MAX,
          ),
          readerTheme: patch.readerTheme ?? prev.readerTheme,
          readerFont: patch.readerFont ?? prev.readerFont,
          readerFontSize: clamp(
            patch.readerFontSize ?? prev.readerFontSize,
            VALIDATION.FONT_MIN,
            VALIDATION.FONT_MAX,
          ),
          readerLineHeight: clamp(
            Number((patch.readerLineHeight ?? prev.readerLineHeight).toFixed(2)),
            VALIDATION.LINE_HEIGHT_MIN,
            VALIDATION.LINE_HEIGHT_MAX,
          ),
          readerWidth: patch.readerWidth ?? prev.readerWidth,
          readerMode: patch.readerMode ?? prev.readerMode,
        };

        if (user) {
          if (prefDebounceRef.current) {
            window.clearTimeout(prefDebounceRef.current);
          }
          const uid = user.uid;
          const existsNow = prefsDocExists;
          prefDebounceRef.current = window.setTimeout(async () => {
            const path = `users/${uid}`;
            try {
              if (!existsNow) {
                await setDoc(doc(db, 'users', uid), {
                  ownerId: uid,
                  ...next,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                });
                setPrefsDocExists(true);
              } else {
                await updateDoc(doc(db, 'users', uid), {
                  ...next,
                  updatedAt: serverTimestamp(),
                });
              }
            } catch (err) {
              handleFirestoreError(
                err,
                existsNow ? OperationType.UPDATE : OperationType.CREATE,
                path,
              );
            }
          }, 800);
        }
        return next;
      });
    },
    [user, prefsDocExists],
  );

  // Set shelf status
  const setBookShelfStatus = useCallback(
    async (book: Book, status: ShelfStatus) => {
      const existing = libraryMap[book.id];
      const nextProgress =
        status === 'finished' ? 100 : existing ? existing.progressPercent : 0;
      const uid = user?.uid || 'local';

      const optimistic: LibraryEntry = existing
        ? { ...existing, status, progressPercent: nextProgress }
        : {
            ownerId: uid,
            bookId: book.id,
            status,
            currentChapter: 0,
            currentPage: 0,
            totalChapters: Math.max(1, book.chapters.length),
            progressPercent: nextProgress,
            totalMinutesRead: 0,
          };

      setLibraryMap((prev) => ({ ...prev, [book.id]: optimistic }));
      showToast(
        status === 'finished'
          ? 'Kitap tamamlandı olarak işaretlendi.'
          : status === 'reading'
            ? 'Okunuyor rafına eklendi.'
            : 'Okunacak listesine eklendi.',
      );

      if (!user) return;
      const path = `users/${user.uid}/library/${book.id}`;
      try {
        if (existing) {
          await updateDoc(doc(db, path), {
            status,
            progressPercent: nextProgress,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            bookId: sanitizeId(book.id),
            status,
            currentChapter: 0,
            currentPage: 0,
            totalChapters: clamp(book.chapters.length, 1, 500),
            progressPercent: nextProgress,
            totalMinutesRead: 0,
            lastReadAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          existing ? OperationType.UPDATE : OperationType.CREATE,
          path,
        );
      }
    },
    [libraryMap, user, showToast],
  );

  // Remove book from shelf
  const removeFromLibrary = useCallback(
    async (bookId: string) => {
      setLibraryMap((prev) => {
        const next = { ...prev };
        delete next[bookId];
        return next;
      });
      showToast('Kitap rafınızdan kaldırıldı.');

      if (!user) return;
      const path = `users/${user.uid}/library/${bookId}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, showToast],
  );

  // Save reading progress (called debounced from Reader)
  const saveReadingProgress = useCallback(
    async (
      book: Book,
      chapterIndex: number,
      pageIndex: number,
      progressPercent: number,
      addedMinutes = 0,
    ) => {
      const existing = libraryMap[book.id];
      const safePct = clamp(Math.round(progressPercent), 0, 100);
      const safeChapter = clamp(chapterIndex, 0, Math.max(0, book.chapters.length - 1));
      const safePage = clamp(pageIndex, 0, 5000);
      const totalChapters = clamp(book.chapters.length, 1, 500);
      const nextStatus: ShelfStatus =
        safePct >= 100 ? 'finished' : existing?.status === 'finished' ? 'finished' : 'reading';
      const nextMinutes = clamp(
        (existing?.totalMinutesRead || 0) + Math.max(0, Math.round(addedMinutes)),
        0,
        100000,
      );

      if (
        existing &&
        existing.currentChapter === safeChapter &&
        existing.currentPage === safePage &&
        existing.progressPercent === safePct &&
        existing.status === nextStatus &&
        addedMinutes <= 0
      ) {
        return;
      }

      const uid = user?.uid || 'local';
      const optimistic: LibraryEntry = {
        ownerId: uid,
        bookId: book.id,
        status: nextStatus,
        currentChapter: safeChapter,
        currentPage: safePage,
        totalChapters,
        progressPercent: safePct,
        totalMinutesRead: nextMinutes,
      };
      setLibraryMap((prev) => ({ ...prev, [book.id]: optimistic }));

      if (!user) return;
      const path = `users/${user.uid}/library/${book.id}`;
      try {
        if (existing) {
          await updateDoc(doc(db, path), {
            status: nextStatus,
            currentChapter: safeChapter,
            currentPage: safePage,
            totalChapters,
            progressPercent: safePct,
            totalMinutesRead: nextMinutes,
            lastReadAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            bookId: sanitizeId(book.id),
            status: nextStatus,
            currentChapter: safeChapter,
            currentPage: safePage,
            totalChapters,
            progressPercent: safePct,
            totalMinutesRead: nextMinutes,
            lastReadAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          existing ? OperationType.UPDATE : OperationType.CREATE,
          path,
        );
      }
    },
    [libraryMap, user],
  );

  // Record daily reading minutes & pages
  const recordReadingSession = useCallback(
    async (minutesToAdd: number, pagesToAdd = 1) => {
      const safeMins = clamp(Math.round(minutesToAdd), 0, 120);
      const safePages = clamp(Math.round(pagesToAdd), 0, 500);
      if (safeMins === 0 && safePages === 0) return;

      const dateKey = getTodayDateKey();
      const existing = readingLogs[dateKey];
      const nextMinutes = clamp((existing?.minutes || 0) + safeMins, 0, 1440);
      const nextPages = clamp((existing?.pagesRead || 0) + safePages, 0, 10000);
      const uid = user?.uid || 'local';

      setReadingLogs((prev) => ({
        ...prev,
        [dateKey]: {
          ownerId: uid,
          dateKey,
          minutes: nextMinutes,
          pagesRead: nextPages,
        },
      }));

      if (!user) return;
      const path = `users/${user.uid}/readingLogs/${dateKey}`;
      try {
        if (existing) {
          await updateDoc(doc(db, path), {
            minutes: nextMinutes,
            pagesRead: nextPages,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, path), {
            ownerId: user.uid,
            dateKey,
            minutes: nextMinutes,
            pagesRead: nextPages,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          existing ? OperationType.UPDATE : OperationType.CREATE,
          path,
        );
      }
    },
    [readingLogs, user],
  );

  // Toggle Bookmark
  const toggleBookmark = useCallback(
    async (book: Book, chapterIndex: number, chapterTitle: string, excerpt: string) => {
      const existing = bookmarks.find(
        (b) => b.bookId === book.id && b.chapterIndex === chapterIndex,
      );
      if (existing) {
        setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
        showToast('Yer imi kaldırıldı.');
        if (!user) return;
        const path = `users/${user.uid}/bookmarks/${existing.id}`;
        try {
          await deleteDoc(doc(db, path));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, path);
        }
        return;
      }

      const id = sanitizeId(`bm_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const safeTitle = sanitizeText(book.title, VALIDATION.TITLE_MAX) || 'Kitap';
      const safeChTitle = sanitizeText(chapterTitle, VALIDATION.CHAPTER_TITLE_MAX) || 'Bölüm';
      const safeExcerpt = sanitizeText(excerpt, VALIDATION.EXCERPT_MAX);
      const nextBm: Bookmark = {
        id,
        ownerId: user?.uid || 'local',
        bookId: sanitizeId(book.id),
        bookTitle: safeTitle,
        chapterIndex: clamp(chapterIndex, 0, 500),
        chapterTitle: safeChTitle,
        excerpt: safeExcerpt,
        createdAtMs: Date.now(),
      };
      setBookmarks((prev) => [nextBm, ...prev]);
      showToast('Yer imi eklendi.');

      if (!user) return;
      const path = `users/${user.uid}/bookmarks/${id}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: user.uid,
          bookId: nextBm.bookId,
          bookTitle: nextBm.bookTitle,
          chapterIndex: nextBm.chapterIndex,
          chapterTitle: nextBm.chapterTitle,
          excerpt: nextBm.excerpt,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [bookmarks, user, showToast],
  );

  // Add highlight / note
  const addNote = useCallback(
    async (input: {
      book: Book;
      chapterIndex: number;
      chapterTitle: string;
      paragraphIndex: number;
      quote: string;
      note: string;
      color: HighlightColor;
    }) => {
      const id = sanitizeId(`nt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      const quote = sanitizeText(input.quote, VALIDATION.QUOTE_MAX);
      if (!quote) return;

      const noteText = sanitizeText(input.note, VALIDATION.NOTE_MAX);
      const created: ReadingNote = {
        id,
        ownerId: user?.uid || 'local',
        bookId: sanitizeId(input.book.id),
        bookTitle: sanitizeText(input.book.title, VALIDATION.TITLE_MAX) || 'Kitap',
        bookAuthor: sanitizeText(input.book.author, VALIDATION.AUTHOR_MAX) || 'Yazar',
        chapterIndex: clamp(input.chapterIndex, 0, 500),
        chapterTitle: sanitizeText(input.chapterTitle, VALIDATION.CHAPTER_TITLE_MAX) || 'Bölüm',
        paragraphIndex: clamp(input.paragraphIndex, 0, 5000),
        quote,
        note: noteText,
        color: input.color,
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };

      setNotes((prev) => [created, ...prev]);
      showToast(noteText ? 'Alıntı ve not kaydedildi.' : 'Alıntı vurgulandı.');

      if (!user) return;
      const path = `users/${user.uid}/notes/${id}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: user.uid,
          bookId: created.bookId,
          bookTitle: created.bookTitle,
          bookAuthor: created.bookAuthor,
          chapterIndex: created.chapterIndex,
          chapterTitle: created.chapterTitle,
          paragraphIndex: created.paragraphIndex,
          quote: created.quote,
          note: created.note,
          color: created.color,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, showToast],
  );

  // Update note text or highlight color
  const updateNote = useCallback(
    async (noteId: string, noteText: string, color: HighlightColor) => {
      const safeNote = sanitizeText(noteText, VALIDATION.NOTE_MAX);
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteId ? { ...n, note: safeNote, color, updatedAtMs: Date.now() } : n,
        ),
      );
      showToast('Not güncellendi.');

      if (!user) return;
      const path = `users/${user.uid}/notes/${noteId}`;
      try {
        await updateDoc(doc(db, path), {
          note: safeNote,
          color,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user, showToast],
  );

  // Delete note
  const deleteNote = useCallback(
    async (noteId: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      showToast('Not silindi.');

      if (!user) return;
      const path = `users/${user.uid}/notes/${noteId}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [user, showToast],
  );

  // Create custom book (with atomic batch for parent + chapters)
  const addCustomBook = useCallback(
    async (input: AddCustomBookInput): Promise<Book> => {
      const bookId = sanitizeId(`cb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
      const title = sanitizeText(input.title, VALIDATION.TITLE_MAX) || 'Başlıksız Kitap';
      const author = sanitizeText(input.author, VALIDATION.AUTHOR_MAX) || 'Bilinmeyen Yazar';
      const summary = sanitizeText(input.summary, VALIDATION.SUMMARY_MAX);
      const coverAccent = VALIDATION.HEX_COLOR_REGEX.test(input.coverAccent)
        ? input.coverAccent
        : ALL_COVER_ACCENTS[0];

      const cleanChapters: Chapter[] = input.chapters
        .slice(0, VALIDATION.CHAPTERS_MAX)
        .map((c, idx) => ({
          id: sanitizeId(`ch_${idx + 1}`),
          order: idx,
          title: sanitizeText(c.title, VALIDATION.CHAPTER_TITLE_MAX) || `Bölüm ${idx + 1}`,
          content: sanitizeText(c.content, VALIDATION.CHAPTER_CONTENT_MAX),
        }))
        .filter((c) => c.content.length > 0);

      if (cleanChapters.length === 0) {
        cleanChapters.push({
          id: 'ch_1',
          order: 0,
          title: 'Bölüm 1',
          content: 'İçerik eklenmedi.',
        });
      }

      const fullText = cleanChapters.map((c) => c.content).join('\n\n');
      const estimatedMinutes = clamp(estimateReadingMinutes(fullText), 1, 2000);

      const newBook: Book = {
        id: bookId,
        title,
        author,
        category: input.category,
        year: 'Kişisel',
        summary,
        coverAccent,
        estimatedMinutes,
        chapters: cleanChapters,
        isCustom: true,
      };

      setCustomBooks((prev) => [newBook, ...prev]);
      showToast('Kitap kütüphanenize eklendi.');

      if (user) {
        const bookPath = `users/${user.uid}/customBooks/${bookId}`;
        try {
          const batch = writeBatch(db);
          batch.set(doc(db, bookPath), {
            ownerId: user.uid,
            title,
            author,
            category: input.category,
            summary,
            chapterCount: cleanChapters.length,
            estimatedMinutes,
            coverAccent,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          for (const ch of cleanChapters) {
            const chPath = `users/${user.uid}/customBooks/${bookId}/chapters/${ch.id}`;
            batch.set(doc(db, chPath), {
              ownerId: user.uid,
              bookId,
              order: ch.order,
              title: ch.title,
              content: ch.content,
              createdAt: serverTimestamp(),
            });
          }

          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, bookPath);
        }
      }

      // Also place into 'want' shelf automatically
      void setBookShelfStatus(newBook, 'want');
      return newBook;
    },
    [user, showToast, setBookShelfStatus],
  );

  // Delete custom book
  const deleteCustomBook = useCallback(
    async (book: Book) => {
      setCustomBooks((prev) => prev.filter((b) => b.id !== book.id));
      setLibraryMap((prev) => {
        const next = { ...prev };
        delete next[book.id];
        return next;
      });
      setBookmarks((prev) => prev.filter((bm) => bm.bookId !== book.id));
      showToast('Kişisel kitap silindi.');

      if (!user) return;
      const bookPath = `users/${user.uid}/customBooks/${book.id}`;
      try {
        const chPath = `users/${user.uid}/customBooks/${book.id}/chapters`;
        const chSnap = await getDocs(
          query(collection(db, chPath), where('ownerId', '==', user.uid), limit(100)),
        );
        const batch = writeBatch(db);
        chSnap.forEach((d) => batch.delete(d.ref));
        batch.delete(doc(db, bookPath));
        if (libraryMap[book.id]) {
          batch.delete(doc(db, `users/${user.uid}/library/${book.id}`));
        }
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, bookPath);
      }
    },
    [user, libraryMap, showToast],
  );

  return {
    authReady,
    user,
    authError,
    syncLoading,
    toast,
    allBooks,
    customBooks,
    preferences,
    libraryMap,
    bookmarks,
    notes,
    readingLogs,
    signIn,
    logOut,
    updatePreferences,
    setBookShelfStatus,
    removeFromLibrary,
    saveReadingProgress,
    recordReadingSession,
    toggleBookmark,
    addNote,
    updateNote,
    deleteNote,
    addCustomBook,
    deleteCustomBook,
    ensureBookChapters,
  };
}
