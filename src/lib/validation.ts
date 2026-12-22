/**
 * Validation constants synchronized verbatim with firebase-blueprint.json
 * and DRAFT_firestore.rules.
 */
export const VALIDATION = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 128,
  DATE_KEY_REGEX: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  HEX_COLOR_REGEX: /^#[0-9a-fA-F]{6}$/,
  TITLE_MAX: 160,
  AUTHOR_MAX: 120,
  SUMMARY_MAX: 600,
  CHAPTER_TITLE_MAX: 160,
  CHAPTER_CONTENT_MAX: 60000,
  EXCERPT_MAX: 300,
  QUOTE_MAX: 1500,
  NOTE_MAX: 2000,
  GOAL_MIN: 5,
  GOAL_MAX: 360,
  FONT_MIN: 14,
  FONT_MAX: 26,
  LINE_HEIGHT_MIN: 1.4,
  LINE_HEIGHT_MAX: 2.1,
  CHAPTERS_MAX: 100,
} as const;

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, VALIDATION.ID_MAX);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLastNDaysKeys(days: number): Array<{ dateKey: string; label: string }> {
  const result: Array<{ dateKey: string; label: string }> = [];
  const dayNames = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    result.push({
      dateKey: getTodayDateKey(d),
      label: dayNames[d.getDay()],
    });
  }
  return result;
}

export function splitIntoParagraphs(content: string): string[] {
  return content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export function paginateParagraphs(paragraphs: string[], targetCharsPerPage = 1150): string[][] {
  if (paragraphs.length === 0) return [['']];
  const pages: string[][] = [];
  let currentPage: string[] = [];
  let currentLen = 0;

  for (const para of paragraphs) {
    if (currentPage.length > 0 && currentLen + para.length > targetCharsPerPage) {
      pages.push(currentPage);
      currentPage = [];
      currentLen = 0;
    }
    currentPage.push(para);
    currentLen += para.length + 20;
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }
  return pages;
}

export function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 190));
}

export function formatRelativeDate(ms: number): string {
  if (!ms) return '';
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Az önce';
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} gün önce`;
  return new Date(ms).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
