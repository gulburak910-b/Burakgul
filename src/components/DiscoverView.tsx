import { useMemo, useState } from 'react';
import { BookOpen, BookmarkCheck, Plus, Search } from 'lucide-react';
import { HERO_READING_DESK } from '../data/catalog';
import {
  type Book,
  type BookCategory,
  CATEGORY_LABELS,
  type LibraryEntry,
  SHELF_LABELS,
  type ShelfStatus,
} from '../types';
import { BookCover } from './BookCover';

interface DiscoverViewProps {
  books: Book[];
  libraryMap: Record<string, LibraryEntry>;
  totalNotesCount: number;
  todayMinutes: number;
  dailyGoalMinutes: number;
  isSignedIn: boolean;
  onOpenBook: (book: Book, chapterIndex?: number) => void;
  onSetShelfStatus: (book: Book, status: ShelfStatus) => void;
  onOpenAddBook: () => void;
  onSignIn: () => void;
}

export function DiscoverView({
  books,
  libraryMap,
  totalNotesCount,
  todayMinutes,
  dailyGoalMinutes,
  isSignedIn,
  onOpenBook,
  onSetShelfStatus,
  onOpenAddBook,
  onSignIn,
}: DiscoverViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Tümü' | BookCategory | 'Kişisel'>(
    'Tümü',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Pick the most recently active reading book, or the first curated classic
  const featuredBook = useMemo(() => {
    const activeEntries = Object.values(libraryMap).filter((e) => e.status === 'reading');
    if (activeEntries.length > 0) {
      const found = books.find((b) => b.id === activeEntries[0].bookId);
      if (found) return found;
    }
    return books[0];
  }, [books, libraryMap]);

  const featuredEntry = featuredBook ? libraryMap[featuredBook.id] : undefined;

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return books.filter((book) => {
      if (selectedCategory === 'Kişisel' && !book.isCustom) return false;
      if (
        selectedCategory !== 'Tümü' &&
        selectedCategory !== 'Kişisel' &&
        book.category !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      return (
        book.title.toLocaleLowerCase('tr').includes(q) ||
        book.author.toLocaleLowerCase('tr').includes(q) ||
        book.summary.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [books, selectedCategory, searchQuery]);

  const completedCount = useMemo(
    () => Object.values(libraryMap).filter((e) => e.status === 'finished').length,
    [libraryMap],
  );
  const readingCount = useMemo(
    () => Object.values(libraryMap).filter((e) => e.status === 'reading').length,
    [libraryMap],
  );

  return (
    <div className="mx-auto max-w-6xl px-6 md:px-10 py-10 md:py-14 space-y-14">
      {/* Split-Screen Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
          <div className="space-y-5">
            <p className="text-xs font-medium text-[#5C5C58] tracking-wide">
              {featuredEntry?.status === 'reading' ? 'Okumaya devam et' : 'Seçkin okuma köşesi'}
            </p>
            <h1 className="font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
              {featuredBook
                ? featuredBook.title
                : 'Sessiz ve odaklanmış bir okuma deneyimi'}
            </h1>
            <p className="text-[15px] md:text-base leading-[1.7] text-[#5C5C58] max-w-xl">
              {featuredBook?.summary ||
                'Kütüphanenizi düzenleyin, dikkat dağıtmadan okuyun, altını çizdiğiniz satırları ve notlarınızı tek bir yerde saklayın.'}
            </p>
            {featuredBook && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5C58]">
                <span className="font-medium text-[#141413]">{featuredBook.author}</span>
                <span aria-hidden="true">·</span>
                <span>{featuredBook.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{featuredBook.chapters.length} bölüm</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{featuredBook.estimatedMinutes} dk okuma</span>
                {featuredEntry && featuredEntry.progressPercent > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#1E3A5F]">
                      %{featuredEntry.progressPercent}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {featuredBook && (
              <button
                type="button"
                onClick={() => onOpenBook(featuredBook, featuredEntry?.currentChapter || 0)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2A2A27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                {featuredEntry && featuredEntry.progressPercent > 0
                  ? 'Okumaya Devam Et'
                  : 'Okumaya Başla'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddBook}
              className="inline-flex items-center gap-2 rounded-lg border border-[#D4D4CE] bg-white px-5 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#F2F2ED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Kendi Kitabını Ekle
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[280px] lg:min-h-[380px] overflow-hidden rounded-xl border border-[#E6E6E1] bg-[#EAEAE4]">
          {!heroImgFailed ? (
            <img
              src={HERO_READING_DESK}
              alt="Boğaz manzaralı sakin okuma masası ve açık kitap"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#EAEAE4] p-8 text-center font-serif text-lg text-[#5C5C58]">
              Sahife — Okuma Köşesi
            </div>
          )}
        </div>
      </section>

      {/* Full-width 4-column Reading Metrics Strip (below Hero Split) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E6E6E1] divide-y lg:divide-y-0 lg:divide-x divide-[#E6E6E1]">
        <div className="py-5 pr-6 lg:px-6 lg:pl-0">
          <p className="text-xs text-[#5C5C58]">Bugünkü Okuma</p>
          <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#141413] tabular-nums">
            {todayMinutes} / {dailyGoalMinutes} dk
          </p>
        </div>
        <div className="py-5 pl-6 lg:px-6">
          <p className="text-xs text-[#5C5C58]">Devam Eden</p>
          <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#141413] tabular-nums">
            {readingCount} kitap
          </p>
        </div>
        <div className="py-5 pr-6 lg:px-6">
          <p className="text-xs text-[#5C5C58]">Tamamlanan</p>
          <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#141413] tabular-nums">
            {completedCount} kitap
          </p>
        </div>
        <div className="py-5 pl-6 lg:px-6 lg:pr-0">
          <p className="text-xs text-[#5C5C58]">Kayıtlı Alıntı</p>
          <p className="mt-1 font-mono text-2xl font-medium tracking-tight text-[#141413] tabular-nums">
            {totalNotesCount} not
          </p>
        </div>
      </section>

      {/* Subtle sync notice for signed-out users */}
      {!isSignedIn && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#E6E6E1] bg-white rounded-xl px-6 py-4">
          <p className="text-sm text-[#5C5C58]">
            İlerlemeniz ve notlarınız şu anda bu tarayıcıda saklanıyor. Cihazlar arasında
            eşitlemek için Google hesabınızla giriş yapın.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="text-sm font-semibold text-[#1E3A5F] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            Google ile Giriş Yap
          </button>
        </div>
      )}

      {/* Curated Catalog Section */}
      <section className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl md:text-3xl font-semibold tracking-tight text-[#141413]">
              Okuma Koleksiyonu
            </h2>
            <p className="text-sm text-[#5C5C58]">
              Seçkin Türkçe eserler ve kütüphanenize eklediğiniz kişisel metinler
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7A75]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Kitap veya yazar ara..."
              className="w-full rounded-lg border border-[#E6E6E1] bg-white py-2 pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#8E8E88] hover:border-[#CBCBC4] focus:border-[#1E3A5F] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Category Filter Tabs (interactive buttons) */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEFEA] rounded-lg w-fit max-w-full overflow-x-auto">
          {CATEGORY_LABELS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                    : 'text-[#5C5C58] hover:text-[#141413]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Book Grid */}
        {filteredBooks.length === 0 ? (
          <div className="rounded-xl border border-[#E6E6E1] bg-white px-6 py-16 text-center space-y-3">
            <p className="font-serif text-lg text-[#141413]">Eşleşen kitap bulunamadı</p>
            <p className="text-sm text-[#5C5C58]">
              Farklı bir kategori seçin veya kendi kitabınızı kütüphanenize ekleyin.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Tümü');
                  setSearchQuery('');
                }}
                className="text-sm font-medium text-[#1E3A5F] hover:underline cursor-pointer"
              >
                Filtreleri Temizle
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredBooks.map((book) => {
              const entry = libraryMap[book.id];
              return (
                <article key={book.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book, entry?.currentChapter || 0)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <BookCover book={book} />
                  </button>

                  <div className="mt-4 flex flex-1 flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenBook(book, entry?.currentChapter || 0)}
                        className="text-left cursor-pointer"
                      >
                        <h3 className="font-serif text-lg font-semibold leading-snug text-[#141413] group-hover:text-[#1E3A5F] transition-colors">
                          {book.title}
                        </h3>
                      </button>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C5C58]">
                        <span>{book.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{book.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{book.estimatedMinutes} dk</span>
                        {entry && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#1E3A5F]">
                              {SHELF_LABELS[entry.status]}
                            </span>
                          </>
                        )}
                      </div>

                      <p className="text-[13px] leading-relaxed text-[#5C5C58] line-clamp-2">
                        {book.summary}
                      </p>
                    </div>

                    <div className="space-y-3 pt-1">
                      {entry && entry.progressPercent > 0 && (
                        <div className="space-y-1">
                          <div className="h-1 w-full overflow-hidden rounded-full bg-[#E6E6E1]">
                            <div
                              className="h-full bg-[#1E3A5F] transition-transform duration-300 origin-left"
                              style={{ width: `${entry.progressPercent}%` }}
                            />
                          </div>
                          <p className="font-mono text-[11px] text-[#5C5C58] tabular-nums">
                            %{entry.progressPercent} tamamlandı · Bölüm{' '}
                            {entry.currentChapter + 1}/{book.chapters.length}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-[#ECECE7]">
                        <button
                          type="button"
                          onClick={() => onOpenBook(book, entry?.currentChapter || 0)}
                          className="text-xs font-semibold text-[#141413] hover:text-[#1E3A5F] transition-colors cursor-pointer"
                        >
                          {entry && entry.progressPercent > 0 ? 'Devam Et' : 'Oku'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onSetShelfStatus(
                              book,
                              entry?.status === 'want' ? 'reading' : 'want',
                            )
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5C58] hover:text-[#141413] transition-colors cursor-pointer"
                        >
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          {entry?.status === 'want' ? 'Listede' : 'Rafıma Ekle'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
