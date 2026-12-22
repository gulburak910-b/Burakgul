/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { AddBookModal } from './components/AddBookModal';
import { BrandLogo } from './components/BrandLogo';
import { DiscoverView } from './components/DiscoverView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LibraryView } from './components/LibraryView';
import { NotesView } from './components/NotesView';
import { ReaderView } from './components/ReaderView';
import { StatsView } from './components/StatsView';
import { TopBar } from './components/TopBar';
import { useSahifeStore } from './hooks/useSahifeStore';
import { getTodayDateKey } from './lib/validation';
import { type AppView, type Book } from './types';

function SahifeApp() {
  const store = useSahifeStore();
  const [activeView, setActiveView] = useState<AppView>('discover');
  const [addBookOpen, setAddBookOpen] = useState(false);
  const [readerState, setReaderState] = useState<{
    book: Book;
    chapterIndex: number;
    pageIndex: number;
  } | null>(null);

  const todayMinutes = store.readingLogs[getTodayDateKey()]?.minutes || 0;

  const openBook = useCallback(
    async (book: Book, chapterIndex?: number) => {
      const hydrated = (await store.ensureBookChapters(book.id)) || book;
      const entry = store.libraryMap[hydrated.id];
      setReaderState({
        book: hydrated,
        chapterIndex:
          chapterIndex !== undefined ? chapterIndex : entry?.currentChapter || 0,
        pageIndex:
          chapterIndex !== undefined && chapterIndex !== entry?.currentChapter
            ? 0
            : entry?.currentPage || 0,
      });
    },
    [store],
  );

  const openBookAtChapter = useCallback(
    async (bookId: string, chapterIndex: number) => {
      const found = store.allBooks.find((b) => b.id === bookId);
      if (!found) return;
      await openBook(found, chapterIndex);
    },
    [store.allBooks, openBook],
  );

  const handleCreateCustomBook = useCallback(
    async (input: Parameters<typeof store.addCustomBook>[0]) => {
      const created = await store.addCustomBook(input);
      setActiveView('library');
      setReaderState({ book: created, chapterIndex: 0, pageIndex: 0 });
    },
    [store],
  );

  if (!store.authReady) {
    return (
      <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center">
        <p className="font-serif text-lg text-[#5C5C58]">Sahife yükleniyor...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F7] text-[#141413]">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        isSignedIn={Boolean(store.user)}
        onSignIn={store.signIn}
        onOpenAddBook={() => setAddBookOpen(true)}
      />

      {store.authError && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-6 md:px-10">
          <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]">
            {store.authError}
          </div>
        </div>
      )}

      {store.syncLoading && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-6 md:px-10">
          <p className="text-xs text-[#5C5C58]">Kütüphaneniz eşitleniyor...</p>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'discover' && (
          <DiscoverView
            books={store.allBooks}
            libraryMap={store.libraryMap}
            totalNotesCount={store.notes.length}
            todayMinutes={todayMinutes}
            dailyGoalMinutes={store.preferences.dailyGoalMinutes}
            isSignedIn={Boolean(store.user)}
            onOpenBook={openBook}
            onSetShelfStatus={store.setBookShelfStatus}
            onOpenAddBook={() => setAddBookOpen(true)}
            onSignIn={store.signIn}
          />
        )}

        {activeView === 'library' && (
          <LibraryView
            books={store.allBooks}
            libraryMap={store.libraryMap}
            onOpenBook={openBook}
            onSetShelfStatus={store.setBookShelfStatus}
            onRemoveFromLibrary={store.removeFromLibrary}
            onDeleteCustomBook={store.deleteCustomBook}
            onOpenAddBook={() => setAddBookOpen(true)}
          />
        )}

        {activeView === 'notes' && (
          <NotesView
            notes={store.notes}
            books={store.allBooks}
            onOpenBookAtChapter={openBookAtChapter}
            onUpdateNote={store.updateNote}
            onDeleteNote={store.deleteNote}
          />
        )}

        {activeView === 'stats' && (
          <StatsView
            user={store.user}
            preferences={store.preferences}
            libraryMap={store.libraryMap}
            bookmarks={store.bookmarks}
            notes={store.notes}
            readingLogs={store.readingLogs}
            onUpdateGoal={(mins) => store.updatePreferences({ dailyGoalMinutes: mins })}
            onSignIn={store.signIn}
            onLogOut={store.logOut}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-[#E6E6E1] py-8">
        <div className="mx-auto max-w-6xl px-6 md:px-10 space-y-5 text-xs text-[#5C5C58]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-serif text-sm font-semibold text-[#141413]">
              <BrandLogo size="sm" />
              <span>Sahife</span>
            </span>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveView('discover')}
                className="hover:text-[#141413] cursor-pointer"
              >
                Keşfet
              </button>
              <button
                type="button"
                onClick={() => setActiveView('library')}
                className="hover:text-[#141413] cursor-pointer"
              >
                Kütüphanem
              </button>
              <button
                type="button"
                onClick={() => setActiveView('notes')}
                className="hover:text-[#141413] cursor-pointer"
              >
                Notlarım
              </button>
              <button
                type="button"
                onClick={() => setActiveView('stats')}
                className="hover:text-[#141413] cursor-pointer"
              >
                İstatistik
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#ECECE7]">
            <span>© 2026 Sahife — Burak Gül tarafından geliştirildi</span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[#7A7A75]">İletişim</span>
              <span aria-hidden="true">·</span>
              <a
                href="https://instagram.com/burak.resmi_____"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#141413] transition-colors underline-offset-4 hover:underline"
              >
                Instagram: @burak.resmi_____
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.tiktok.com/@burak.resmi_"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#141413] transition-colors underline-offset-4 hover:underline"
              >
                TikTok: @burak.resmi_
              </a>
            </div>
          </div>
        </div>
      </footer>

      {readerState && (
        <ReaderView
          book={readerState.book}
          initialChapter={readerState.chapterIndex}
          initialPage={readerState.pageIndex}
          preferences={store.preferences}
          bookmarks={store.bookmarks}
          notes={store.notes}
          onClose={() => setReaderState(null)}
          onUpdatePreferences={store.updatePreferences}
          onSaveProgress={store.saveReadingProgress}
          onRecordSession={store.recordReadingSession}
          onToggleBookmark={store.toggleBookmark}
          onAddNote={store.addNote}
        />
      )}

      <AddBookModal
        open={addBookOpen}
        onClose={() => setAddBookOpen(false)}
        onCreate={handleCreateCustomBook}
      />

      {store.toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-[#141413] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {store.toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SahifeApp />
    </ErrorBoundary>
  );
}
