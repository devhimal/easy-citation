import * as DexieModule from 'dexie';

export interface Citation {
  id?: number;
  title: string;
  authors: string[];
  year: number;
  journal: string;
  doi?: string;
  url?: string;
  bibtex: string;
  tags?: string[];
  usageCount?: number;
}

export class SmartCitationDB extends (DexieModule.default || DexieModule) {
  citations!: DexieModule.Table<Citation>; 

  constructor() {
    super('SmartCitationDB');
    this.version(1).stores({
      citations: '++id, title, doi, *authors, *tags'
    });
  }
}

export const db = new SmartCitationDB();
