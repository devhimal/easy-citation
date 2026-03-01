import { db } from '../database/db';
import { parseBibtex } from '../utils/bibtex-parser';

// Explicitly open the database
db.open().catch((error: any) => {
  console.error("Failed to open Dexie database:", error);
});

chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === 'SAVE_CITATION') {
    (async () => {
      try {
        const parsedCitation = parseBibtex(request.bibtex);
        // Ensure no 'id' property is passed to Dexie's add method,
        // as it's an auto-incremented key.
        delete parsedCitation.id; 

        // Duplicate check
        let existing;
        if (parsedCitation.doi) {
          existing = await db.citations.where('doi').equals(parsedCitation.doi).first();
        } else if (parsedCitation.title) {
          existing = await db.citations.where('title').equals(parsedCitation.title).first();
        }

        if (existing) {
          throw new Error('Citation already exists in the library.');
        }

        const newCitation = {
          title: parsedCitation.title || 'Unknown Title',
          authors: parsedCitation.authors || [],
          year: parsedCitation.year || 0,
          journal: parsedCitation.journal || 'Unknown Journal',
          doi: parsedCitation.doi,
          url: parsedCitation.url,
          bibtex: parsedCitation.bibtex!,
          tags: [],
          usageCount: 0,
        };

        const id = await db.citations.add(newCitation);
        console.log(`Citation with ID ${id} saved.`);
        sendResponse({ success: true, id });

      } catch (error) {
        console.error('Error saving citation:', error);
        sendResponse({ success: false, error: error instanceof Error ? error.message : 'Unknown error' });
      }
    })();
    // Return true to indicate that the response will be sent asynchronously
    return true;
  }
});
