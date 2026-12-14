import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FilePlus2,
  Gamepad2,
  Heart,
  NotebookPen,
  Pause,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { BOOKS_BY_ID, CATHOLIC_CANON } from '../data/catholicCanon';
import {
  BibleBookMeta,
  BibleChapter,
  BibleVerse,
  FontSizeOption,
  Testament,
  VerseNote,
} from '../types/bible';
import { SpeechStatus } from '../hooks/useSpeechReader';

interface BibliaViewProps {
  selectedBookId: string;
  selectedChapter: number;
  onSelectLocation: (libroId: string, capitulo: number) => void;
  chaptersMap: Record<string, BibleChapter>;
  translationLabel: string;
  fontSize: FontSizeOption;
  onChangeFontSize: (size: FontSizeOption) => void;
  isFavorite: (libroId: string, capitulo: number, versiculo: number) => boolean;
  onToggleFavorite: (book: BibleBookMeta, capitulo: number, verse: BibleVerse, traduccion: string) => void;
  notes: VerseNote[];
  onSaveNote: (book: BibleBookMeta, capitulo: number, versiculo: number, nota: string) => void;
  chaptersRead: string[];
  onMarkChapterRead: (libroId: string, capitulo: number) => void;
  onPlayChapterGame: (libroId: string, capitulo: number) => void;
  onOpenImport: () => void;
  speech: {
    supported: boolean;
    status: SpeechStatus;
    activeVerseNumber: number | null;
    rate: number;
    playVerses: (verses: BibleVerse[], startFromVerse?: number) => void;
    pause: () => void;
    resume: () => void;
    stop: () => void;
    changeRate: (r: number) => void;
  };
}

const FONT_SIZE_CLASS: Record<FontSizeOption, string> = {
  sm: 'text-[16px] leading-[1.72]',
  md: 'text-[18px] leading-[1.78]',
  lg: 'text-[20px] leading-[1.82]',
  xl: 'text-[23px] leading-[1.85]',
};

const FONT_SIZES: FontSizeOption[] = ['sm', 'md', 'lg', 'xl'];

export function BibliaView({
  selectedBookId,
  selectedChapter,
  onSelectLocation,
  chaptersMap,
  translationLabel,
  fontSize,
  onChangeFontSize,
  isFavorite,
  onToggleFavorite,
  notes,
  onSaveNote,
  chaptersRead,
  onMarkChapterRead,
  onPlayChapterGame,
  onOpenImport,
  speech,
}: BibliaViewProps) {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [testamentTab, setTestamentTab] = useState<Testament>(
    () => BOOKS_BY_ID[selectedBookId]?.testament || 'AT'
  );
  const [pickingBook, setPickingBook] = useState<BibleBookMeta | null>(null);
  const [activeNoteTarget, setActiveNoteTarget] = useState<{
    verse: BibleVerse;
    draft: string;
  } | null>(null);

  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const book = BOOKS_BY_ID[selectedBookId] || CATHOLIC_CANON[0];
  const chapterKey = `${book.id}:${selectedChapter}`;
  const chapterData = chaptersMap[chapterKey] || null;
  const isChapterMarkedRead = chaptersRead.includes(chapterKey);

  // Stop speech when switching chapters
  useEffect(() => {
    speech.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterKey]);

  // Smooth scroll to currently spoken verse
  useEffect(() => {
    if (speech.activeVerseNumber !== null) {
      const el = verseRefs.current[speech.activeVerseNumber];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [speech.activeVerseNumber]);

  const booksInTestament = useMemo(
    () => CATHOLIC_CANON.filter((b) => b.testament === testamentTab),
    [testamentTab]
  );

  // Group books by canonical section
  const groupedBooks = useMemo(() => {
    const groups: { section: string; books: BibleBookMeta[] }[] = [];
    for (const b of booksInTestament) {
      const last = groups[groups.length - 1];
      if (!last || last.section !== b.section) {
        groups.push({ section: b.section, books: [b] });
      } else {
        last.books.push(b);
      }
    }
    return groups;
  }, [booksInTestament]);

  // Count available chapters per book
  const availableChaptersByBook = useMemo(() => {
    const map: Record<string, number[]> = {};
    for (const ch of Object.values(chaptersMap)) {
      if (!map[ch.libroId]) map[ch.libroId] = [];
      map[ch.libroId].push(ch.capitulo);
    }
    for (const k of Object.keys(map)) {
      map[k].sort((a, b) => a - b);
    }
    return map;
  }, [chaptersMap]);

  // Quick sample chapters list for empty states
  const availableQuickLinks = useMemo(() => {
    return Object.values(chaptersMap)
      .slice(0, 8)
      .map((ch) => ({
        book: BOOKS_BY_ID[ch.libroId],
        capitulo: ch.capitulo,
        esMuestra: ch.esMuestra,
      }))
      .filter((item) => Boolean(item.book));
  }, [chaptersMap]);

  const notesMap = useMemo(() => {
    const m: Record<string, VerseNote> = {};
    for (const n of notes) m[n.id] = n;
    return m;
  }, [notes]);

  const maxChapter = Math.max(
    book.chaptersCount,
    ...(availableChaptersByBook[book.id] || [0])
  );

  const handleStepFont = (delta: number) => {
    const idx = FONT_SIZES.indexOf(fontSize);
    const next = FONT_SIZES[Math.min(FONT_SIZES.length - 1, Math.max(0, idx + delta))];
    onChangeFontSize(next);
  };

  const handlePrevChapter = () => {
    if (selectedChapter > 1) {
      onSelectLocation(book.id, selectedChapter - 1);
    } else if (book.order > 1) {
      const prevBook = CATHOLIC_CANON[book.order - 2];
      onSelectLocation(prevBook.id, prevBook.chaptersCount);
    }
  };

  const handleNextChapter = () => {
    if (selectedChapter < maxChapter) {
      onSelectLocation(book.id, selectedChapter + 1);
    } else if (book.order < CATHOLIC_CANON.length) {
      const nextBook = CATHOLIC_CANON[book.order];
      onSelectLocation(nextBook.id, 1);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Desktop Canon Sidebar (hidden on mobile, uses sheet/drawer on mobile) */}
      <aside className="hidden lg:block lg:col-span-4 rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-scripture text-lg font-semibold text-[#141E38] dark:text-[#F6F1E7]">
            Canon Católico (73)
          </h2>
          <span className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
            Biblia de Jerusalén
          </span>
        </div>

        {/* Testament segmented switch */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFE8D8] dark:bg-[#0B132B]">
          <button
            type="button"
            onClick={() => setTestamentTab('AT')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              testamentTab === 'AT'
                ? 'bg-[#FFFDF8] dark:bg-[#1B2B57] text-[#141E38] dark:text-[#F6F1E7] shadow-sm'
                : 'text-[#5A6582] dark:text-[#B5C0DB]'
            }`}
          >
            Antiguo (46)
          </button>
          <button
            type="button"
            onClick={() => setTestamentTab('NT')}
            className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
              testamentTab === 'NT'
                ? 'bg-[#FFFDF8] dark:bg-[#1B2B57] text-[#141E38] dark:text-[#F6F1E7] shadow-sm'
                : 'text-[#5A6582] dark:text-[#B5C0DB]'
            }`}
          >
            Nuevo (27)
          </button>
        </div>

        {/* Book list */}
        <div className="max-h-[62vh] overflow-y-auto pr-1 space-y-4">
          {groupedBooks.map((group) => (
            <div key={group.section} className="space-y-1.5">
              <p className="text-xs font-semibold text-[#8C6407] dark:text-[#E2B44B] px-1">
                {group.section}
              </p>
              <div className="space-y-1">
                {group.books.map((b) => {
                  const hasText = (availableChaptersByBook[b.id] || []).length > 0;
                  const isCurrent = b.id === book.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        const firstAvail = availableChaptersByBook[b.id]?.[0] || 1;
                        onSelectLocation(b.id, firstAvail);
                      }}
                      className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                        isCurrent
                          ? 'bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B]'
                          : 'hover:bg-[#141E38]/5 dark:hover:bg-white/5 text-[#141E38] dark:text-[#F6F1E7]'
                      }`}
                    >
                      <span className="text-sm font-medium truncate">
                        {b.name}
                      </span>
                      <span
                        className={`text-xs tabular-nums whitespace-nowrap shrink-0 ${
                          isCurrent
                            ? 'text-[#FAF6EE]/80 dark:text-[#0B132B]/80'
                            : hasText
                              ? 'text-[#9E6F08] dark:text-[#E2B44B] font-semibold'
                              : 'text-[#7A849E] dark:text-[#8E9BB9]'
                        }`}
                      >
                        {b.abbr} {hasText ? '· con texto' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Reader Column */}
      <section className="lg:col-span-8 space-y-4">
        {/* Top Reader Control Strip (Non-sticky on mobile so fixed bottom nav stays < 15% cap) */}
        <div className="rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Book & Chapter Selector Trigger */}
            <button
              type="button"
              onClick={() => {
                setTestamentTab(book.testament);
                setPickingBook(null);
                setSelectorOpen(true);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EDE0] dark:bg-[#1B2B57] text-[#141E38] dark:text-[#F6F1E7] font-semibold text-sm flex items-center gap-2 hover:opacity-90 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#9E6F08] dark:text-[#E2B44B] shrink-0" />
              <span className="truncate">
                {book.name} ({book.abbr}) · Cap. {selectedChapter}
              </span>
            </button>

            {/* Font size & Prev/Next */}
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-[#141E38]/12 dark:border-white/15 overflow-hidden">
                <button
                  type="button"
                  onClick={() => handleStepFont(-1)}
                  disabled={fontSize === 'sm'}
                  aria-label="Reducir tamaño de letra"
                  className="min-h-[44px] min-w-[44px] px-2.5 text-xs font-semibold text-[#141E38] dark:text-[#F6F1E7] disabled:opacity-35 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => handleStepFont(1)}
                  disabled={fontSize === 'xl'}
                  aria-label="Aumentar tamaño de letra"
                  className="min-h-[44px] min-w-[44px] px-2.5 text-sm font-semibold text-[#141E38] dark:text-[#F6F1E7] border-l border-[#141E38]/12 dark:border-white/15 disabled:opacity-35 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrevChapter}
                disabled={book.order === 1 && selectedChapter <= 1}
                aria-label="Capítulo anterior"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#141E38]/12 dark:border-white/15 flex items-center justify-center text-[#141E38] dark:text-[#F6F1E7] disabled:opacity-35 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextChapter}
                disabled={book.order === 73 && selectedChapter >= maxChapter}
                aria-label="Capítulo siguiente"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#141E38]/12 dark:border-white/15 flex items-center justify-center text-[#141E38] dark:text-[#F6F1E7] disabled:opacity-35 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Chapter pills strip for quick chapter switching within current book */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {Array.from({ length: Math.min(maxChapter, 50) }, (_, i) => i + 1).map((cap) => {
              const hasCap = Boolean(chaptersMap[`${book.id}:${cap}`]);
              const isSelected = cap === selectedChapter;
              if (!hasCap && maxChapter > 25 && cap > 10 && Math.abs(cap - selectedChapter) > 3) {
                return null;
              }
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => onSelectLocation(book.id, cap)}
                  className={`min-h-[40px] min-w-[40px] px-2.5 rounded-xl text-xs font-semibold tabular-nums shrink-0 transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B]'
                      : hasCap
                        ? 'bg-[#B8860B]/15 text-[#7E5904] dark:bg-[#E2B44B]/18 dark:text-[#F3D17A]'
                        : 'text-[#6B7692] dark:text-[#98A6C7] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  {cap}
                </button>
              );
            })}
            {maxChapter > 50 && (
              <button
                type="button"
                onClick={() => {
                  setPickingBook(book);
                  setSelectorOpen(true);
                }}
                className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#7E5904] dark:text-[#E2B44B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Ver {maxChapter} caps
              </button>
            )}
          </div>

          {/* Spanish Audio Player Toolbar */}
          {chapterData && (
            <div className="pt-3 border-t border-[#141E38]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {speech.supported ? (
                  speech.status === 'idle' ? (
                    <button
                      type="button"
                      onClick={() => speech.playVerses(chapterData.versiculos)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>Escuchar capítulo</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={
                          speech.status === 'playing' ? speech.pause : speech.resume
                        }
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        {speech.status === 'playing' ? (
                          <>
                            <Pause className="w-4 h-4 shrink-0" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 shrink-0" />
                            <span>Continuar</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={speech.stop}
                        aria-label="Detener lectura en voz alta"
                        className="min-h-[44px] px-3 py-2 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5 shrink-0" />
                        <span>Detener</span>
                      </button>
                    </>
                  )
                ) : (
                  <span className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                    Tu navegador no soporta lectura en voz alta.
                  </span>
                )}
              </div>

              {/* Speed selector */}
              {speech.supported && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFE8D8] dark:bg-[#0B132B]">
                  {[0.85, 1, 1.2].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => speech.changeRate(spd)}
                      className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold tabular-nums transition whitespace-nowrap cursor-pointer ${
                        speech.rate === spd
                          ? 'bg-[#FFFDF8] dark:bg-[#1B2B57] text-[#141E38] dark:text-[#F6F1E7] shadow-sm'
                          : 'text-[#5A6582] dark:text-[#B5C0DB]'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scripture Reading Canvas */}
        <article className="illuminated-frame rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] px-6 py-7 sm:px-10 sm:py-9">
          {chapterData ? (
            <div className="max-w-[68ch] mx-auto space-y-6">
              {/* Unboxed header metadata */}
              <header className="space-y-1 pb-4 border-b border-[#B8860B]/20 dark:border-[#E2B44B]/20">
                <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                  {book.testament === 'AT' ? 'Antiguo Testamento' : 'Nuevo Testamento'} ·{' '}
                  {book.section} ·{' '}
                  {chapterData.esMuestra
                    ? 'Datos de muestra (Torres Amat · dominio público)'
                    : chapterData.traduccion || translationLabel}
                </p>
                <h1 className="font-scripture text-2xl sm:text-3xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                  {book.name}, Capítulo {selectedChapter}
                </h1>
              </header>

              {/* Verses */}
              <div className="space-y-4">
                {chapterData.versiculos.map((v) => {
                  const isActiveSpoken = speech.activeVerseNumber === v.versiculo;
                  const fav = isFavorite(book.id, selectedChapter, v.versiculo);
                  const note = notesMap[`${book.id}:${selectedChapter}:${v.versiculo}`];

                  return (
                    <div
                      key={v.versiculo}
                      ref={(el) => {
                        verseRefs.current[v.versiculo] = el;
                      }}
                      className={`group rounded-2xl px-3 py-2.5 -mx-3 transition-colors ${
                        isActiveSpoken
                          ? 'bg-[#E2B44B]/18 dark:bg-[#E2B44B]/20 ring-1 ring-[#B8860B]/40'
                          : 'hover:bg-[#141E38]/[0.025] dark:hover:bg-white/[0.03]'
                      }`}
                    >
                      <p
                        className={`font-scripture text-[#141E38] dark:text-[#F6F1E7] ${FONT_SIZE_CLASS[fontSize]}`}
                      >
                        <sup className="font-ui text-xs font-bold text-[#9E6F08] dark:text-[#E2B44B] mr-2 tabular-nums select-none">
                          {v.versiculo}
                        </sup>
                        {v.texto}
                      </p>

                      {note && (
                        <p className="mt-2 text-xs leading-relaxed text-[#5A6582] dark:text-[#C5CFE6] italic pl-5">
                          Nota personal: {note.nota}
                        </p>
                      )}

                      {/* Quiet verse actions */}
                      <div className="mt-1.5 flex items-center gap-3 pl-5">
                        {speech.supported && (
                          <button
                            type="button"
                            onClick={() => speech.playVerses(chapterData.versiculos, v.versiculo)}
                            className="min-h-[36px] text-xs font-medium text-[#6B7692] dark:text-[#9FAAC7] hover:text-[#141E38] dark:hover:text-[#F6F1E7] flex items-center gap-1 cursor-pointer"
                          >
                            <Play className="w-3 h-3" />
                            <span>Desde aquí</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onToggleFavorite(
                              book,
                              selectedChapter,
                              v,
                              chapterData.traduccion || translationLabel
                            )
                          }
                          className={`min-h-[36px] text-xs font-medium flex items-center gap-1 cursor-pointer ${
                            fav
                              ? 'text-[#9F3D50] dark:text-[#F09EAD]'
                              : 'text-[#6B7692] dark:text-[#9FAAC7] hover:text-[#141E38] dark:hover:text-[#F6F1E7]'
                          }`}
                        >
                          <Heart className={`w-3 h-3 ${fav ? 'fill-current' : ''}`} />
                          <span>{fav ? 'Guardado' : 'Guardar'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveNoteTarget({
                              verse: v,
                              draft: note?.nota || '',
                            })
                          }
                          className="min-h-[36px] text-xs font-medium text-[#6B7692] dark:text-[#9FAAC7] hover:text-[#141E38] dark:hover:text-[#F6F1E7] flex items-center gap-1 cursor-pointer"
                        >
                          <NotebookPen className="w-3 h-3" />
                          <span>{note ? 'Editar nota' : 'Anotar'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* End of chapter actions */}
              <footer className="pt-6 border-t border-[#B8860B]/20 dark:border-[#E2B44B]/20 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onMarkChapterRead(book.id, selectedChapter)}
                  disabled={isChapterMarkedRead}
                  className={`min-h-[44px] px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                    isChapterMarkedRead
                      ? 'bg-[#B8860B]/15 text-[#7E5904] dark:bg-[#E2B44B]/20 dark:text-[#F3D17A] cursor-default'
                      : 'bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] hover:opacity-90'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {isChapterMarkedRead
                      ? 'Capítulo leído'
                      : 'Marcar capítulo leído (+25 luz)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onPlayChapterGame(book.id, selectedChapter)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#B8860B]/40 dark:border-[#E2B44B]/40 text-[#7E5904] dark:text-[#F3D17A] font-medium text-sm flex items-center gap-2 hover:bg-[#B8860B]/10 whitespace-nowrap cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4 shrink-0" />
                  <span>Ordenar un versículo</span>
                </button>
              </footer>
            </div>
          ) : (
            /* Empty state when chapter isn't imported yet — never AI-generated */
            <div className="max-w-lg mx-auto py-8 text-center space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#9E6F08] dark:text-[#E2B44B]">
                  {book.name} ({book.abbr}) · Capítulo {selectedChapter}
                </p>
                <h2 className="font-scripture text-2xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                  Capítulo aún no importado
                </h2>
                <p className="text-sm leading-relaxed text-[#47526E] dark:text-[#B9C2D9]">
                  Por fidelidad al texto sagrado, Luz de la Palabra nunca genera versículos con inteligencia artificial. Puedes importar tu archivo JSON (Torres Amat o Biblia de Jerusalén) o explorar uno de los capítulos de muestra disponibles.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenImport}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <FilePlus2 className="w-4 h-4 shrink-0" />
                  <span>Importar archivo JSON</span>
                </button>
              </div>

              {availableQuickLinks.length > 0 && (
                <div className="pt-4 border-t border-[#141E38]/10 dark:border-white/10 space-y-2.5">
                  <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                    Capítulos disponibles ahora:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {availableQuickLinks.map((item) => (
                      <button
                        key={`${item.book.id}:${item.capitulo}`}
                        type="button"
                        onClick={() => onSelectLocation(item.book.id, item.capitulo)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#F4EDE0] dark:bg-[#1B2B57] text-xs font-semibold text-[#141E38] dark:text-[#F6F1E7] hover:opacity-85 whitespace-nowrap cursor-pointer"
                      >
                        {item.book.abbr} {item.capitulo}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </article>
      </section>

      {/* Book & Chapter Selector Modal / Bottom Sheet */}
      {selectorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Seleccionar libro y capítulo"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="w-full sm:max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/35 flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#141E38]/10 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {pickingBook && (
                  <button
                    type="button"
                    onClick={() => setPickingBook(null)}
                    aria-label="Volver a libros"
                    className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#141E38] dark:text-[#F6F1E7] cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="font-scripture text-lg font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                  {pickingBook
                    ? `${pickingBook.name} (${pickingBook.abbr})`
                    : 'Elegir libro del canon'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectorOpen(false);
                  setPickingBook(null);
                }}
                aria-label="Cerrar selector"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#5A6582] dark:text-[#B5C0DB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!pickingBook ? (
              <div className="p-4 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFE8D8] dark:bg-[#0B132B]">
                  <button
                    type="button"
                    onClick={() => setTestamentTab('AT')}
                    className={`min-h-[44px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                      testamentTab === 'AT'
                        ? 'bg-[#FFFDF8] dark:bg-[#1B2B57] text-[#141E38] dark:text-[#F6F1E7] shadow-sm'
                        : 'text-[#5A6582] dark:text-[#B5C0DB]'
                    }`}
                  >
                    Antiguo Testamento (46)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestamentTab('NT')}
                    className={`min-h-[44px] rounded-lg text-xs font-semibold transition cursor-pointer ${
                      testamentTab === 'NT'
                        ? 'bg-[#FFFDF8] dark:bg-[#1B2B57] text-[#141E38] dark:text-[#F6F1E7] shadow-sm'
                        : 'text-[#5A6582] dark:text-[#B5C0DB]'
                    }`}
                  >
                    Nuevo Testamento (27)
                  </button>
                </div>

                {groupedBooks.map((group) => (
                  <div key={group.section} className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#8C6407] dark:text-[#E2B44B] px-1">
                      {group.section}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {group.books.map((b) => {
                        const avail = availableChaptersByBook[b.id] || [];
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setPickingBook(b)}
                            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF6EE] dark:bg-[#18264E] border border-[#141E38]/10 dark:border-white/10 text-left flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] truncate">
                              {b.name}
                            </span>
                            <span
                              className={`text-xs tabular-nums shrink-0 ${
                                avail.length > 0
                                  ? 'text-[#9E6F08] dark:text-[#E2B44B] font-semibold'
                                  : 'text-[#7A849E] dark:text-[#8E9BB9]'
                              }`}
                            >
                              {b.abbr} {avail.length > 0 ? `(${avail.length})` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 overflow-y-auto">
                <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB] mb-3">
                  Los capítulos resaltados en dorado ya tienen texto disponible.
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                  {Array.from(
                    {
                      length: Math.max(
                        pickingBook.chaptersCount,
                        ...(availableChaptersByBook[pickingBook.id] || [0])
                      ),
                    },
                    (_, i) => i + 1
                  ).map((cap) => {
                    const hasCap = Boolean(chaptersMap[`${pickingBook.id}:${cap}`]);
                    return (
                      <button
                        key={cap}
                        type="button"
                        onClick={() => {
                          onSelectLocation(pickingBook.id, cap);
                          setSelectorOpen(false);
                          setPickingBook(null);
                        }}
                        className={`min-h-[44px] rounded-xl text-sm font-semibold tabular-nums cursor-pointer ${
                          hasCap
                            ? 'bg-[#B8860B]/20 text-[#7E5904] dark:bg-[#E2B44B]/25 dark:text-[#F3D17A] border border-[#B8860B]/40'
                            : 'bg-[#FAF6EE] dark:bg-[#18264E] text-[#5A6582] dark:text-[#9FAAC7]'
                        }`}
                      >
                        {cap}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Personal Note Modal */}
      {activeNoteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Nota personal sobre el versículo"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/35 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-scripture text-lg font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                Nota en {book.abbr} {selectedChapter}, {activeNoteTarget.verse.versiculo}
              </h3>
              <button
                type="button"
                onClick={() => setActiveNoteTarget(null)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#5A6582] dark:text-[#B5C0DB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="font-scripture italic text-sm text-[#47526E] dark:text-[#C5CFE6]">
              «{activeNoteTarget.verse.texto}»
            </p>
            <textarea
              rows={4}
              value={activeNoteTarget.draft}
              onChange={(e) =>
                setActiveNoteTarget({ ...activeNoteTarget, draft: e.target.value })
              }
              placeholder="Escribe tu reflexión u oración personal (se guarda solo en tu dispositivo)..."
              className="w-full rounded-2xl border border-[#141E38]/15 dark:border-white/15 bg-[#FAF6EE] dark:bg-[#0B132B] p-3 text-sm text-[#141E38] dark:text-[#F6F1E7] focus:outline-none focus:ring-2 focus:ring-[#B8860B]"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveNoteTarget(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onSaveNote(
                    book,
                    selectedChapter,
                    activeNoteTarget.verse.versiculo,
                    activeNoteTarget.draft
                  );
                  setActiveNoteTarget(null);
                }}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-medium cursor-pointer"
              >
                Guardar nota
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
