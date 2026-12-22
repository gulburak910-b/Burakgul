import { useState } from 'react';
import { Plus, Trash2, Upload, X } from 'lucide-react';
import { ALL_COVER_ACCENTS } from '../data/catalog';
import { type AddCustomBookInput } from '../hooks/useSahifeStore';
import { VALIDATION } from '../lib/validation';
import { type BookCategory } from '../types';

interface AddBookModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: AddCustomBookInput) => Promise<void>;
}

const CATEGORIES: BookCategory[] = ['Roman', 'Öykü', 'Deneme', 'Şiir'];

export function AddBookModal({ open, onClose, onCreate }: AddBookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<BookCategory>('Roman');
  const [summary, setSummary] = useState('');
  const [coverAccent, setCoverAccent] = useState(ALL_COVER_ACCENTS[0]);
  const [chapters, setChapters] = useState<Array<{ title: string; content: string }>>([
    { title: 'Bölüm 1', content: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const reset = () => {
    setTitle('');
    setAuthor('');
    setCategory('Roman');
    setSummary('');
    setCoverAccent(ALL_COVER_ACCENTS[0]);
    setChapters([{ title: 'Bölüm 1', content: '' }]);
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (!title.trim()) {
        const cleanName = file.name.replace(/\.(txt|md)$/i, '').replace(/[-_]+/g, ' ').trim();
        setTitle(cleanName.slice(0, VALIDATION.TITLE_MAX));
      }
      // Split by markdown H1/H2 headings if present, otherwise single chapter
      const sections = text
        .split(/\n(?=#{1,2}\s+)/)
        .map((s) => s.trim())
        .filter(Boolean);

      if (sections.length > 1) {
        const parsed = sections.slice(0, 20).map((sec, idx) => {
          const lines = sec.split('\n');
          const first = lines[0].replace(/^#{1,2}\s+/, '').trim();
          const body = lines.slice(1).join('\n').trim() || sec;
          return {
            title: first.slice(0, VALIDATION.CHAPTER_TITLE_MAX) || `Bölüm ${idx + 1}`,
            content: body.slice(0, VALIDATION.CHAPTER_CONTENT_MAX),
          };
        });
        setChapters(parsed);
      } else {
        setChapters([
          {
            title: 'Bölüm 1',
            content: text.trim().slice(0, VALIDATION.CHAPTER_CONTENT_MAX),
          },
        ]);
      }
      setError(null);
    } catch {
      setError('Dosya okunamadı. Lütfen UTF-8 .txt veya .md dosyası seçin.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Lütfen bir kitap adı girin.');
      return;
    }
    const validChapters = chapters.filter((c) => c.content.trim().length > 0);
    if (validChapters.length === 0) {
      setError('En az bir bölüm metni eklemelisiniz.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreate({
        title,
        author: author || 'Kişisel Not',
        category,
        summary: summary || 'Kütüphaneye eklenen kişisel okuma metni.',
        coverAccent,
        chapters: validChapters,
      });
      handleClose();
    } catch {
      setError('Kitap kaydedilirken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-book-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#E6E6E1] bg-white p-6 md:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-[#ECECE7]">
          <div className="space-y-1">
            <h2
              id="add-book-title"
              className="font-serif text-2xl font-semibold tracking-tight text-[#141413]"
            >
              Yeni Kitap Ekle
            </h2>
            <p className="text-xs text-[#5C5C58]">
              Metin yapıştırın veya bilgisayarınızdan bir .txt / .md dosyası içe aktarın
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-[#5C5C58] hover:bg-black/5 hover:text-[#141413] cursor-pointer"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* File import */}
          <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#CBCBC4] bg-[#F9F9F7] px-4 py-3 text-xs font-medium text-[#141413] hover:bg-[#F2F2ED] cursor-pointer transition-colors">
            <Upload className="h-4 w-4 text-[#5C5C58]" />
            Dosyadan İçe Aktar (.txt veya .md)
            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              onChange={handleFileImport}
              className="hidden"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="book-title" className="text-xs font-medium text-[#141413]">
                Kitap Adı
              </label>
              <input
                id="book-title"
                type="text"
                maxLength={VALIDATION.TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Kış Günlüğü"
                className="w-full rounded-lg border border-[#E6E6E1] px-3.5 py-2 text-sm text-[#141413] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="book-author" className="text-xs font-medium text-[#141413]">
                Yazar
              </label>
              <input
                id="book-author"
                type="text"
                maxLength={VALIDATION.AUTHOR_MAX}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Yazar adı"
                className="w-full rounded-lg border border-[#E6E6E1] px-3.5 py-2 text-sm text-[#141413] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="book-category" className="text-xs font-medium text-[#141413]">
                Tür
              </label>
              <select
                id="book-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full rounded-lg border border-[#E6E6E1] bg-white px-3.5 py-2 text-sm text-[#141413]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#141413]">Kapak Rengi</span>
              <div className="flex items-center gap-2 py-1.5">
                {ALL_COVER_ACCENTS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setCoverAccent(hex)}
                    aria-label={`Kapak rengi ${hex}`}
                    className={`h-7 w-7 rounded-md cursor-pointer transition-transform ${
                      coverAccent === hex
                        ? 'ring-2 ring-offset-2 ring-[#141413] scale-105'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="book-summary" className="text-xs font-medium text-[#141413]">
              Kısa Özet
            </label>
            <input
              id="book-summary"
              type="text"
              maxLength={VALIDATION.SUMMARY_MAX}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="İsteğe bağlı kısa açıklama"
              className="w-full rounded-lg border border-[#E6E6E1] px-3.5 py-2 text-sm text-[#141413] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          {/* Chapters */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#141413]">
                Bölümler ({chapters.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setChapters((prev) => [
                    ...prev,
                    { title: `Bölüm ${prev.length + 1}`, content: '' },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Bölüm Ekle
              </button>
            </div>

            {chapters.map((ch, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[#E6E6E1] bg-[#F9F9F7] p-4 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={VALIDATION.CHAPTER_TITLE_MAX}
                    value={ch.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setChapters((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, title: val } : item)),
                      );
                    }}
                    placeholder={`Bölüm ${idx + 1} başlığı`}
                    className="flex-1 rounded-md border border-[#E6E6E1] bg-white px-3 py-1.5 text-xs font-medium text-[#141413]"
                  />
                  {chapters.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setChapters((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded-md p-1.5 text-[#7A7A75] hover:text-[#991B1B] cursor-pointer"
                      aria-label="Bölümü kaldır"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <textarea
                  rows={5}
                  maxLength={VALIDATION.CHAPTER_CONTENT_MAX}
                  value={ch.content}
                  onChange={(e) => {
                    const val = e.target.value;
                    setChapters((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, content: val } : item)),
                    );
                  }}
                  placeholder="Bölüm metnini buraya yapıştırın. Paragrafları bir boş satırla ayırabilirsiniz."
                  className="w-full rounded-md border border-[#E6E6E1] bg-white px-3 py-2 text-sm leading-relaxed text-[#141413] focus:border-[#1E3A5F] focus:outline-none"
                />
              </div>
            ))}
          </div>

          {error && <p className="text-xs font-medium text-[#991B1B]">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#ECECE7]">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-[#5C5C58] hover:text-[#141413] cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#141413] px-5 py-2 text-sm font-medium text-white hover:bg-[#2A2A27] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Kaydediliyor...' : 'Kütüphaneye Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
