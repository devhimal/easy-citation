import type { Citation } from '../database/db';

// This is a very basic BibTeX parser.
// A more robust solution would use a dedicated library.
export function parseBibtex(bibtex: string): Partial<Citation> {
  const citation: Partial<Citation> = { bibtex };

  const titleMatch = bibtex.match(/title\s*=\s*{(.+?)}/);
  if (titleMatch) citation.title = titleMatch[1];

  const authorMatch = bibtex.match(/author\s*=\s*{(.+?)}/);
  if (authorMatch) citation.authors = authorMatch[1].split(/\s+and\s+/);

  const yearMatch = bibtex.match(/year\s*=\s*{(\d+)}/);
  if (yearMatch) citation.year = parseInt(yearMatch[1], 10);
  
  const journalMatch = bibtex.match(/(?:journal|booktitle)\s*=\s*{(.+?)}/);
  if (journalMatch) citation.journal = journalMatch[1];

  const doiMatch = bibtex.match(/doi\s*=\s*{(.+?)}/);
  if (doiMatch) citation.doi = doiMatch[1];
  
  const urlMatch = bibtex.match(/url\s*=\s*{(.+?)}/);
  if (urlMatch) citation.url = urlMatch[1];

  // Basic validation - journal is now optional in validation
  if (!citation.title || !citation.authors || !citation.year) {
    throw new Error('Failed to parse essential fields from BibTeX.');
  }

  return citation;
}
