export type Testament = 'AT' | 'NT';

export type CanonSection =
  | 'Pentateuco'
  | 'Libros Históricos'
  | 'Libros Poéticos y Sapienciales'
  | 'Libros Proféticos'
  | 'Evangelios y Hechos'
  | 'Cartas Paulinas'
  | 'Carta a los Hebreos'
  | 'Cartas Católicas'
  | 'Apocalipsis';

export interface BibleBookMeta {
  id: string; // Canonical key e.g. 'gn', 'ex', 'mt'
  order: number; // 1 to 73
  name: string; // Biblia de Jerusalén Spanish name
  abbr: string; // Biblia de Jerusalén abbreviation
  testament: Testament;
  section: CanonSection;
  chaptersCount: number;
}

export interface BibleVerse {
  versiculo: number;
  texto: string;
}

export interface BibleChapter {
  libroId: string;
  capitulo: number;
  versiculos: BibleVerse[];
  esMuestra?: boolean;
  traduccion?: string;
}

export type TranslationId = 'torres_amat' | 'biblia_jerusalen';

export interface FavoriteVerse {
  id: string; // `${libroId}:${capitulo}:${versiculo}`
  libroId: string;
  libroNombre: string;
  abreviatura: string;
  capitulo: number;
  versiculo: number;
  texto: string;
  traduccion: string;
  savedAt: string;
}

export interface VerseNote {
  id: string; // `${libroId}:${capitulo}:${versiculo}`
  libroId: string;
  libroNombre: string;
  abreviatura: string;
  capitulo: number;
  versiculo: number;
  nota: string;
  updatedAt: string;
}

export type FontSizeOption = 'sm' | 'md' | 'lg' | 'xl';
export type ThemeMode = 'light' | 'dark';
export type TabId = 'hoy' | 'biblia' | 'jugar' | 'camino';

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
}

export interface UserProgress {
  points: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  chaptersRead: string[]; // `${libroId}:${capitulo}`
  versesOrdered: number;
  badges: string[];
  translation: TranslationId;
  fontSize: FontSizeOption;
  theme: ThemeMode;
  soundEnabled: boolean;
  lastLocation: {
    libroId: string;
    capitulo: number;
  };
}
