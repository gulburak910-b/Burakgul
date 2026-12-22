import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  type Book,
  type LibraryEntry,
  SHELF_LABELS,
  type ShelfStatus,
} from '../types';
import { BookCover } from './BookCover';

interface LibraryViewProps {
  books: Book[];
  libraryMap: Record<string, LibraryEntry>;
  onOpenBook: (book: Book, chapterIndex?: number) => void;
  onSetShelfStatus: (book: Book, status: ShelfStatus) => void;
  onRemoveFromLibrary: (bookId: string) => void;
  onDeleteCustomBook: (book: Book) => void;
  onOpenAddBook: () => void;
}

const SHELF_FILTERS: Array<'all' | ShelfStatus> = ['all', 'reading', 'want', 'finished'];

export function LibraryView({
  books,
  libraryMap,
  onOpenBook,
  onSetShelfStatus,
  onRemoveFromLibrary,
  onDeleteCustomBook,
  onOpenAddBook,
}: LibraryViewProps) {
  const [filter, setFilter] = useState<'all' | ShelfStatus>('all');

  const libraryItems = useMemo(() => {
    return books
      .filter((book) => Boolean(libraryMap[book.id] || book.isCustom))
      .map((book) => ({
        book,
        entry: libraryMap[book.id],
      }))
      .filter(({ entry }) => {
        if (filter === 'all') return true;
        return (entry?.status || 'want') === filter;
      });
  }, [books, libraryMap, filter]);

  const counts = useMemo(() => {
    const items = books.filter((b) => Boolean(libraryMap[b.id] || b.isCustom));
    return {
      all: items.length,
      reading: items.filter((b) => libraryMap[b.id]?.status === 'reading').length,
      want: items.filter((b) => (libraryMap[b.id]?.status || 'want') === 'want').length,
      finished: items.filter((b) => libraryMap[b.id]?.status === 'finished').length,
    };
  }, [books, libraryMap]);

  return (
    <div className="mx-auto max-w-6xl px-6 md:px-10 py-10 md:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
            Kütüphanem
          </h1>
          <p className="text-sm text-[#5C5C58]">
            Okuduğunuz, planladığınız ve tamamladığınız tüm kitaplar
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddBook}
          className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2A2A27] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Yeni Kitap Ekle
        </button>
      </div>

      {/* Shelf Filter Control */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFEFEA] rounded-lg w-fit">
        {SHELF_FILTERS.map((key) => {
          const active = filter === key;
          const label = key === 'all' ? 'Tümü' : SHELF_LABELS[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-white text-[#141413] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                  : 'text-[#5C5C58] hover:text-[#141413]'
              }`}
            >
              {label} <span className="font-mono tabular-nums opacity-70">({counts[key]})</span>
            </button>
          );
        })}
      </div>

      {libraryItems.length === 0 ? (
        <div className="rounded-xl border border-[#E6E6E1] bg-white px-6 py-20 text-center space-y-4">
          <h2 className="font-serif text-xl font-medium text-[#141413]">
            Bu rafta henüz kitap yok
          </h2>
          <p className="text-sm text-[#5C5C58] max-w-md mx-auto">
            Koleksiyondan bir kitap seçip okumaya başlayabilir veya bilgisayarınızdaki bir
            metin dosyasını kütüphanenize ekleyebilirsiniz.
          </p>
          <button
            type="button"
            onClick={onOpenAddBook}
            className="inline-flex items-center gap-2 rounded-lg border border-[#D4D4CE] bg-white px-5 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#F2F2ED] transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Kitap Ekle
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E6E6E1] border-y border-[#E6E6E1]">
          {libraryItems.map(({ book, entry }) => {
            const status: ShelfStatus = entry?.status || 'want';
            const progress = entry?.progressPercent || 0;
            const currentChapter = entry?.currentChapter || 0;

            return (
              <div
                key={book.id}
                className="flex flex-col sm:flex-row sm:items-center gap-6 py-6"
              >
                <button
                  type="button"
                  onClick={() => onOpenBook(book, currentChapter)}
                  className="w-20 sm:w-24 shrink-0 group cursor-pointer"
                >
                  <BookCover book={book} size="sm" />
                </button>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => onOpenBook(book, currentChapter)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-serif text-xl font-semibold text-[#141413] hover:text-[#1E3A5F] transition-colors truncate">
                        {book.title}
                      </h3>
                    </button>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5C58]">
                      <span>{book.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{book.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{book.chapters.length} bölüm</span>
                      {book.isCustom && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#1E3A5F]">Kişisel kitap</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="max-w-md space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E6E1]">
                      <div
                        className="h-full bg-[#1E3A5F] transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="font-mono text-[11px] text-[#5C5C58] tabular-nums">
                      %{progress} · Bölüm {currentChapter + 1}/{book.chapters.length}
                      {entry && entry.totalMinutesRead > 0
                        ? ` · ${entry.totalMinutesRead} dk okundu`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <select
                    value={status}
                    onChange={(e) => onSetShelfStatus(book, e.target.value as ShelfStatus)}
                    aria-label={`${book.title} raf durumu`}
                    className="rounded-lg border border-[#E6E6E1] bg-white px-3 py-2 text-xs font-medium text-[#141413] cursor-pointer hover:border-[#C5C5BD]"
                  >
                    <option value="reading">Okuyor</option>
                    <option value="want">Okunacak</option>
                    <option value="finished">Tamamlandı</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onOpenBook(book, currentChapter)}
                    className="rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white hover:bg-[#2A2A27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {progress > 0 && progress < 100 ? 'Devam Et' : 'Aç'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      book.isCustom ? onDeleteCustomBook(book) : onRemoveFromLibrary(book.id)
                    }
                    className="inline-flex items-center justify-center rounded-lg p-2 text-[#7A7A75] hover:bg-black/5 hover:text-[#991B1B] transition-colors cursor-pointer"
                    aria-label={book.isCustom ? 'Kitabı sil' : 'Raftan kaldır'}
                    title={book.isCustom ? 'Kitabı sil' : 'Raftan kaldır'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
