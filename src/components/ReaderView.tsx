import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark as BookmarkIcon,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Settings2,
  X,
} from 'lucide-react';
import {
  paginateParagraphs,
  splitIntoParagraphs,
  VALIDATION,
} from '../lib/validation';
import {
  type Book,
  type Bookmark,
  HIGHLIGHT_LABELS,
  type HighlightColor,
  type ReaderFont,
  type ReaderMode,
  type ReaderTheme,
  type ReaderWidth,
  type ReadingNote,
  type UserPreferences,
} from '../types';

interface ReaderViewProps {
  book: Book;
  initialChapter: number;
  initialPage: number;
  preferences: Omit<UserPreferences, 'ownerId'>;
  bookmarks: Bookmark[];
  notes: ReadingNote[];
  onClose: () => void;
  onUpdatePreferences: (patch: Partial<Omit<UserPreferences, 'ownerId'>>) => void;
  onSaveProgress: (
    book: Book,
    chapterIndex: number,
    pageIndex: number,
    progressPercent: number,
    addedMinutes?: number,
  ) => void;
  onRecordSession: (minutesToAdd: number, pagesToAdd?: number) => void;
  onToggleBookmark: (
    book: Book,
    chapterIndex: number,
    chapterTitle: string,
    excerpt: string,
  ) => void;
  onAddNote: (input: {
    book: Book;
    chapterIndex: number;
    chapterTitle: string;
    paragraphIndex: number;
    quote: string;
    note: string;
    color: HighlightColor;
  }) => void;
}

const THEME_STYLES: Record<
  ReaderTheme,
  {
    bg: string;
    text: string;
    muted: string;
    border: string;
    panel: string;
    buttonHover: string;
    label: string;
  }
> = {
  paper: {
    bg: 'bg-[#FFFFFF]',
    text: 'text-[#1A1A18]',
    muted: 'text-[#666660]',
    border: 'border-[#E6E6E1]',
    panel: 'bg-[#F9F9F7]',
    buttonHover: 'hover:bg-black/5',
    label: 'Kâğıt',
  },
  sepia: {
    bg: 'bg-[#F5F1E8]',
    text: 'text-[#2B251D]',
    muted: 'text-[#6F6556]',
    border: 'border-[#E2DACB]',
    panel: 'bg-[#EDE7DA]',
    buttonHover: 'hover:bg-[#2B251D]/5',
    label: 'Sıcak',
  },
  night: {
    bg: 'bg-[#141416]',
    text: 'text-[#E6E6E2]',
    muted: 'text-[#9A9A94]',
    border: 'border-[#27272A]',
    panel: 'bg-[#1C1C1F]',
    buttonHover: 'hover:bg-white/10',
    label: 'Gece',
  },
};

const WIDTH_CLASS: Record<ReaderWidth, string> = {
  narrow: 'max-w-[56ch]',
  medium: 'max-w-[66ch]',
  wide: 'max-w-[78ch]',
};

const HIGHLIGHT_BG: Record<ReaderTheme, Record<HighlightColor, string>> = {
  paper: {
    amber: 'bg-[#FBF3D5]',
    sage: 'bg-[#E5F0E7]',
    cobalt: 'bg-[#E6EEF6]',
  },
  sepia: {
    amber: 'bg-[#EFE1B8]',
    sage: 'bg-[#D7E4D4]',
    cobalt: 'bg-[#D6E0EC]',
  },
  night: {
    amber: 'bg-[#5A4714]/55',
    sage: 'bg-[#204129]/65',
    cobalt: 'bg-[#1E3A5F]/65',
  },
};

export function ReaderView({
  book,
  initialChapter,
  initialPage,
  preferences,
  bookmarks,
  notes,
  onClose,
  onUpdatePreferences,
  onSaveProgress,
  onRecordSession,
  onToggleBookmark,
  onAddNote,
}: ReaderViewProps) {
  const safeInitialCh = Math.max(0, Math.min(initialChapter, Math.max(0, book.chapters.length - 1)));
  const [chapterIndex, setChapterIndex] = useState(safeInitialCh);
  const [pageIndex, setPageIndex] = useState(Math.max(0, initialPage));
  const [tocOpen, setTocOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedParagraph, setSelectedParagraph] = useState<{
    index: number;
    text: string;
  } | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteColor, setNoteColor] = useState<HighlightColor>('amber');

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const sessionStartRef = useRef<number>(Date.now());
  const progressTimerRef = useRef<number | null>(null);
  const lastLoggedMinuteRef = useRef<number>(0);

  const chapter = book.chapters[chapterIndex] || book.chapters[0];
  const paragraphs = useMemo(
    () => (chapter ? splitIntoParagraphs(chapter.content) : ['']),
    [chapter],
  );
  const pages = useMemo(() => paginateParagraphs(paragraphs, 1100), [paragraphs]);
  const safePageIndex = Math.min(pageIndex, Math.max(0, pages.length - 1));

  const bookBookmarks = useMemo(
    () => bookmarks.filter((b) => b.bookId === book.id),
    [bookmarks, book.id],
  );
  const isChapterBookmarked = useMemo(
    () => bookBookmarks.some((b) => b.chapterIndex === chapterIndex),
    [bookBookmarks, chapterIndex],
  );

  const chapterNotesByParagraph = useMemo(() => {
    const map = new Map<number, ReadingNote>();
    for (const n of notes) {
      if (n.bookId === book.id && n.chapterIndex === chapterIndex) {
        map.set(n.paragraphIndex, n);
      }
    }
    return map;
  }, [notes, book.id, chapterIndex]);

  const computeProgress = useCallback(
    (chIdx: number, pgIdx: number, pgCount: number) => {
      const totalCh = Math.max(1, book.chapters.length);
      const frac = pgCount > 0 ? (pgIdx + 1) / pgCount : 1;
      return Math.min(100, Math.round(((chIdx + frac) / totalCh) * 100));
    },
    [book.chapters.length],
  );

  const overallProgress = computeProgress(chapterIndex, safePageIndex, pages.length);
  const theme = THEME_STYLES[preferences.readerTheme];

  // Flush reading duration on periodic 60s interval & unmount
  const flushMinutes = useCallback(() => {
    const elapsedMins = Math.floor((Date.now() - sessionStartRef.current) / 60000);
    const delta = elapsedMins - lastLoggedMinuteRef.current;
    if (delta >= 1) {
      lastLoggedMinuteRef.current = elapsedMins;
      onRecordSession(delta, 1);
      onSaveProgress(book, chapterIndex, safePageIndex, overallProgress, delta);
    }
  }, [book, chapterIndex, safePageIndex, overallProgress, onRecordSession, onSaveProgress]);

  useEffect(() => {
    const id = window.setInterval(() => {
      flushMinutes();
    }, 60000);
    return () => {
      window.clearInterval(id);
    };
  }, [flushMinutes]);

  // Debounced progress save on chapter/page change
  useEffect(() => {
    if (progressTimerRef.current) {
      window.clearTimeout(progressTimerRef.current);
    }
    progressTimerRef.current = window.setTimeout(() => {
      onSaveProgress(book, chapterIndex, safePageIndex, overallProgress, 0);
    }, 1500);

    return () => {
      if (progressTimerRef.current) {
        window.clearTimeout(progressTimerRef.current);
      }
    };
  }, [book, chapterIndex, safePageIndex, overallProgress, onSaveProgress]);

  // Scroll to top when chapter changes
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [chapterIndex, safePageIndex, preferences.readerMode]);

  const handleClose = useCallback(() => {
    flushMinutes();
    const totalElapsedSeconds = (Date.now() - sessionStartRef.current) / 1000;
    const bonusMin = lastLoggedMinuteRef.current === 0 && totalElapsedSeconds >= 20 ? 1 : 0;
    if (bonusMin > 0) {
      onRecordSession(bonusMin, 1);
    }
    onSaveProgress(book, chapterIndex, safePageIndex, overallProgress, bonusMin);
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
    onClose();
  }, [
    flushMinutes,
    onRecordSession,
    onSaveProgress,
    book,
    chapterIndex,
    safePageIndex,
    overallProgress,
    onClose,
  ]);

  const goPrev = useCallback(() => {
    if (preferences.readerMode === 'paged' && safePageIndex > 0) {
      setPageIndex(safePageIndex - 1);
      return;
    }
    if (chapterIndex > 0) {
      setChapterIndex(chapterIndex - 1);
      setPageIndex(0);
    }
  }, [preferences.readerMode, safePageIndex, chapterIndex]);

  const goNext = useCallback(() => {
    if (preferences.readerMode === 'paged' && safePageIndex < pages.length - 1) {
      setPageIndex(safePageIndex + 1);
      return;
    }
    if (chapterIndex < book.chapters.length - 1) {
      setChapterIndex(chapterIndex + 1);
      setPageIndex(0);
    }
  }, [preferences.readerMode, safePageIndex, pages.length, chapterIndex, book.chapters.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) {
        return;
      }
      if (e.key === 'Escape') {
        if (selectedParagraph) setSelectedParagraph(null);
        else if (tocOpen) setTocOpen(false);
        else if (settingsOpen) setSettingsOpen(false);
        else handleClose();
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedParagraph, tocOpen, settingsOpen, handleClose, goNext, goPrev]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      void document
        .exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  };

  const handleSaveHighlight = () => {
    if (!selectedParagraph) return;
    onAddNote({
      book,
      chapterIndex,
      chapterTitle: chapter.title,
      paragraphIndex: selectedParagraph.index,
      quote: selectedParagraph.text,
      note: noteDraft,
      color: noteColor,
    });
    setSelectedParagraph(null);
    setNoteDraft('');
  };

  // Compute global paragraph offset for paged mode
  const pageParagraphOffset = useMemo(() => {
    if (preferences.readerMode !== 'paged') return 0;
    let offset = 0;
    for (let i = 0; i < safePageIndex; i++) {
      offset += pages[i]?.length || 0;
    }
    return offset;
  }, [preferences.readerMode, safePageIndex, pages]);

  const visibleParagraphs =
    preferences.readerMode === 'paged' ? pages[safePageIndex] || [] : paragraphs;

  const canGoPrev =
    chapterIndex > 0 || (preferences.readerMode === 'paged' && safePageIndex > 0);
  const canGoNext =
    chapterIndex < book.chapters.length - 1 ||
    (preferences.readerMode === 'paged' && safePageIndex < pages.length - 1);

  return (
    <div
      className={`fixed inset-0 z-40 flex flex-col transition-colors duration-200 ${theme.bg} ${theme.text}`}
    >
      {/* Top Reader Toolbar */}
      <header
        className={`flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4 md:px-6 ${theme.border}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${theme.buttonHover}`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Geri</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-serif text-sm font-semibold truncate">{book.title}</h1>
            <p className={`text-[11px] truncate tabular-nums ${theme.muted}`}>
              {chapter.title} · %{overallProgress}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSettingsOpen(false);
              setTocOpen((v) => !v);
            }}
            className={`rounded-lg p-2 cursor-pointer ${theme.buttonHover}`}
            aria-label="İçindekiler"
            title="İçindekiler ve Yer İmleri"
          >
            <List className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              onToggleBookmark(
                book,
                chapterIndex,
                chapter.title,
                (paragraphs[0] || '').slice(0, 140),
              )
            }
            className={`rounded-lg p-2 cursor-pointer ${theme.buttonHover} ${
              isChapterBookmarked ? 'text-[#1E3A5F]' : ''
            }`}
            aria-label={isChapterBookmarked ? 'Yer imini kaldır' : 'Yer imi ekle'}
            title={isChapterBookmarked ? 'Yer imini kaldır' : 'Yer imi ekle'}
          >
            <BookmarkIcon
              className="h-4 w-4"
              fill={isChapterBookmarked ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setTocOpen(false);
              setSettingsOpen((v) => !v);
            }}
            className={`rounded-lg p-2 cursor-pointer ${theme.buttonHover}`}
            aria-label="Okuma ayarları"
            title="Yazı tipi ve görünüm"
          >
            <Settings2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className={`hidden sm:inline-flex rounded-lg p-2 cursor-pointer ${theme.buttonHover}`}
            aria-label={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
            title={isFullscreen ? 'Tam ekrandan çık' : 'Tam ekran'}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Thin progress hairline */}
      <div className="h-[2px] w-full bg-black/5">
        <div
          className="h-full bg-[#1E3A5F] transition-all duration-300"
          style={{ width: `${overallProgress}%` }}
        />
      </div>

      {/* Main reading canvas */}
      <div ref={scrollContainerRef} className="relative flex-1 overflow-y-auto">
        <article
          className={`mx-auto px-6 md:px-10 py-12 md:py-16 ${WIDTH_CLASS[preferences.readerWidth]}`}
        >
          <div className="mb-10 space-y-2">
            <p className={`text-xs tabular-nums ${theme.muted}`}>
              Bölüm {chapterIndex + 1} / {book.chapters.length}
              {preferences.readerMode === 'paged'
                ? ` · Sayfa ${safePageIndex + 1}/${pages.length}`
                : ''}
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight leading-snug text-balance">
              {chapter.title}
            </h2>
            <p className={`text-[11px] ${theme.muted}`}>
              Vurgulamak veya not eklemek için herhangi bir paragrafa tıklayın
            </p>
          </div>

          <div
            className={`space-y-6 ${
              preferences.readerFont === 'serif' ? 'font-serif' : 'font-sans'
            }`}
            style={{
              fontSize: `${preferences.readerFontSize}px`,
              lineHeight: preferences.readerLineHeight,
            }}
          >
            {visibleParagraphs.map((para, idx) => {
              const globalIdx = pageParagraphOffset + idx;
              const existingNote = chapterNotesByParagraph.get(globalIdx);
              const isSelected = selectedParagraph?.index === globalIdx;
              const isPoetry = book.category === 'Şiir';

              return (
                <p
                  key={globalIdx}
                  onClick={() => {
                    setSelectedParagraph({ index: globalIdx, text: para });
                    setNoteDraft('');
                    setNoteColor(existingNote?.color || 'amber');
                  }}
                  className={`rounded-md px-2 py-1 -mx-2 cursor-pointer transition-colors ${
                    isPoetry ? 'whitespace-pre-line' : ''
                  } ${
                    existingNote
                      ? HIGHLIGHT_BG[preferences.readerTheme][existingNote.color]
                      : isSelected
                        ? HIGHLIGHT_BG[preferences.readerTheme].amber
                        : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                  }`}
                >
                  {para}
                </p>
              );
            })}
          </div>
        </article>
      </div>

      {/* Bottom chapter / page navigation bar */}
      <footer
        className={`flex h-14 shrink-0 items-center justify-between border-t px-4 md:px-8 ${theme.border}`}
      >
        <button
          type="button"
          onClick={goPrev}
          disabled={!canGoPrev}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${theme.buttonHover}`}
        >
          <ChevronLeft className="h-4 w-4" />
          Önceki
        </button>

        <span className={`font-mono text-xs tabular-nums ${theme.muted}`}>
          {preferences.readerMode === 'paged'
            ? `Sayfa ${safePageIndex + 1} / ${pages.length} · Bölüm ${chapterIndex + 1}`
            : `Bölüm ${chapterIndex + 1} / ${book.chapters.length}`}
        </span>

        <button
          type="button"
          onClick={goNext}
          disabled={!canGoNext}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${theme.buttonHover}`}
        >
          Sonraki
          <ChevronRight className="h-4 w-4" />
        </button>
      </footer>

      {/* Table of Contents & Bookmarks Drawer */}
      {tocOpen && (
        <aside
          className={`fixed right-0 top-14 bottom-14 z-50 w-full max-w-xs overflow-y-auto border-l p-5 shadow-lg ${theme.panel} ${theme.border}`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-current/10">
            <h3 className="font-serif text-base font-semibold">İçindekiler</h3>
            <button
              type="button"
              onClick={() => setTocOpen(false)}
              className={`rounded-md p-1.5 cursor-pointer ${theme.buttonHover}`}
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-1">
            {book.chapters.map((ch, idx) => {
              const active = idx === chapterIndex;
              const hasBm = bookBookmarks.some((b) => b.chapterIndex === idx);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setChapterIndex(idx);
                    setPageIndex(0);
                    setTocOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                    active ? 'bg-[#1E3A5F] text-white font-semibold' : theme.buttonHover
                  }`}
                >
                  <span className="truncate">{ch.title}</span>
                  {hasBm && (
                    <BookmarkIcon className="h-3.5 w-3.5 shrink-0 ml-2" fill="currentColor" />
                  )}
                </button>
              );
            })}
          </div>

          {bookBookmarks.length > 0 && (
            <div className="mt-8 pt-5 border-t border-current/10 space-y-3">
              <h4 className={`text-xs font-semibold ${theme.muted}`}>Yer İmleri</h4>
              <div className="space-y-2">
                {bookBookmarks.map((bm) => (
                  <button
                    key={bm.id}
                    type="button"
                    onClick={() => {
                      setChapterIndex(bm.chapterIndex);
                      setPageIndex(0);
                      setTocOpen(false);
                    }}
                    className={`block w-full rounded-lg p-2.5 text-left text-xs cursor-pointer ${theme.buttonHover}`}
                  >
                    <p className="font-semibold truncate">{bm.chapterTitle}</p>
                    {bm.excerpt && (
                      <p className={`mt-1 line-clamp-2 ${theme.muted}`}>{bm.excerpt}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Typography & Theme Settings Drawer */}
      {settingsOpen && (
        <aside
          className={`fixed right-0 top-14 z-50 w-full max-w-xs border-b border-l p-5 shadow-lg space-y-6 ${theme.panel} ${theme.border}`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-current/10">
            <h3 className="font-serif text-base font-semibold">Görünüm Ayarları</h3>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className={`rounded-md p-1.5 cursor-pointer ${theme.buttonHover}`}
              aria-label="Kapat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Theme */}
          <div className="space-y-2">
            <span className={`text-xs font-medium ${theme.muted}`}>Tema</span>
            <div className="grid grid-cols-3 gap-2">
              {(['paper', 'sepia', 'night'] as ReaderTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdatePreferences({ readerTheme: t })}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium cursor-pointer ${
                    preferences.readerTheme === t
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : `${theme.border} ${theme.buttonHover}`
                  }`}
                >
                  {THEME_STYLES[t].label}
                </button>
              ))}
            </div>
          </div>

          {/* Font family */}
          <div className="space-y-2">
            <span className={`text-xs font-medium ${theme.muted}`}>Yazı Tipi</span>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: 'serif', label: 'Tırnaklı (Lora)' },
                { id: 'sans', label: 'Düz (Sans)' },
              ] as Array<{ id: ReaderFont; label: string }>).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ readerFont: f.id })}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium cursor-pointer ${
                    f.id === 'serif' ? 'font-serif' : 'font-sans'
                  } ${
                    preferences.readerFont === f.id
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : `${theme.border} ${theme.buttonHover}`
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font size */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className={theme.muted}>Yazı Boyutu</span>
              <span className="font-mono tabular-nums">{preferences.readerFontSize} px</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({
                    readerFontSize: Math.max(
                      VALIDATION.FONT_MIN,
                      preferences.readerFontSize - 1,
                    ),
                  })
                }
                className={`flex-1 rounded-lg border py-1.5 text-sm font-medium cursor-pointer ${theme.border} ${theme.buttonHover}`}
              >
                A-
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdatePreferences({
                    readerFontSize: Math.min(
                      VALIDATION.FONT_MAX,
                      preferences.readerFontSize + 1,
                    ),
                  })
                }
                className={`flex-1 rounded-lg border py-1.5 text-sm font-medium cursor-pointer ${theme.border} ${theme.buttonHover}`}
              >
                A+
              </button>
            </div>
          </div>

          {/* Line height */}
          <div className="space-y-2">
            <span className={`text-xs font-medium ${theme.muted}`}>Satır Aralığı</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 1.5, label: 'Dar' },
                { val: 1.75, label: 'Normal' },
                { val: 2.0, label: 'Geniş' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => onUpdatePreferences({ readerLineHeight: opt.val })}
                  className={`rounded-lg border py-1.5 text-xs font-medium cursor-pointer ${
                    Math.abs(preferences.readerLineHeight - opt.val) < 0.08
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : `${theme.border} ${theme.buttonHover}`
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Page width */}
          <div className="space-y-2">
            <span className={`text-xs font-medium ${theme.muted}`}>Satır Genişliği</span>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'narrow', label: 'Dar' },
                { id: 'medium', label: 'Orta' },
                { id: 'wide', label: 'Geniş' },
              ] as Array<{ id: ReaderWidth; label: string }>).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ readerWidth: w.id })}
                  className={`rounded-lg border py-1.5 text-xs font-medium cursor-pointer ${
                    preferences.readerWidth === w.id
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : `${theme.border} ${theme.buttonHover}`
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Reading mode */}
          <div className="space-y-2">
            <span className={`text-xs font-medium ${theme.muted}`}>Okuma Modu</span>
            <div className="grid grid-cols-2 gap-2">
              {([
                { id: 'scroll', label: 'Kaydırma' },
                { id: 'paged', label: 'Sayfa' },
              ] as Array<{ id: ReaderMode; label: string }>).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onUpdatePreferences({ readerMode: m.id });
                    setPageIndex(0);
                  }}
                  className={`rounded-lg border py-1.5 text-xs font-medium cursor-pointer ${
                    preferences.readerMode === m.id
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                      : `${theme.border} ${theme.buttonHover}`
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      )}

      {/* Highlight & Note Modal for clicked paragraph */}
      {selectedParagraph && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-xl border border-[#E6E6E1] bg-white p-6 text-[#141413] shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold">Alıntı ve Not</h3>
              <button
                type="button"
                onClick={() => setSelectedParagraph(null)}
                className="rounded-md p-1.5 text-[#5C5C58] hover:bg-black/5 cursor-pointer"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <blockquote className="max-h-32 overflow-y-auto rounded-lg bg-[#F9F9F7] px-4 py-3 font-serif text-sm leading-relaxed text-[#3A3A36]">
              “{selectedParagraph.text.slice(0, VALIDATION.QUOTE_MAX)}”
            </blockquote>

            <div className="flex items-center gap-2">
              {(['amber', 'sage', 'cobalt'] as HighlightColor[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNoteColor(c)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    noteColor === c
                      ? 'border-[#141413] bg-[#141413] text-white'
                      : 'border-[#E6E6E1] bg-white text-[#5C5C58] hover:text-[#141413]'
                  }`}
                >
                  {HIGHLIGHT_LABELS[c]}
                </button>
              ))}
            </div>

            <textarea
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              rows={3}
              maxLength={VALIDATION.NOTE_MAX}
              placeholder="İsteğe bağlı kişisel notunuz..."
              className="w-full rounded-lg border border-[#E6E6E1] bg-[#F9F9F7] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#1E3A5F] focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedParagraph(null)}
                className="rounded-lg px-4 py-2 text-xs font-medium text-[#5C5C58] hover:text-[#141413] cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={handleSaveHighlight}
                className="rounded-lg bg-[#141413] px-5 py-2 text-xs font-medium text-white hover:bg-[#2A2A27] cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
