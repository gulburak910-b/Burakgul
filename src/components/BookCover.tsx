import { useState } from 'react';
import { type Book } from '../types';

interface BookCoverProps {
  book: Book;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BookCover({ book, className = '', size = 'md' }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(book.coverImage && !imgFailed);

  const titleClasses =
    size === 'sm'
      ? 'text-xs leading-snug'
      : size === 'lg'
        ? 'text-xl md:text-2xl leading-tight'
        : 'text-base leading-snug';

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-black/10 bg-[#ECECE7] ${className}`}
    >
      {showImage ? (
        <img
          src={book.coverImage}
          alt={`${book.title} — ${book.author}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col justify-between p-4 md:p-5 text-white"
          style={{ backgroundColor: book.coverAccent || '#1E3A5F' }}
        >
          {/* Minimalist clothbound spine rule */}
          <div className="flex items-center justify-between text-[10px] tracking-wide text-white/70">
            <span className="truncate">{book.category}</span>
            <span className="tabular-nums">{book.year}</span>
          </div>

          <div className="my-auto space-y-2">
            <div className="h-px w-8 bg-white/40" aria-hidden="true" />
            <h3 className={`font-serif font-semibold tracking-tight text-balance ${titleClasses}`}>
              {book.title}
            </h3>
          </div>

          <div className="text-[11px] font-medium text-white/80 truncate">{book.author}</div>
        </div>
      )}
    </div>
  );
}
