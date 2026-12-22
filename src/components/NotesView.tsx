import { useMemo, useState } from 'react';
import { Download, ExternalLink, Pencil, Search, Trash2 } from 'lucide-react';
import { formatRelativeDate } from '../lib/validation';
import {
  type Book,
  HIGHLIGHT_LABELS,
  type HighlightColor,
  type ReadingNote,
} from '../types';

interface NotesViewProps {
  notes: ReadingNote[];
  books: Book[];
  onOpenBookAtChapter: (bookId: string, chapterIndex: number) => void;
  onUpdateNote: (noteId: string, noteText: string, color: HighlightColor) => void;
  onDeleteNote: (noteId: string) => void;
}

const COLOR_SWATCH: Record<HighlightColor, string> = {
  amber: 'bg-[#FBF3D5] text-[#6B5000]',
  sage: 'bg-[#E5F0E7] text-[#285033]',
  cobalt: 'bg-[#E6EEF6] text-[#1E3A5F]',
};

export function NotesView({
  notes,
  books,
  onOpenBookAtChapter,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('all');
  const [selectedColor, setSelectedColor] = useState<'all' | HighlightColor>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [draftColor, setDraftColor] = useState<HighlightColor>('amber');

  const bookOptions = useMemo(() => {
    const ids = new Set(notes.map((n) => n.bookId));
    return books.filter((b) => ids.has(b.id));
  }, [notes, books]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr');
    return notes.filter((n) => {
      if (selectedBookId !== 'all' && n.bookId !== selectedBookId) return false;
      if (selectedColor !== 'all' && n.color !== selectedColor) return false;
      if (!q) return true;
      return (
        n.quote.toLocaleLowerCase('tr').includes(q) ||
        n.note.toLocaleLowerCase('tr').includes(q) ||
        n.bookTitle.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [notes, searchQuery, selectedBookId, selectedColor]);

  const startEdit = (note: ReadingNote) => {
    setEditingId(note.id);
    setDraftNote(note.note);
    setDraftColor(note.color);
  };

  const saveEdit = () => {
    if (!editingId) return;
    onUpdateNote(editingId, draftNote, draftColor);
    setEditingId(null);
  };

  const exportMarkdown = () => {
    if (notes.length === 0) return;
    const lines: string[] = ['# Sahife — Alıntılarım ve Notlarım', ''];
    for (const n of notes) {
      lines.push(`## ${n.bookTitle} — ${n.bookAuthor}`);
      lines.push(`*${n.chapterTitle}*`);
      lines.push('');
      lines.push(`> ${n.quote}`);
      if (n.note) {
        lines.push('');
        lines.push(`Not: ${n.note}`);
      }
      lines.push('');
      lines.push('---');
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sahife-notlarim.md';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-5xl px-6 md:px-10 py-10 md:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-[#141413]">
            Notlarım ve Alıntılar
          </h1>
          <p className="text-sm text-[#5C5C58]">
            Okurken işaretlediğiniz satırlar ve üzerine düştüğünüz kişisel notlar
          </p>
        </div>

        <button
          type="button"
          onClick={exportMarkdown}
          disabled={notes.length === 0}
          className="inline-flex items-center gap-2 rounded-lg border border-[#D4D4CE] bg-white px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F2F2ED] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5" />
          Markdown İndir
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A7A75]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Alıntı veya not içinde ara..."
            className="w-full rounded-lg border border-[#E6E6E1] bg-white py-2 pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#8E8E88] focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>

        <select
          value={selectedBookId}
          onChange={(e) => setSelectedBookId(e.target.value)}
          aria-label="Kitaba göre filtrele"
          className="rounded-lg border border-[#E6E6E1] bg-white px-3 py-2 text-xs font-medium text-[#141413] cursor-pointer"
        >
          <option value="all">Tüm kitaplar</option>
          {bookOptions.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>

        <select
          value={selectedColor}
          onChange={(e) => setSelectedColor(e.target.value as 'all' | HighlightColor)}
          aria-label="Vurgu rengine göre filtrele"
          className="rounded-lg border border-[#E6E6E1] bg-white px-3 py-2 text-xs font-medium text-[#141413] cursor-pointer"
        >
          <option value="all">Tüm vurgular</option>
          <option value="amber">{HIGHLIGHT_LABELS.amber}</option>
          <option value="sage">{HIGHLIGHT_LABELS.sage}</option>
          <option value="cobalt">{HIGHLIGHT_LABELS.cobalt}</option>
        </select>
      </div>

      {filteredNotes.length === 0 ? (
        <div className="rounded-xl border border-[#E6E6E1] bg-white px-6 py-20 text-center space-y-2">
          <h2 className="font-serif text-xl font-medium text-[#141413]">
            Henüz kayıtlı alıntı yok
          </h2>
          <p className="text-sm text-[#5C5C58] max-w-md mx-auto">
            Bir kitabı açıp herhangi bir paragrafa tıklayarak alıntı vurgulayabilir ve kişisel
            notunuzu ekleyebilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredNotes.map((n) => {
            const isEditing = editingId === n.id;
            return (
              <article
                key={n.id}
                className="rounded-xl border border-[#E6E6E1] bg-white p-6 md:p-7 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C5C58]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#141413]">{n.bookTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{n.chapterTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{HIGHLIGHT_LABELS[n.color]}</span>
                    {n.createdAtMs > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{formatRelativeDate(n.createdAtMs)}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenBookAtChapter(n.bookId, n.chapterIndex)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#5C5C58] hover:bg-black/5 hover:text-[#141413] cursor-pointer"
                      title="Kitapta aç"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Git
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(n)}
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-[#5C5C58] hover:bg-black/5 hover:text-[#141413] cursor-pointer"
                      aria-label="Notu düzenle"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-[#7A7A75] hover:bg-black/5 hover:text-[#991B1B] cursor-pointer"
                      aria-label="Notu sil"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <blockquote
                  className={`rounded-lg px-4 py-3 font-serif text-[16px] leading-[1.7] ${COLOR_SWATCH[n.color]}`}
                >
                  “{n.quote}”
                </blockquote>

                {isEditing ? (
                  <div className="space-y-3 pt-1">
                    <textarea
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder="Bu alıntı üzerine notunuz..."
                      className="w-full rounded-lg border border-[#D4D4CE] bg-[#F9F9F7] px-3.5 py-2.5 text-sm text-[#141413] focus:border-[#1E3A5F] focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {(['amber', 'sage', 'cobalt'] as HighlightColor[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setDraftColor(c)}
                            className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer border ${
                              draftColor === c
                                ? 'border-[#141413] bg-[#141413] text-white'
                                : 'border-[#E6E6E1] bg-white text-[#5C5C58]'
                            }`}
                          >
                            {HIGHLIGHT_LABELS[c]}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-[#5C5C58] hover:text-[#141413] cursor-pointer"
                        >
                          Vazgeç
                        </button>
                        <button
                          type="button"
                          onClick={saveEdit}
                          className="rounded-lg bg-[#141413] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#2A2A27] cursor-pointer"
                        >
                          Kaydet
                        </button>
                      </div>
                    </div>
                  </div>
                ) : n.note ? (
                  <p className="text-sm leading-relaxed text-[#3A3A36]">{n.note}</p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
