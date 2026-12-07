import type { BookDto } from '../types/library';

export function resolveBookCoverUrl(book: Pick<BookDto, 'id' | 'title' | 'categoryName' | 'coverImageUrl'>): string {
  if (book.coverImageUrl) return book.coverImageUrl;

  const t = book.title.toLowerCase();
  if (t.includes('clean') || t.includes('pattern') || t.includes('architecture')) {
    return '/assets/covers/clean-architecture.jpg';
  }
  if (t.includes('data-intensive') || t.includes('designing data')) {
    return '/assets/covers/ddia.jpg';
  }
  if (t.includes('fikir') || t.includes('oromay') || book.categoryName.toLowerCase().includes('ethiopian')) {
    return '/assets/covers/ethiopian-classic.jpg';
  }
  if (t.includes('everyday things') || book.categoryName.toLowerCase().includes('design')) {
    return '/assets/covers/design-things.jpg';
  }
  if (t.includes('cosmos') || book.categoryName.toLowerCase().includes('science')) {
    return '/assets/covers/cosmos.jpg';
  }
  if (t.includes('sapiens') || book.categoryName.toLowerCase().includes('history')) {
    return '/assets/covers/sapiens.jpg';
  }

  const fallbacks = [
    '/assets/covers/clean-architecture.jpg',
    '/assets/covers/ddia.jpg',
    '/assets/covers/ethiopian-classic.jpg',
    '/assets/covers/design-things.jpg',
    '/assets/covers/cosmos.jpg',
    '/assets/covers/sapiens.jpg',
  ];
  return fallbacks[book.id % fallbacks.length];
}
