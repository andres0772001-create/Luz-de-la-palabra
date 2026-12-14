import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { BOOKS_BY_ID } from '../data/catholicCanon';
import { BibleBookMeta, BibleChapter, BibleVerse } from '../types/bible';
import { playCelebrationChime, playGentleTap } from '../utils/soundFx';
import { GoldCornerOrnament } from './CelestialMotifs';

interface JugarViewProps {
  chaptersMap: Record<string, BibleChapter>;
  preferredChapterKey: string;
  soundEnabled: boolean;
  versesOrdered: number;
  onVerseSolved: () => void;
  onOpenChapter: (libroId: string, capitulo: number) => void;
}

interface WordTile {
  uid: string;
  text: string;
  originalIndex: number;
}

interface PuzzleItem {
  book: BibleBookMeta;
  capitulo: number;
  verse: BibleVerse;
  traduccion: string;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function JugarView({
  chaptersMap,
  preferredChapterKey,
  soundEnabled,
  versesOrdered,
  onVerseSolved,
  onOpenChapter,
}: JugarViewProps) {
  // Build pool of playable chapters
  const playableChapters = useMemo(() => {
    return Object.entries(chaptersMap)
      .filter(([, ch]) => ch.versiculos.length > 0 && BOOKS_BY_ID[ch.libroId])
      .map(([key, ch]) => ({
        key,
        chapter: ch,
        book: BOOKS_BY_ID[ch.libroId],
      }))
      .sort((a, b) => a.book.order - b.book.order || a.chapter.capitulo - b.chapter.capitulo);
  }, [chaptersMap]);

  const [selectedChapterKey, setSelectedChapterKey] = useState<string>(() => {
    if (chaptersMap[preferredChapterKey]) return preferredChapterKey;
    return playableChapters[0]?.key || '';
  });

  useEffect(() => {
    if (preferredChapterKey && chaptersMap[preferredChapterKey]) {
      setSelectedChapterKey(preferredChapterKey);
    }
  }, [preferredChapterKey, chaptersMap]);

  // Verses suitable for word ordering (4 to 26 words so mobile tapping feels great)
  const versePool: PuzzleItem[] = useMemo(() => {
    const targetCh = chaptersMap[selectedChapterKey] || playableChapters[0]?.chapter;
    if (!targetCh) return [];
    const book = BOOKS_BY_ID[targetCh.libroId];
    if (!book) return [];

    const ideal = targetCh.versiculos.filter((v) => {
      const words = v.texto.trim().split(/\s+/);
      return words.length >= 4 && words.length <= 26;
    });
    const list = ideal.length > 0 ? ideal : targetCh.versiculos;
    return list.map((verse) => ({
      book,
      capitulo: targetCh.capitulo,
      verse,
      traduccion: targetCh.traduccion || 'Torres Amat',
    }));
  }, [chaptersMap, selectedChapterKey, playableChapters]);

  const [puzzleIndex, setPuzzleIndex] = useState(0);
  const currentPuzzle = versePool[puzzleIndex % Math.max(1, versePool.length)] || null;

  const targetWords = useMemo(() => {
    if (!currentPuzzle) return [];
    return currentPuzzle.verse.texto.trim().split(/\s+/);
  }, [currentPuzzle]);

  const [bankTiles, setBankTiles] = useState<WordTile[]>([]);
  const [placedTiles, setPlacedTiles] = useState<WordTile[]>([]);
  const [status, setStatus] = useState<'playing' | 'checked_partial' | 'solved'>('playing');
  const [correctCount, setCorrectCount] = useState(0);

  const setupRound = (words: string[]) => {
    const tiles: WordTile[] = words.map((text, idx) => ({
      uid: `${idx}-${text}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      originalIndex: idx,
    }));
    // Ensure not accidentally already sorted
    let shuffled = shuffleArray(tiles);
    if (words.length > 2 && shuffled.every((t, i) => t.text === words[i])) {
      shuffled = shuffleArray(tiles);
    }
    setBankTiles(shuffled);
    setPlacedTiles([]);
    setStatus('playing');
    setCorrectCount(0);
  };

  useEffect(() => {
    if (targetWords.length > 0) {
      setupRound(targetWords);
    }
  }, [targetWords]);

  const handlePickFromBank = (tile: WordTile) => {
    if (status === 'solved') return;
    playGentleTap(soundEnabled);
    setBankTiles((prev) => prev.filter((t) => t.uid !== tile.uid));
    setPlacedTiles((prev) => [...prev, tile]);
    if (status === 'checked_partial') setStatus('playing');
  };

  const handleReturnToBank = (tile: WordTile) => {
    if (status === 'solved') return;
    playGentleTap(soundEnabled);
    setPlacedTiles((prev) => prev.filter((t) => t.uid !== tile.uid));
    setBankTiles((prev) => [...prev, tile]);
    if (status === 'checked_partial') setStatus('playing');
  };

  const handleHint = () => {
    if (status === 'solved' || bankTiles.length === 0) return;
    // Find the first index in placedTiles that is wrong or the next missing index
    let firstMismatch = 0;
    while (
      firstMismatch < placedTiles.length &&
      placedTiles[firstMismatch].text === targetWords[firstMismatch]
    ) {
      firstMismatch++;
    }

    if (firstMismatch < placedTiles.length) {
      // Move mismatched tail back to bank and place the right word
      const keep = placedTiles.slice(0, firstMismatch);
      const returnBack = placedTiles.slice(firstMismatch);
      const pool = [...bankTiles, ...returnBack];
      const neededWord = targetWords[firstMismatch];
      const matchTile = pool.find((t) => t.text === neededWord);
      if (matchTile) {
        playGentleTap(soundEnabled);
        setPlacedTiles([...keep, matchTile]);
        setBankTiles(pool.filter((t) => t.uid !== matchTile.uid));
        setStatus('playing');
      }
      return;
    }

    const neededWord = targetWords[placedTiles.length];
    const matchTile = bankTiles.find((t) => t.text === neededWord);
    if (matchTile) {
      playGentleTap(soundEnabled);
      setPlacedTiles((prev) => [...prev, matchTile]);
      setBankTiles((prev) => prev.filter((t) => t.uid !== matchTile.uid));
      setStatus('playing');
    }
  };

  const handleCheck = () => {
    if (!currentPuzzle || placedTiles.length !== targetWords.length) return;
    let matches = 0;
    placedTiles.forEach((t, idx) => {
      if (t.text === targetWords[idx]) matches += 1;
    });
    setCorrectCount(matches);

    if (matches === targetWords.length) {
      setStatus('solved');
      playCelebrationChime(soundEnabled);
      onVerseSolved();
    } else {
      setStatus('checked_partial');
      playGentleTap(soundEnabled);
    }
  };

  const handleNextVerse = () => {
    setPuzzleIndex((prev) => prev + 1);
  };

  const upcomingGames = [
    {
      title: 'Completar la frase',
      desc: 'Elige la palabra exacta que da sentido al versículo leído.',
    },
    {
      title: 'Emparejar personajes y hechos',
      desc: 'Une figuras bíblicas con sus momentos en la historia de la salvación.',
    },
    {
      title: 'Sopa de letras',
      desc: 'Encuentra nombres y conceptos clave del capítulo con letra amplia.',
    },
    {
      title: 'Selección múltiple',
      desc: 'Preguntas serenas de comprensión con su cita bíblica en cada respuesta.',
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Active Game: Ordenar el versículo */}
      <section className="lg:col-span-8 illuminated-frame rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] p-6 sm:p-8 relative space-y-6">
        <GoldCornerOrnament className="absolute top-3 left-3" />
        <GoldCornerOrnament className="absolute top-3 right-3" flipX />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="space-y-1">
            <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
              Juego 1 de 5 · {versesOrdered} versículos ordenados
            </p>
            <h1 className="font-scripture text-2xl sm:text-3xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              Ordenar el versículo
            </h1>
          </div>

          {/* Chapter selector */}
          <label className="flex items-center gap-2 text-xs text-[#5A6582] dark:text-[#B5C0DB]">
            <span className="sr-only">Elegir capítulo</span>
            <select
              value={selectedChapterKey}
              onChange={(e) => {
                setSelectedChapterKey(e.target.value);
                setPuzzleIndex(0);
              }}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F4EDE0] dark:bg-[#1B2B57] text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] border border-[#B8860B]/30 focus:outline-none focus:ring-2 focus:ring-[#B8860B]"
            >
              {playableChapters.map((item) => (
                <option key={item.key} value={item.key}>
                  {item.book.abbr} {item.chapter.capitulo} ({item.book.name})
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="text-sm text-[#47526E] dark:text-[#C5CFE6]">
          Toca las palabras en orden para reconstruir el versículo. Al completar, verás la cita exacta del capítulo.
        </p>

        {currentPuzzle ? (
          <div className="space-y-5">
            {/* Answer construction tray */}
            <div className="min-h-[124px] rounded-2xl border border-[#B8860B]/35 dark:border-[#E2B44B]/30 bg-[#FAF6EE] dark:bg-[#0B132B]/70 p-4 flex flex-wrap content-start gap-2">
              {placedTiles.length === 0 ? (
                <span className="text-sm italic text-[#7A849E] dark:text-[#8E9BB9] m-auto">
                  Toca las palabras de abajo para formar el versículo aquí...
                </span>
              ) : (
                placedTiles.map((tile, idx) => {
                  const isWrongChecked =
                    status === 'checked_partial' && tile.text !== targetWords[idx];
                  return (
                    <button
                      key={tile.uid}
                      type="button"
                      onClick={() => handleReturnToBank(tile)}
                      disabled={status === 'solved'}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium transition active:scale-[0.97] cursor-pointer ${
                        status === 'solved'
                          ? 'bg-[#B8860B]/20 text-[#6F4E03] dark:bg-[#E2B44B]/22 dark:text-[#F6DB93] border border-[#B8860B]/40'
                          : isWrongChecked
                            ? 'bg-[#C96A7B]/18 text-[#9F3D50] dark:bg-[#C96A7B]/25 dark:text-[#F5B4C0] border border-[#C96A7B]/50'
                            : 'bg-[#141E38] text-[#FAF6EE] dark:bg-[#1E3166] dark:text-[#F6F1E7] shadow-sm'
                      }`}
                    >
                      {tile.text}
                    </button>
                  );
                })
              )}
            </div>

            {/* Feedback Banner */}
            {status === 'checked_partial' && (
              <div className="rounded-2xl bg-[#C96A7B]/12 dark:bg-[#C96A7B]/18 border border-[#C96A7B]/35 px-4 py-3 text-sm text-[#8F3144] dark:text-[#F5B4C0]">
                Tienes <strong className="tabular-nums">{correctCount}</strong> de{' '}
                <strong className="tabular-nums">{targetWords.length}</strong> palabras en su lugar. Toca las palabras marcadas para reacomodarlas con calma.
              </div>
            )}

            {status === 'solved' && (
              <div className="rounded-2xl bg-[#B8860B]/14 dark:bg-[#E2B44B]/16 border border-[#B8860B]/40 p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#9E6F08] dark:text-[#E2B44B] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[#7E5904] dark:text-[#F3D17A]">
                      Versículo completado · +20 puntos de luz
                    </p>
                    <p className="font-scripture italic text-base text-[#141E38] dark:text-[#F6F1E7]">
                      «{currentPuzzle.verse.texto}»
                    </p>
                    <p className="text-xs font-semibold text-[#5A6582] dark:text-[#C5CFE6]">
                      Cita bíblica: {currentPuzzle.book.name} ({currentPuzzle.book.abbr}){' '}
                      {currentPuzzle.capitulo}, {currentPuzzle.verse.versiculo} ·{' '}
                      {currentPuzzle.traduccion}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleNextVerse}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-medium flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <span>Siguiente versículo</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenChapter(currentPuzzle.book.id, currentPuzzle.capitulo)
                    }
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Ver en el capítulo</span>
                  </button>
                </div>
              </div>
            )}

            {/* Word bank */}
            {status !== 'solved' && (
              <div className="space-y-3">
                <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                  Palabras disponibles ({bankTiles.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {bankTiles.map((tile) => (
                    <button
                      key={tile.uid}
                      type="button"
                      onClick={() => handlePickFromBank(tile)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F4EDE0] dark:bg-[#18264E] border border-[#B8860B]/30 dark:border-[#E2B44B]/25 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] hover:bg-[#EAE0CD] dark:hover:bg-[#223468] active:scale-[0.97] transition cursor-pointer"
                    >
                      {tile.text}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Game action bar */}
            {status !== 'solved' && (
              <div className="pt-3 border-t border-[#141E38]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleHint}
                    disabled={bankTiles.length === 0}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4 shrink-0" />
                    <span>Pista</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setupRound(targetWords)}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Reiniciar</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCheck}
                  disabled={bankTiles.length > 0}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-semibold disabled:opacity-40 hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap cursor-pointer"
                >
                  Comprobar
                </button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-[#5A6582] dark:text-[#B5C0DB]">
            No hay versículos disponibles para jugar en este capítulo.
          </p>
        )}
      </section>

      {/* Side panel: Upcoming game modes roadmap */}
      <aside className="lg:col-span-4 rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-scripture text-lg font-semibold text-[#141E38] dark:text-[#F6F1E7]">
            Próximos juegos
          </h2>
          <Award className="w-5 h-5 text-[#B8860B] dark:text-[#E2B44B]" aria-hidden="true" />
        </div>

        <p className="text-xs leading-relaxed text-[#5A6582] dark:text-[#B5C0DB]">
          En esta primera etapa ya puedes disfrutar <strong>Ordenar el versículo</strong>. Paso a paso iremos abriendo los demás modos sobre cada capítulo:
        </p>

        <div className="divide-y divide-[#141E38]/10 dark:divide-white/10">
          {upcomingGames.map((g) => (
            <div key={g.title} className="py-3 first:pt-0 last:pb-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                  {g.title}
                </p>
                <span className="text-xs text-[#8C6407] dark:text-[#E2B44B] whitespace-nowrap shrink-0">
                  En preparación
                </span>
              </div>
              <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB] leading-relaxed">
                {g.desc}
              </p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
