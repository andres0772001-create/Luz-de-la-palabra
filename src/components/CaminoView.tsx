import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Download,
  Heart,
  Moon,
  NotebookPen,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CATHOLIC_CANON } from '../data/catholicCanon';
import { SAMPLE_JSON_TEMPLATE } from '../data/sampleTorresAmat';
import {
  BibleChapter,
  FavoriteVerse,
  FontSizeOption,
  ThemeMode,
  TranslationId,
  UserProgress,
  VerseNote,
} from '../types/bible';
import { BADGE_CATALOG, getLevelInfo } from '../utils/gamification';
import { ParseResult, parseBibleJsonImport } from '../utils/storage';

interface CaminoViewProps {
  progress: UserProgress;
  chaptersMap: Record<string, BibleChapter>;
  importedChaptersCount: number;
  favorites: FavoriteVerse[];
  notes: VerseNote[];
  onRemoveFavorite: (id: string) => void;
  onRemoveNote: (id: string) => void;
  onOpenLocation: (libroId: string, capitulo: number) => void;
  onImportChapters: (chapters: BibleChapter[]) => Promise<void>;
  onClearImported: () => Promise<void>;
  onChangeTranslation: (t: TranslationId) => void;
  onChangeTheme: (t: ThemeMode) => void;
  onChangeFontSize: (s: FontSizeOption) => void;
  onToggleSound: () => void;
}

export function CaminoView({
  progress,
  chaptersMap,
  importedChaptersCount,
  favorites,
  notes,
  onRemoveFavorite,
  onRemoveNote,
  onOpenLocation,
  onImportChapters,
  onClearImported,
  onChangeTranslation,
  onChangeTheme,
  onChangeFontSize,
  onToggleSound,
}: CaminoViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [importing, setImporting] = useState(false);

  const levelInfo = getLevelInfo(progress.points);
  const levelProgressPct = levelInfo.nextPoints
    ? Math.min(
        100,
        Math.round(
          ((progress.points - levelInfo.minPoints) /
            (levelInfo.nextPoints - levelInfo.minPoints)) *
            100
        )
      )
    : 100;

  // Map book reading/import status for the 73-book canon map
  const bookStats = useMemo(() => {
    const readSet = new Set(progress.chaptersRead.map((k) => k.split(':')[0]));
    const availableSet = new Set(Object.values(chaptersMap).map((c) => c.libroId));
    const importedSet = new Set(
      Object.values(chaptersMap)
        .filter((c) => !c.esMuestra)
        .map((c) => c.libroId)
    );
    return { readSet, availableSet, importedSet };
  }, [progress.chaptersRead, chaptersMap]);

  const defaultTranslationName =
    progress.translation === 'biblia_jerusalen'
      ? 'Biblia de Jerusalén (Licencia personal)'
      : 'Torres Amat (Dominio Público)';

  const processParsedImport = async (parsed: ParseResult) => {
    if (parsed.chapters.length === 0) {
      setImportStatus({
        type: 'error',
        message:
          'No se encontraron capítulos válidos en el JSON. Revisa que los libros coincidan con las abreviaturas o nombres del canon católico.',
      });
      return;
    }

    await onImportChapters(parsed.chapters);
    const extraWarn =
      parsed.unrecognizedBooks.length > 0
        ? ` Libros no reconocidos: ${parsed.unrecognizedBooks.slice(0, 4).join(', ')}.`
        : '';
    setImportStatus({
      type: 'success',
      message: `Importados ${parsed.chapters.length} capítulos (${parsed.versesCount} versículos) en ${parsed.booksCount} libros.${extraWarn}`,
    });
    setPasteText('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setImportStatus(null);
    try {
      const text = await file.text();
      const rawJson = JSON.parse(text);
      const parsed = parseBibleJsonImport(rawJson, defaultTranslationName);
      await processParsedImport(parsed);
    } catch {
      setImportStatus({
        type: 'error',
        message: 'El archivo no tiene un formato JSON válido.',
      });
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const handlePasteImport = async () => {
    if (!pasteText.trim()) return;
    setImporting(true);
    setImportStatus(null);
    try {
      const rawJson = JSON.parse(pasteText);
      const parsed = parseBibleJsonImport(rawJson, defaultTranslationName);
      await processParsedImport(parsed);
    } catch {
      setImportStatus({
        type: 'error',
        message: 'El texto pegado no es un JSON válido.',
      });
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([JSON.stringify(SAMPLE_JSON_TEMPLATE, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formato-luz-de-la-palabra.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top 2-column summary: Gamification + Appearance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Progress & Badges */}
        <section className="lg:col-span-7 illuminated-frame rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                Nivel {levelInfo.level} · Camino de lectura
              </p>
              <h1 className="font-scripture text-2xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                {levelInfo.title}
              </h1>
            </div>
            <div className="text-right tabular-nums">
              <p className="font-scripture text-2xl font-bold text-[#9E6F08] dark:text-[#E2B44B]">
                {progress.points}
              </p>
              <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">puntos de luz</p>
            </div>
          </div>

          {/* Gentle Level Bar */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-[#EFE8D8] dark:bg-[#0B132B] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B8860B] to-[#C96A7B] dark:from-[#E2B44B] dark:to-[#E08B9A] transition-all"
                style={{ width: `${levelProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-[#5A6582] dark:text-[#B5C0DB] tabular-nums">
              <span>Racha amable: {progress.streakDays} {progress.streakDays === 1 ? 'día' : 'días'}</span>
              <span>
                {levelInfo.nextPoints
                  ? `Próximo nivel a los ${levelInfo.nextPoints} pts`
                  : 'Nivel máximo alcanzado'}
              </span>
            </div>
            <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
              Si un día no puedes leer, no pierdes tus puntos ni tus logros. Cada día es una nueva luz.
            </p>
          </div>

          {/* Badges */}
          <div className="space-y-3 pt-2 border-t border-[#141E38]/10 dark:border-white/10">
            <h2 className="text-sm font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              Insignias ({progress.badges.length} de {BADGE_CATALOG.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BADGE_CATALOG.map((badge) => {
                const earned = progress.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-2xl p-3 border flex items-start gap-3 ${
                      earned
                        ? 'bg-[#B8860B]/10 dark:bg-[#E2B44B]/14 border-[#B8860B]/35'
                        : 'bg-[#FAF6EE] dark:bg-[#0B132B]/50 border-[#141E38]/10 dark:border-white/10 opacity-65'
                    }`}
                  >
                    <Award
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        earned
                          ? 'text-[#9E6F08] dark:text-[#E2B44B]'
                          : 'text-[#7A849E] dark:text-[#8E9BB9]'
                      }`}
                    />
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                        {badge.title} {earned ? '· Lograda' : ''}
                      </p>
                      <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                        {badge.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Preferences & Translation */}
        <section className="lg:col-span-5 rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-6 space-y-5">
          <h2 className="font-scripture text-xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
            Apariencia y traducción
          </h2>

          {/* Light / Dark Mode */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5A6582] dark:text-[#B5C0DB]">
              Modo de lectura
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeTheme('light')}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer ${
                  progress.theme === 'light'
                    ? 'bg-[#141E38] text-[#FAF6EE] border-[#141E38]'
                    : 'border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7]'
                }`}
              >
                <Sun className="w-4 h-4 shrink-0" />
                <span>Marfil (Claro)</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme('dark')}
                className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer ${
                  progress.theme === 'dark'
                    ? 'bg-[#E2B44B] text-[#0B132B] border-[#E2B44B]'
                    : 'border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7]'
                }`}
              >
                <Moon className="w-4 h-4 shrink-0" />
                <span>Azul Noche</span>
              </button>
            </div>
          </div>

          {/* Font size */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#5A6582] dark:text-[#B5C0DB]">
              Tamaño de letra bíblica
            </p>
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'sm', label: 'Pequeña' },
                  { id: 'md', label: 'Normal' },
                  { id: 'lg', label: 'Grande' },
                  { id: 'xl', label: 'Muy grande' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFontSize(opt.id)}
                  className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                    progress.fontSize === opt.id
                      ? 'bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] border-transparent'
                      : 'border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sound FX */}
          <div className="flex items-center justify-between pt-2 border-t border-[#141E38]/10 dark:border-white/10">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-[#141E38] dark:text-[#F6F1E7]">
                Sonidos suaves en juegos
              </p>
              <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                Campanillas discretas al ordenar versículos
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={progress.soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              className="min-h-[44px] min-w-[44px] px-3 rounded-xl border border-[#141E38]/15 dark:border-white/15 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#141E38] dark:text-[#F6F1E7] cursor-pointer"
            >
              {progress.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[#9E6F08] dark:text-[#E2B44B]" />
                  <span>Activo</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Mudo</span>
                </>
              )}
            </button>
          </div>

          {/* Translation Selector */}
          <div className="space-y-2 pt-2 border-t border-[#141E38]/10 dark:border-white/10">
            <p className="text-xs font-medium text-[#5A6582] dark:text-[#B5C0DB]">
              Etiqueta de traducción
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangeTranslation('torres_amat')}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold text-left cursor-pointer ${
                  progress.translation === 'torres_amat'
                    ? 'bg-[#B8860B]/15 border-[#B8860B] text-[#7E5904] dark:bg-[#E2B44B]/20 dark:border-[#E2B44B] dark:text-[#F3D17A]'
                    : 'border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7]'
                }`}
              >
                Torres Amat (Dominio Público)
              </button>
              <button
                type="button"
                onClick={() => onChangeTranslation('biblia_jerusalen')}
                className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold text-left cursor-pointer ${
                  progress.translation === 'biblia_jerusalen'
                    ? 'bg-[#B8860B]/15 border-[#B8860B] text-[#7E5904] dark:bg-[#E2B44B]/20 dark:border-[#E2B44B] dark:text-[#F3D17A]'
                    : 'border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7]'
                }`}
              >
                Biblia de Jerusalén (Licencia propia)
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* 73-Book Canonical Progress Map (Génesis -> Apocalipsis) */}
      <section className="rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-scripture text-xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              Mapa del canon: de Génesis a Apocalipsis
            </h2>
            <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
              73 libros en el orden de la Biblia de Jerusalén ·{' '}
              {progress.chaptersRead.length} capítulos marcados como leídos
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#5A6582] dark:text-[#B5C0DB]">
            <span>Dorado: leído</span>
            <span aria-hidden="true">·</span>
            <span>Azul suave: con texto</span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-[#8C6407] dark:text-[#E2B44B] mb-2">
              Antiguo Testamento (46)
            </p>
            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-12 gap-1.5">
              {CATHOLIC_CANON.filter((b) => b.testament === 'AT').map((b) => {
                const isRead = bookStats.readSet.has(b.id);
                const hasText = bookStats.availableSet.has(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    title={`${b.name} (${b.abbr})`}
                    onClick={() => onOpenLocation(b.id, 1)}
                    className={`min-h-[44px] px-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isRead
                        ? 'bg-[#B8860B] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B]'
                        : hasText
                          ? 'bg-[#141E38]/10 text-[#141E38] dark:bg-[#223468] dark:text-[#F6F1E7] border border-[#B8860B]/35'
                          : 'bg-[#FAF6EE] dark:bg-[#0B132B]/60 text-[#7A849E] dark:text-[#8E9BB9] border border-[#141E38]/10 dark:border-white/10'
                    }`}
                  >
                    {b.abbr}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#8C6407] dark:text-[#E2B44B] mb-2">
              Nuevo Testamento (27)
            </p>
            <div className="grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-12 gap-1.5">
              {CATHOLIC_CANON.filter((b) => b.testament === 'NT').map((b) => {
                const isRead = bookStats.readSet.has(b.id);
                const hasText = bookStats.availableSet.has(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    title={`${b.name} (${b.abbr})`}
                    onClick={() => onOpenLocation(b.id, 1)}
                    className={`min-h-[44px] px-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isRead
                        ? 'bg-[#B8860B] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B]'
                        : hasText
                          ? 'bg-[#141E38]/10 text-[#141E38] dark:bg-[#223468] dark:text-[#F6F1E7] border border-[#B8860B]/35'
                          : 'bg-[#FAF6EE] dark:bg-[#0B132B]/60 text-[#7A849E] dark:text-[#8E9BB9] border border-[#141E38]/10 dark:border-white/10'
                    }`}
                  >
                    {b.abbr}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Favorites & Personal Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-scripture text-xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              Versículos guardados
            </h2>
            <Heart className="w-5 h-5 text-[#C96A7B]" aria-hidden="true" />
          </div>

          {favorites.length === 0 ? (
            <p className="text-sm text-[#5A6582] dark:text-[#B5C0DB]">
              Aún no has guardado versículos favoritos. Toca «Guardar» en el estribillo del día o dentro del lector.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="rounded-2xl bg-[#FAF6EE] dark:bg-[#0B132B]/60 border border-[#141E38]/10 dark:border-white/10 p-4 space-y-2"
                >
                  <p className="font-scripture italic text-sm leading-relaxed text-[#141E38] dark:text-[#F6F1E7]">
                    «{fav.texto}»
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLocation(fav.libroId, fav.capitulo)}
                      className="min-h-[36px] text-xs font-semibold text-[#9E6F08] dark:text-[#E2B44B] flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {fav.abreviatura} {fav.capitulo}, {fav.versiculo}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(fav.id)}
                      aria-label="Quitar de guardados"
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#7A849E] hover:text-[#9F3D50] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-scripture text-xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              Notas personales
            </h2>
            <NotebookPen className="w-5 h-5 text-[#B8860B] dark:text-[#E2B44B]" aria-hidden="true" />
          </div>

          {notes.length === 0 ? (
            <p className="text-sm text-[#5A6582] dark:text-[#B5C0DB]">
              Tus reflexiones personales sobre cualquier versículo aparecerán aquí, guardadas únicamente en tu dispositivo.
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl bg-[#FAF6EE] dark:bg-[#0B132B]/60 border border-[#141E38]/10 dark:border-white/10 p-4 space-y-2"
                >
                  <p className="text-sm leading-relaxed text-[#141E38] dark:text-[#F6F1E7]">
                    {n.nota}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLocation(n.libroId, n.capitulo)}
                      className="min-h-[36px] text-xs font-semibold text-[#9E6F08] dark:text-[#E2B44B] flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {n.abreviatura} {n.capitulo}, {n.versiculo}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveNote(n.id)}
                      aria-label="Eliminar nota"
                      className="min-h-[36px] min-w-[36px] flex items-center justify-center text-[#7A849E] hover:text-[#9F3D50] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* JSON Importer & Format Documentation */}
      <section
        id="importador-json"
        className="rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/30 dark:border-[#E2B44B]/30 p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-scripture text-xl sm:text-2xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              Importar archivos bíblicos (JSON)
            </h2>
            <p className="text-sm text-[#47526E] dark:text-[#C5CFE6]">
              Carga tus archivos de Torres Amat (dominio público) o de la Biblia de Jerusalén cuando cuentes con licencia. Todo se guarda localmente en este dispositivo.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#B8860B]/40 dark:border-[#E2B44B]/40 text-xs font-semibold text-[#7E5904] dark:text-[#F3D17A] flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Descargar formato ejemplo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upload & Paste */}
          <div className="lg:col-span-6 space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={importing}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>{importing ? 'Importando...' : 'Seleccionar archivo .json'}</span>
              </button>

              {importedChaptersCount > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await onClearImported();
                    setImportStatus({
                      type: 'success',
                      message: 'Se limpiaron los capítulos importados; vuelves a ver los datos de muestra.',
                    });
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-xs font-medium text-[#5A6582] dark:text-[#B5C0DB] whitespace-nowrap cursor-pointer"
                >
                  Restaurar solo muestra ({importedChaptersCount} importados)
                </button>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="json-paste-input"
                className="block text-xs font-medium text-[#5A6582] dark:text-[#B5C0DB]"
              >
                O pega aquí contenido JSON directamente:
              </label>
              <textarea
                id="json-paste-input"
                rows={4}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder='{ "libro": "Sal", "capitulos": [{ "capitulo": 23, "versiculos": [{ "versiculo": 1, "texto": "..." }] }] }'
                className="w-full rounded-2xl border border-[#141E38]/15 dark:border-white/15 bg-[#FAF6EE] dark:bg-[#0B132B] p-3 font-mono text-xs text-[#141E38] dark:text-[#F6F1E7] focus:outline-none focus:ring-2 focus:ring-[#B8860B]"
              />
              <button
                type="button"
                onClick={handlePasteImport}
                disabled={importing || !pasteText.trim()}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-xs font-semibold text-[#141E38] dark:text-[#F6F1E7] disabled:opacity-40 cursor-pointer"
              >
                Importar JSON pegado
              </button>
            </div>

            {importStatus && (
              <p
                role="status"
                className={`rounded-2xl px-4 py-3 text-xs leading-relaxed border ${
                  importStatus.type === 'success'
                    ? 'bg-[#B8860B]/12 border-[#B8860B]/40 text-[#7E5904] dark:text-[#F3D17A]'
                    : 'bg-[#C96A7B]/12 border-[#C96A7B]/40 text-[#8F3144] dark:text-[#F5B4C0]'
                }`}
              >
                {importStatus.message}
              </p>
            )}
          </div>

          {/* Format Specification */}
          <div className="lg:col-span-6 rounded-2xl bg-[#FAF6EE] dark:bg-[#0B132B]/70 border border-[#141E38]/10 dark:border-white/10 p-4 space-y-3">
            <p className="text-xs font-semibold text-[#8C6407] dark:text-[#E2B44B]">
              Formato JSON recomendado (libro, capítulo, versículo)
            </p>
            <pre className="text-[11px] leading-relaxed font-mono text-[#141E38] dark:text-[#D7DFEE] overflow-x-auto">
{`{
  "traduccion": "Torres Amat (Dominio Público)",
  "libros": [
    {
      "libro": "Gn",
      "capitulos": [
        {
          "capitulo": 1,
          "versiculos": [
            { "versiculo": 1, "texto": "En el principio..." }
          ]
        }
      ]
    }
  ]
}`}
            </pre>
            <p className="text-xs leading-relaxed text-[#5A6582] dark:text-[#B5C0DB]">
              También acepta un arreglo plano de objetos <code className="font-mono">{`{ libro, capitulo, versiculo, texto }`}</code> o diccionarios <code className="font-mono">{`{ "Gn": { "1": { "1": "..." } } }`}</code>. Puedes usar abreviaturas o nombres de la Biblia de Jerusalén (<code className="font-mono">Gn</code>, <code className="font-mono">Sal</code>, <code className="font-mono">Si</code>, <code className="font-mono">Mt</code>, <code className="font-mono">Ap</code>).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
