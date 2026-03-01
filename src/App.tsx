import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './database/db';
import type { Citation } from './database/db';
import Cite from 'citeproc';
import './index.css';

// TODO: Find a better way to host/manage these
const APA_STYLE_URL = 'https://raw.githubusercontent.com/citation-style-language/styles/master/apa.csl';
const LOCALE_URL = 'https://raw.githubusercontent.com/citation-style-language/locales/master/locales-en-US.xml';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [citedItems, setCitedItems] = useState<Citation[]>([]);

  const citations = useLiveQuery(() => {
    if (!searchTerm) {
      return db.citations.toArray();
    }
    return db.citations
      .where('title')
      .startsWithIgnoreCase(searchTerm)
      .or('authors')
      .startsWithIgnoreCase(searchTerm)
      .toArray();
  }, [searchTerm]);

  const handleCite = (citation: Citation) => {
    if (!citedItems.find(c => c.id === citation.id)) {
      setCitedItems([...citedItems, citation]);
    }
    const authorLastName = citation.authors[0]?.split(' ').pop() || 'Unknown';
    const citationText = `(${authorLastName}, ${citation.year})`;
    
    window.parent.postMessage({ type: 'INSERT_CITATION', payload: citationText }, '*');
  };

  const generateBibliography = async () => {
    if (citedItems.length === 0) return;

    try {
      const [styleResponse, localeResponse] = await Promise.all([fetch(APA_STYLE_URL), fetch(LOCALE_URL)]);
      const apaStyle = await styleResponse.text();
      const enUSLocale = await localeResponse.text();

      const citeproc = new Cite.Engine({
          retrieveLocale: () => enUSLocale,
          retrieveItem: (id: any) => cslItems[id] // Explicitly type 'id' as 'any'
      }, apaStyle, 'en-US', 'html');

      const cslItems = citedItems.reduce((acc, item) => {
          acc[item.id!] = toCSL(item);
          return acc;
      }, {} as any);

      citeproc.updateItems(citedItems.map(c => c.id!));
      
      const bib = citeproc.makeBibliography();
      const bibHtml = bib[1].join('\n');

      window.parent.postMessage({ type: 'INSERT_BIBLIOGRAPHY', payload: bibHtml }, '*');
      
    } catch (error) {
      console.error("Failed to generate bibliography:", error);
      alert("Could not generate bibliography. See console for details.");
    }
  };
  
  const toCSL = (citation: Citation): any => {
    // Basic conversion from our format to CSL-JSON
    return {
      id: citation.id,
      type: 'article-journal', // This is a guess, would need more info
      title: citation.title,
      author: citation.authors.map(name => ({ literal: name })),
      issued: { 'date-parts': [[citation.year]] },
      'container-title': citation.journal,
      DOI: citation.doi
    };
  };

  return (
    <div className="w-full h-full p-4 bg-gray-50 font-sans">
      <h1 className="text-lg font-bold text-center mb-3">Smart Scholar Citation Assistant</h1>
      
      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Search..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md"
      />

      <div className="mt-3 overflow-y-auto h-[calc(100%-120px)]">
        {citations?.map((citation: Citation) => (
          <div key={citation.id} className="p-2 border-b">
            <p className="font-semibold text-sm">{citation.title}</p>
            <p className="text-xs text-gray-600">{citation.authors.join(', ')}</p>
            <button onClick={() => handleCite(citation)} className="cite-button">Cite</button>
          </div>
        ))}
      </div>

      <div className="absolute bottom-4 left-4 right-4">
        <h2 className="font-bold">Bibliography</h2>
        <button onClick={generateBibliography} className="w-full bg-green-500 text-white rounded p-2">
          Generate
        </button>
        <p className="text-xs text-gray-500 mt-1">{citedItems.length} items cited.</p>
      </div>
    </div>
  );
}

export default App;

