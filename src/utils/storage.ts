import { resolveBookId } from '../data/catholicCanon';
import {
  BibleChapter,
  BibleVerse,
  FavoriteVerse,
  UserProgress,
  VerseNote,
} from '../types/bible';

const PROGRESS_KEY = 'luz_palabra_progress_v1';
const FAVORITES_KEY = 'luz_palabra_favorites_v1';
const NOTES_KEY = 'luz_palabra_notes_v1';

const DB_NAME = 'luz_de_la_palabra_db';
const DB_VERSION = 1;
const STORE_CHAPTERS = 'chapters';

export const DEFAULT_PROGRESS: UserProgress = {
  points: 0,
  streakDays: 0,
  lastActiveDate: null,
  chaptersRead: [],
  versesOrdered: 0,
  badges: [],
  translation: 'torres_amat',
  fontSize: 'md',
  theme: 'light',
  soundEnabled: true,
  lastLocation: {
    libroId: 'sal',
    capitulo: 23,
  },
};

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      lastLocation: parsed.lastLocation?.libroId
        ? parsed.lastLocation
        : DEFAULT_PROGRESS.lastLocation,
      chaptersRead: Array.isArray(parsed.chaptersRead) ? parsed.chaptersRead : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors silently
  }
}

export function loadFavorites(): FavoriteVerse[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveFavorites(items: FavoriteVerse[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function loadNotes(): VerseNote[] {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotes(items: VerseNote[]): void {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

// IndexedDB for imported Bible JSON chapters
function openBibleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_CHAPTERS)) {
        db.createObjectStore(STORE_CHAPTERS, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

interface StoredChapterRecord extends BibleChapter {
  key: string;
}

export async function loadImportedChapters(): Promise<Record<string, BibleChapter>> {
  try {
    const db = await openBibleDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_CHAPTERS, 'readonly');
      const store = tx.objectStore(STORE_CHAPTERS);
      const req = store.getAll();
      req.onsuccess = () => {
        const result: Record<string, BibleChapter> = {};
        const rows = (req.result || []) as StoredChapterRecord[];
        for (const row of rows) {
          result[row.key] = {
            libroId: row.libroId,
            capitulo: row.capitulo,
            versiculos: row.versiculos,
            esMuestra: false,
            traduccion: row.traduccion,
          };
        }
        resolve(result);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return {};
  }
}

export async function saveImportedChapters(chapters: BibleChapter[]): Promise<void> {
  const db = await openBibleDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
    const store = tx.objectStore(STORE_CHAPTERS);
    for (const ch of chapters) {
      const key = `${ch.libroId}:${ch.capitulo}`;
      store.put({
        key,
        libroId: ch.libroId,
        capitulo: ch.capitulo,
        versiculos: ch.versiculos,
        esMuestra: false,
        traduccion: ch.traduccion,
      });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearImportedChapters(): Promise<void> {
  const db = await openBibleDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_CHAPTERS, 'readwrite');
    const store = tx.objectStore(STORE_CHAPTERS);
    store.clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export interface ParseResult {
  chapters: BibleChapter[];
  booksCount: number;
  versesCount: number;
  unrecognizedBooks: string[];
  translationLabel?: string;
}

function normalizeVersesArray(rawVerses: unknown): BibleVerse[] {
  if (Array.isArray(rawVerses)) {
    const list: BibleVerse[] = [];
    rawVerses.forEach((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        list.push({ versiculo: idx + 1, texto: item.trim() });
      } else if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>;
        const num = Number(obj.versiculo ?? obj.verso ?? obj.v ?? obj.numero ?? idx + 1);
        const text = String(obj.texto ?? obj.text ?? obj.contenido ?? '').trim();
        if (Number.isFinite(num) && num > 0 && text) {
          list.push({ versiculo: num, texto: text });
        }
      }
    });
    return list.sort((a, b) => a.versiculo - b.versiculo);
  }
  if (rawVerses && typeof rawVerses === 'object') {
    const list: BibleVerse[] = [];
    for (const [k, v] of Object.entries(rawVerses as Record<string, unknown>)) {
      const num = Number(k);
      const text = typeof v === 'string' ? v.trim() : '';
      if (Number.isFinite(num) && num > 0 && text) {
        list.push({ versiculo: num, texto: text });
      }
    }
    return list.sort((a, b) => a.versiculo - b.versiculo);
  }
  return [];
}

/**
 * Analiza múltiples formatos estándar de JSON bíblico sin generar texto con IA.
 * Formatos soportados:
 * 1) { traduccion?, libros: [{ libro, capitulos: [{ capitulo, versiculos: [{ versiculo, texto }] }] }] }
 * 2) { libro, capitulos: [...] | { "1": { "1": "texto" } } }
 * 3) Array plano: [{ libro, capitulo, versiculo, texto }]
 * 4) Diccionario por libro: { "Gn": { "1": { "1": "texto" } } }
 */
export function parseBibleJsonImport(
  rawJson: unknown,
  defaultTranslation: string
): ParseResult {
  const chaptersMap = new Map<string, BibleChapter>();
  const unrecognized = new Set<string>();
  let translationLabel: string | undefined;

  const addChapter = (
    libroRaw: string,
    capituloNum: number,
    versiculos: BibleVerse[],
    traduccion?: string
  ) => {
    const libroId = resolveBookId(libroRaw);
    if (!libroId) {
      unrecognized.add(libroRaw);
      return;
    }
    if (!Number.isFinite(capituloNum) || capituloNum <= 0 || versiculos.length === 0) {
      return;
    }
    const key = `${libroId}:${capituloNum}`;
    const existing = chaptersMap.get(key);
    if (existing) {
      const merged = new Map<number, BibleVerse>();
      existing.versiculos.forEach((v) => merged.set(v.versiculo, v));
      versiculos.forEach((v) => merged.set(v.versiculo, v));
      existing.versiculos = Array.from(merged.values()).sort((a, b) => a.versiculo - b.versiculo);
    } else {
      chaptersMap.set(key, {
        libroId,
        capitulo: capituloNum,
        versiculos,
        esMuestra: false,
        traduccion: traduccion || defaultTranslation,
      });
    }
  };

  const processBookObject = (bookObj: Record<string, unknown>, fallbackTrad?: string) => {
    const rawName = String(
      bookObj.libro ?? bookObj.id ?? bookObj.abreviatura ?? bookObj.nombre ?? bookObj.book ?? ''
    ).trim();
    if (!rawName) return;

    const caps = bookObj.capitulos ?? bookObj.chapters;
    if (Array.isArray(caps)) {
      caps.forEach((capItem, idx) => {
        if (capItem && typeof capItem === 'object') {
          const cObj = capItem as Record<string, unknown>;
          const capNum = Number(cObj.capitulo ?? cObj.chapter ?? cObj.numero ?? idx + 1);
          const verses = normalizeVersesArray(cObj.versiculos ?? cObj.verses ?? cObj.texto);
          addChapter(rawName, capNum, verses, fallbackTrad);
        }
      });
    } else if (caps && typeof caps === 'object') {
      for (const [capKey, capVal] of Object.entries(caps as Record<string, unknown>)) {
        const capNum = Number(capKey);
        const verses = normalizeVersesArray(capVal);
        addChapter(rawName, capNum, verses, fallbackTrad);
      }
    }
  };

  if (Array.isArray(rawJson)) {
    // Array of verses OR array of books
    for (const item of rawJson) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      if ('capitulos' in obj || 'chapters' in obj) {
        processBookObject(obj, defaultTranslation);
      } else {
        const libroRaw = String(obj.libro ?? obj.book ?? obj.abreviatura ?? obj.nombre ?? '').trim();
        const capNum = Number(obj.capitulo ?? obj.chapter ?? 0);
        const verNum = Number(obj.versiculo ?? obj.verso ?? obj.verse ?? obj.v ?? 0);
        const text = String(obj.texto ?? obj.text ?? '').trim();
        if (libroRaw && capNum > 0 && verNum > 0 && text) {
          addChapter(libroRaw, capNum, [{ versiculo: verNum, texto: text }], defaultTranslation);
        }
      }
    }
  } else if (rawJson && typeof rawJson === 'object') {
    const root = rawJson as Record<string, unknown>;
    if (typeof root.traduccion === 'string' && root.traduccion.trim()) {
      translationLabel = root.traduccion.trim();
    }
    const trad = translationLabel || defaultTranslation;

    if (Array.isArray(root.libros)) {
      for (const book of root.libros) {
        if (book && typeof book === 'object') {
          processBookObject(book as Record<string, unknown>, trad);
        }
      }
    } else if ('libro' in root || 'book' in root) {
      processBookObject(root, trad);
    } else {
      // Dictionary keyed by book name/abbr
      for (const [bookKey, bookVal] of Object.entries(root)) {
        if (bookKey === 'traduccion' || bookKey === 'version') continue;
        if (bookVal && typeof bookVal === 'object') {
          if (Array.isArray(bookVal)) {
            bookVal.forEach((capVal, idx) => {
              const verses = normalizeVersesArray(capVal);
              addChapter(bookKey, idx + 1, verses, trad);
            });
          } else {
            const valObj = bookVal as Record<string, unknown>;
            if ('capitulos' in valObj || 'chapters' in valObj) {
              processBookObject({ libro: bookKey, ...valObj }, trad);
            } else {
              for (const [capKey, capVal] of Object.entries(valObj)) {
                const capNum = Number(capKey);
                const verses = normalizeVersesArray(capVal);
                addChapter(bookKey, capNum, verses, trad);
              }
            }
          }
        }
      }
    }
  }

  const chapters = Array.from(chaptersMap.values());
  const bookIds = new Set(chapters.map((c) => c.libroId));
  const versesCount = chapters.reduce((acc, c) => acc + c.versiculos.length, 0);

  return {
    chapters,
    booksCount: bookIds.size,
    versesCount,
    unrecognizedBooks: Array.from(unrecognized),
    translationLabel,
  };
}
