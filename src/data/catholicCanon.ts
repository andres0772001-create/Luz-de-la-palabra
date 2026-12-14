import { BibleBookMeta } from '../types/bible';

export const CATHOLIC_CANON: BibleBookMeta[] = [
  // ANTIGUO TESTAMENTO (46 libros)
  // Pentateuco (5)
  { id: 'gn', order: 1, name: 'Génesis', abbr: 'Gn', testament: 'AT', section: 'Pentateuco', chaptersCount: 50 },
  { id: 'ex', order: 2, name: 'Éxodo', abbr: 'Ex', testament: 'AT', section: 'Pentateuco', chaptersCount: 40 },
  { id: 'lv', order: 3, name: 'Levítico', abbr: 'Lv', testament: 'AT', section: 'Pentateuco', chaptersCount: 27 },
  { id: 'nm', order: 4, name: 'Números', abbr: 'Nm', testament: 'AT', section: 'Pentateuco', chaptersCount: 36 },
  { id: 'dt', order: 5, name: 'Deuteronomio', abbr: 'Dt', testament: 'AT', section: 'Pentateuco', chaptersCount: 34 },

  // Libros Históricos (16)
  { id: 'jos', order: 6, name: 'Josué', abbr: 'Jos', testament: 'AT', section: 'Libros Históricos', chaptersCount: 24 },
  { id: 'jue', order: 7, name: 'Jueces', abbr: 'Jue', testament: 'AT', section: 'Libros Históricos', chaptersCount: 21 },
  { id: 'rt', order: 8, name: 'Rut', abbr: 'Rt', testament: 'AT', section: 'Libros Históricos', chaptersCount: 4 },
  { id: '1s', order: 9, name: '1 Samuel', abbr: '1 S', testament: 'AT', section: 'Libros Históricos', chaptersCount: 31 },
  { id: '2s', order: 10, name: '2 Samuel', abbr: '2 S', testament: 'AT', section: 'Libros Históricos', chaptersCount: 24 },
  { id: '1r', order: 11, name: '1 Reyes', abbr: '1 R', testament: 'AT', section: 'Libros Históricos', chaptersCount: 22 },
  { id: '2r', order: 12, name: '2 Reyes', abbr: '2 R', testament: 'AT', section: 'Libros Históricos', chaptersCount: 25 },
  { id: '1cro', order: 13, name: '1 Crónicas', abbr: '1 Cro', testament: 'AT', section: 'Libros Históricos', chaptersCount: 29 },
  { id: '2cro', order: 14, name: '2 Crónicas', abbr: '2 Cro', testament: 'AT', section: 'Libros Históricos', chaptersCount: 36 },
  { id: 'esd', order: 15, name: 'Esdras', abbr: 'Esd', testament: 'AT', section: 'Libros Históricos', chaptersCount: 10 },
  { id: 'ne', order: 16, name: 'Nehemías', abbr: 'Ne', testament: 'AT', section: 'Libros Históricos', chaptersCount: 13 },
  { id: 'tob', order: 17, name: 'Tobías', abbr: 'Tob', testament: 'AT', section: 'Libros Históricos', chaptersCount: 14 },
  { id: 'jdt', order: 18, name: 'Judit', abbr: 'Jdt', testament: 'AT', section: 'Libros Históricos', chaptersCount: 16 },
  { id: 'est', order: 19, name: 'Ester', abbr: 'Est', testament: 'AT', section: 'Libros Históricos', chaptersCount: 10 },
  { id: '1mac', order: 20, name: '1 Macabeos', abbr: '1 Mac', testament: 'AT', section: 'Libros Históricos', chaptersCount: 16 },
  { id: '2mac', order: 21, name: '2 Macabeos', abbr: '2 Mac', testament: 'AT', section: 'Libros Históricos', chaptersCount: 15 },

  // Libros Poéticos y Sapienciales (7)
  { id: 'job', order: 22, name: 'Job', abbr: 'Job', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 42 },
  { id: 'sal', order: 23, name: 'Salmos', abbr: 'Sal', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 150 },
  { id: 'pr', order: 24, name: 'Proverbios', abbr: 'Pr', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 31 },
  { id: 'qo', order: 25, name: 'Eclesiastés (Qohélet)', abbr: 'Qo', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 12 },
  { id: 'ct', order: 26, name: 'Cantar de los Cantares', abbr: 'Ct', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 8 },
  { id: 'sab', order: 27, name: 'Sabiduría', abbr: 'Sab', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 19 },
  { id: 'si', order: 28, name: 'Eclesiástico (Sirácida)', abbr: 'Si', testament: 'AT', section: 'Libros Poéticos y Sapienciales', chaptersCount: 51 },

  // Libros Proféticos (18)
  { id: 'is', order: 29, name: 'Isaías', abbr: 'Is', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 66 },
  { id: 'jr', order: 30, name: 'Jeremías', abbr: 'Jr', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 52 },
  { id: 'lm', order: 31, name: 'Lamentaciones', abbr: 'Lm', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 5 },
  { id: 'ba', order: 32, name: 'Baruc', abbr: 'Ba', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 6 },
  { id: 'ez', order: 33, name: 'Ezequiel', abbr: 'Ez', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 48 },
  { id: 'dn', order: 34, name: 'Daniel', abbr: 'Dn', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 14 },
  { id: 'os', order: 35, name: 'Oseas', abbr: 'Os', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 14 },
  { id: 'jl', order: 36, name: 'Joel', abbr: 'Jl', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 4 },
  { id: 'am', order: 37, name: 'Amós', abbr: 'Am', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 9 },
  { id: 'abd', order: 38, name: 'Abdías', abbr: 'Abd', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 1 },
  { id: 'jon', order: 39, name: 'Jonás', abbr: 'Jon', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 4 },
  { id: 'mi', order: 40, name: 'Miqueas', abbr: 'Mi', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 7 },
  { id: 'na', order: 41, name: 'Nahún', abbr: 'Na', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 3 },
  { id: 'ha', order: 42, name: 'Habacuc', abbr: 'Ha', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 3 },
  { id: 'so', order: 43, name: 'Sofonías', abbr: 'So', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 3 },
  { id: 'ag', order: 44, name: 'Ageo', abbr: 'Ag', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 2 },
  { id: 'za', order: 45, name: 'Zacarías', abbr: 'Za', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 14 },
  { id: 'mal', order: 46, name: 'Malaquías', abbr: 'Mal', testament: 'AT', section: 'Libros Proféticos', chaptersCount: 3 },

  // NUEVO TESTAMENTO (27 libros)
  // Evangelios y Hechos (5)
  { id: 'mt', order: 47, name: 'Mateo', abbr: 'Mt', testament: 'NT', section: 'Evangelios y Hechos', chaptersCount: 28 },
  { id: 'mc', order: 48, name: 'Marcos', abbr: 'Mc', testament: 'NT', section: 'Evangelios y Hechos', chaptersCount: 16 },
  { id: 'lc', order: 49, name: 'Lucas', abbr: 'Lc', testament: 'NT', section: 'Evangelios y Hechos', chaptersCount: 24 },
  { id: 'jn', order: 50, name: 'Juan', abbr: 'Jn', testament: 'NT', section: 'Evangelios y Hechos', chaptersCount: 21 },
  { id: 'hch', order: 51, name: 'Hechos de los Apóstoles', abbr: 'Hch', testament: 'NT', section: 'Evangelios y Hechos', chaptersCount: 28 },

  // Cartas Paulinas (13)
  { id: 'rm', order: 52, name: 'Romanos', abbr: 'Rm', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 16 },
  { id: '1co', order: 53, name: '1 Corintios', abbr: '1 Co', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 16 },
  { id: '2co', order: 54, name: '2 Corintios', abbr: '2 Co', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 13 },
  { id: 'ga', order: 55, name: 'Gálatas', abbr: 'Ga', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 6 },
  { id: 'ef', order: 56, name: 'Efesios', abbr: 'Ef', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 6 },
  { id: 'flp', order: 57, name: 'Filipenses', abbr: 'Flp', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 4 },
  { id: 'col', order: 58, name: 'Colosenses', abbr: 'Col', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 4 },
  { id: '1ts', order: 59, name: '1 Tesalonicenses', abbr: '1 Ts', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 5 },
  { id: '2ts', order: 60, name: '2 Tesalonicenses', abbr: '2 Ts', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 3 },
  { id: '1tm', order: 61, name: '1 Timoteo', abbr: '1 Tm', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 6 },
  { id: '2tm', order: 62, name: '2 Timoteo', abbr: '2 Tm', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 4 },
  { id: 'tt', order: 63, name: 'Tito', abbr: 'Tt', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 3 },
  { id: 'flm', order: 64, name: 'Filemón', abbr: 'Flm', testament: 'NT', section: 'Cartas Paulinas', chaptersCount: 1 },

  // Carta a los Hebreos (1)
  { id: 'hb', order: 65, name: 'Hebreos', abbr: 'Hb', testament: 'NT', section: 'Carta a los Hebreos', chaptersCount: 13 },

  // Cartas Católicas (7)
  { id: 'st', order: 66, name: 'Santiago', abbr: 'St', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 5 },
  { id: '1p', order: 67, name: '1 Pedro', abbr: '1 P', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 5 },
  { id: '2p', order: 68, name: '2 Pedro', abbr: '2 P', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 3 },
  { id: '1jn', order: 69, name: '1 Juan', abbr: '1 Jn', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 5 },
  { id: '2jn', order: 70, name: '2 Juan', abbr: '2 Jn', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 1 },
  { id: '3jn', order: 71, name: '3 Juan', abbr: '3 Jn', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 1 },
  { id: 'jds', order: 72, name: 'Judas', abbr: 'Jds', testament: 'NT', section: 'Cartas Católicas', chaptersCount: 1 },

  // Apocalipsis (1)
  { id: 'ap', order: 73, name: 'Apocalipsis', abbr: 'Ap', testament: 'NT', section: 'Apocalipsis', chaptersCount: 22 },
];

export const BOOKS_BY_ID: Record<string, BibleBookMeta> = Object.fromEntries(
  CATHOLIC_CANON.map((book) => [book.id, book])
);

const ALIAS_MAP: Record<string, string> = {
  // Common alternate abbreviations and spellings
  gen: 'gn',
  genesis: 'gn',
  exodo: 'ex',
  lev: 'lv',
  levitico: 'lv',
  num: 'nm',
  numeros: 'nm',
  deut: 'dt',
  deuteronomio: 'dt',
  josue: 'jos',
  jueces: 'jue',
  rut: 'rt',
  '1sa': '1s',
  '1sam': '1s',
  '1samuel': '1s',
  '2sa': '2s',
  '2sam': '2s',
  '2samuel': '2s',
  '1re': '1r',
  '1rey': '1r',
  '1reyes': '1r',
  '2re': '2r',
  '2rey': '2r',
  '2reyes': '2r',
  '1cr': '1cro',
  '1cronicas': '1cro',
  '2cr': '2cro',
  '2cronicas': '2cro',
  esdras: 'esd',
  nehemias: 'ne',
  tob: 'tob',
  tobias: 'tob',
  judit: 'jdt',
  ester: 'est',
  '1m': '1mac',
  '1macabeos': '1mac',
  '2m': '2mac',
  '2macabeos': '2mac',
  salmos: 'sal',
  salmo: 'sal',
  ps: 'sal',
  prov: 'pr',
  proverbios: 'pr',
  ec: 'qo',
  eclesiastes: 'qo',
  qohelet: 'qo',
  cant: 'ct',
  cantar: 'ct',
  cantardeloscantares: 'ct',
  sabiduria: 'sab',
  eclo: 'si',
  eclesiastico: 'si',
  siracida: 'si',
  isaias: 'is',
  jer: 'jr',
  jeremias: 'jr',
  lam: 'lm',
  lamentaciones: 'lm',
  bar: 'ba',
  baruc: 'ba',
  ezequiel: 'ez',
  daniel: 'dn',
  oseas: 'os',
  joel: 'jl',
  amos: 'am',
  abdias: 'abd',
  jonas: 'jon',
  miq: 'mi',
  miqueas: 'mi',
  nah: 'na',
  nahum: 'na',
  nahun: 'na',
  hab: 'ha',
  habacuc: 'ha',
  sof: 'so',
  sofonias: 'so',
  ageo: 'ag',
  zac: 'za',
  zacarias: 'za',
  malaquias: 'mal',
  mat: 'mt',
  mateo: 'mt',
  mar: 'mc',
  marcos: 'mc',
  luc: 'lc',
  lucas: 'lc',
  juan: 'jn',
  hech: 'hch',
  hechos: 'hch',
  hechosdelosapostoles: 'hch',
  rom: 'rm',
  romanos: 'rm',
  '1cor': '1co',
  '1corintios': '1co',
  '2cor': '2co',
  '2corintios': '2co',
  gal: 'ga',
  galatas: 'ga',
  efesios: 'ef',
  fil: 'flp',
  filipenses: 'flp',
  colosenses: 'col',
  '1tes': '1ts',
  '1tesalonicenses': '1ts',
  '2tes': '2ts',
  '2tesalonicenses': '2ts',
  '1tim': '1tm',
  '1timoteo': '1tm',
  '2tim': '2tm',
  '2timoteo': '2tm',
  tito: 'tt',
  filemon: 'flm',
  heb: 'hb',
  hebreos: 'hb',
  sant: 'st',
  santiago: 'st',
  '1pe': '1p',
  '1pedro': '1p',
  '2pe': '2p',
  '2pedro': '2p',
  '1jn': '1jn',
  '1juan': '1jn',
  '2jn': '2jn',
  '2juan': '2jn',
  '3jn': '3jn',
  '3juan': '3jn',
  judas: 'jds',
  apoc: 'ap',
  apocalipsis: 'ap',
};

export function normalizeBookToken(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

export function resolveBookId(input: string): string | null {
  const token = normalizeBookToken(input);
  if (!token) return null;
  if (BOOKS_BY_ID[token]) return token;
  if (ALIAS_MAP[token]) return ALIAS_MAP[token];
  for (const b of CATHOLIC_CANON) {
    if (normalizeBookToken(b.name) === token || normalizeBookToken(b.abbr) === token) {
      return b.id;
    }
  }
  return null;
}
