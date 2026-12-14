import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, Gamepad2, Moon, Sun } from 'lucide-react';
import { BibliaView } from './components/BibliaView';
import { CaminoView } from './components/CaminoView';
import { CelestialLightRays } from './components/CelestialMotifs';
import { HoyView } from './components/HoyView';
import { JugarView } from './components/JugarView';
import { BOOKS_BY_ID } from './data/catholicCanon';
import { SAMPLE_CHAPTERS } from './data/sampleTorresAmat';
import { useSpeechReader } from './hooks/useSpeechReader';
import {
  BibleBookMeta,
  BibleChapter,
  BibleVerse,
  FavoriteVerse,
  FontSizeOption,
  TabId,
  ThemeMode,
  TranslationId,
  UserProgress,
  VerseNote,
} from './types/bible';
import { getDailyRefrain } from './utils/dailyRefrain';
import { evaluateBadges, touchDailyActivity } from './utils/gamification';
import {
  clearImportedChapters,
  loadFavorites,
  loadImportedChapters,
  loadNotes,
  loadProgress,
  saveFavorites,
  saveImportedChapters,
  saveNotes,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('hoy');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [favorites, setFavorites] = useState<FavoriteVerse[]>(() => loadFavorites());
  const [notes, setNotes] = useState<VerseNote[]>(() => loadNotes());
  const [importedChapters, setImportedChapters] = useState<Record<string, BibleChapter>>({});
  const [gameTargetChapterKey, setGameTargetChapterKey] = useState<string>('sal:23');

  const speech = useSpeechReader();

  // Load imported JSON chapters from IndexedDB on mount
  useEffect(() => {
    loadImportedChapters().then((loaded) => {
      if (Object.keys(loaded).length > 0) {
        setImportedChapters(loaded);
      }
    });
  }, []);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.theme === 'dark');
  }, [progress.theme]);

  // Persist progress, favorites, notes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  // Merge sample chapters with imported chapters (imported takes precedence)
  const chaptersMap = useMemo(() => {
    return {
      ...SAMPLE_CHAPTERS,
      ...importedChapters,
    };
  }, [importedChapters]);

  const importedChaptersCount = useMemo(
    () => Object.keys(importedChapters).length,
    [importedChapters]
  );

  const translationLabel =
    progress.translation === 'biblia_jerusalen'
      ? 'Biblia de Jerusalén (Licencia propia)'
      : 'Torres Amat (Dominio Público)';

  const dailyRefrain = useMemo(
    () => getDailyRefrain(chaptersMap, translationLabel),
    [chaptersMap, translationLabel]
  );

  const updateProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress, favCountOverride?: number) => {
      setProgress((prev) => {
        const next = updater(prev);
        return evaluateBadges(next, favCountOverride ?? favorites.length);
      });
    },
    [favorites.length]
  );

  const handleSelectLocation = useCallback(
    (libroId: string, capitulo: number) => {
      speech.stop();
      setProgress((prev) => ({
        ...prev,
        lastLocation: { libroId, capitulo },
      }));
      setGameTargetChapterKey(`${libroId}:${capitulo}`);
    },
    [speech]
  );

  const handleOpenChapterInReader = useCallback(
    (libroId: string, capitulo: number) => {
      handleSelectLocation(libroId, capitulo);
      setActiveTab('biblia');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [handleSelectLocation]
  );

  const isVerseFavorite = useCallback(
    (libroId: string, capitulo: number, versiculo: number) => {
      const id = `${libroId}:${capitulo}:${versiculo}`;
      return favorites.some((f) => f.id === id);
    },
    [favorites]
  );

  const handleToggleFavorite = useCallback(
    (
      book: BibleBookMeta,
      capitulo: number,
      verse: BibleVerse,
      traduccion: string
    ) => {
      const id = `${book.id}:${capitulo}:${verse.versiculo}`;
      setFavorites((prev) => {
        const exists = prev.some((f) => f.id === id);
        const nextList = exists
          ? prev.filter((f) => f.id !== id)
          : [
              {
                id,
                libroId: book.id,
                libroNombre: book.name,
                abreviatura: book.abbr,
                capitulo,
                versiculo: verse.versiculo,
                texto: verse.texto,
                traduccion,
                savedAt: new Date().toISOString(),
              },
              ...prev,
            ];
        updateProgress((p) => p, nextList.length);
        return nextList;
      });
    },
    [updateProgress]
  );

  const handleSaveNote = useCallback(
    (book: BibleBookMeta, capitulo: number, versiculo: number, notaText: string) => {
      const id = `${book.id}:${capitulo}:${versiculo}`;
      const clean = notaText.trim();
      setNotes((prev) => {
        if (!clean) {
          return prev.filter((n) => n.id !== id);
        }
        const existingIdx = prev.findIndex((n) => n.id === id);
        const item: VerseNote = {
          id,
          libroId: book.id,
          libroNombre: book.name,
          abreviatura: book.abbr,
          capitulo,
          versiculo,
          nota: clean,
          updatedAt: new Date().toISOString(),
        };
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = item;
          return copy;
        }
        return [item, ...prev];
      });
    },
    []
  );

  const handleMarkChapterRead = useCallback(
    (libroId: string, capitulo: number) => {
      const key = `${libroId}:${capitulo}`;
      updateProgress((prev) => {
        if (prev.chaptersRead.includes(key)) return prev;
        const touched = touchDailyActivity(prev);
        return {
          ...touched,
          points: touched.points + 25,
          chaptersRead: [...touched.chaptersRead, key],
        };
      });
    },
    [updateProgress]
  );

  const handleVerseSolved = useCallback(() => {
    updateProgress((prev) => {
      const touched = touchDailyActivity(prev);
      return {
        ...touched,
        points: touched.points + 20,
        versesOrdered: touched.versesOrdered + 1,
      };
    });
  }, [updateProgress]);

  const handleImportChapters = useCallback(async (chapters: BibleChapter[]) => {
    await saveImportedChapters(chapters);
    setImportedChapters((prev) => {
      const next = { ...prev };
      for (const ch of chapters) {
        next[`${ch.libroId}:${ch.capitulo}`] = ch;
      }
      return next;
    });
    if (chapters.length > 0) {
      const first = chapters[0];
      if (BOOKS_BY_ID[first.libroId]) {
        setProgress((prev) => ({
          ...prev,
          lastLocation: { libroId: first.libroId, capitulo: first.capitulo },
        }));
      }
    }
  }, []);

  const handleClearImported = useCallback(async () => {
    await clearImportedChapters();
    setImportedChapters({});
  }, []);

  const handleOpenImport = useCallback(() => {
    setActiveTab('camino');
    setTimeout(() => {
      document.getElementById('importador-json')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }, []);

  const handleSwitchTab = (tab: TabId) => {
    if (tab !== activeTab) {
      speech.stop();
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'hoy', label: 'Hoy', icon: Sun },
    { id: 'biblia', label: 'Biblia', icon: BookOpen },
    { id: 'jugar', label: 'Jugar', icon: Gamepad2 },
    { id: 'camino', label: 'Mi camino', icon: Compass },
  ];

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-12">
      <CelestialLightRays />

      {/* Top Navigation Bar: 3-zone contract on desktop, compact clean header on mobile */}
      <header className="border-b border-[#B8860B]/20 dark:border-[#E2B44B]/20 bg-[#FAF6EE]/90 dark:bg-[#0B132B]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchTab('hoy')}
            className="font-scripture text-lg sm:text-xl font-bold tracking-tight text-[#141E38] dark:text-[#FAF6EE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Luz de la Palabra
          </button>

          {/* Zone 2: Desktop clean single-line text nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSwitchTab(item.id)}
                  className={`min-h-[44px] text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                    active
                      ? 'border-[#B8860B] dark:border-[#E2B44B] text-[#141E38] dark:text-[#FAF6EE]'
                      : 'border-transparent text-[#5A6582] dark:text-[#B5C0DB] hover:text-[#141E38] dark:hover:text-[#FAF6EE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary theme toggle action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                setProgress((prev) => ({
                  ...prev,
                  theme: prev.theme === 'light' ? 'dark' : 'light',
                }))
              }
              aria-label={
                progress.theme === 'light'
                  ? 'Cambiar a modo Azul Noche'
                  : 'Cambiar a modo Marfil claro'
              }
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#B8860B]/30 dark:border-[#E2B44B]/30 text-xs font-semibold text-[#141E38] dark:text-[#FAF6EE] flex items-center gap-2 hover:bg-[#B8860B]/10 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              {progress.theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4 text-[#141E38] shrink-0" />
                  <span className="hidden sm:inline">Azul Noche</span>
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4 text-[#E2B44B] shrink-0" />
                  <span className="hidden sm:inline">Marfil</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'hoy' && (
          <HoyView
            refrain={dailyRefrain}
            isFavorite={
              dailyRefrain
                ? isVerseFavorite(
                    dailyRefrain.book.id,
                    dailyRefrain.chapter,
                    dailyRefrain.verse.versiculo
                  )
                : false
            }
            onToggleFavorite={() => {
              if (!dailyRefrain) return;
              handleToggleFavorite(
                dailyRefrain.book,
                dailyRefrain.chapter,
                dailyRefrain.verse,
                dailyRefrain.traduccion
              );
            }}
            onReadChapter={handleOpenChapterInReader}
            speechStatus={speech.status}
            speechSupported={speech.supported}
            onListenRefrain={() => {
              if (!dailyRefrain) return;
              speech.playVerses([dailyRefrain.verse]);
              updateProgress((prev) => touchDailyActivity(prev));
            }}
            onPauseSpeech={speech.pause}
            onResumeSpeech={speech.resume}
            onStopSpeech={speech.stop}
            progress={progress}
            importedChaptersCount={importedChaptersCount}
            onOpenImport={handleOpenImport}
          />
        )}

        {activeTab === 'biblia' && (
          <BibliaView
            selectedBookId={progress.lastLocation.libroId}
            selectedChapter={progress.lastLocation.capitulo}
            onSelectLocation={handleSelectLocation}
            chaptersMap={chaptersMap}
            translationLabel={translationLabel}
            fontSize={progress.fontSize}
            onChangeFontSize={(fontSize: FontSizeOption) =>
              setProgress((prev) => ({ ...prev, fontSize }))
            }
            isFavorite={isVerseFavorite}
            onToggleFavorite={handleToggleFavorite}
            notes={notes}
            onSaveNote={handleSaveNote}
            chaptersRead={progress.chaptersRead}
            onMarkChapterRead={handleMarkChapterRead}
            onPlayChapterGame={(libroId, capitulo) => {
              setGameTargetChapterKey(`${libroId}:${capitulo}`);
              handleSwitchTab('jugar');
            }}
            onOpenImport={handleOpenImport}
            speech={speech}
          />
        )}

        {activeTab === 'jugar' && (
          <JugarView
            chaptersMap={chaptersMap}
            preferredChapterKey={gameTargetChapterKey}
            soundEnabled={progress.soundEnabled}
            versesOrdered={progress.versesOrdered}
            onVerseSolved={handleVerseSolved}
            onOpenChapter={handleOpenChapterInReader}
          />
        )}

        {activeTab === 'camino' && (
          <CaminoView
            progress={progress}
            chaptersMap={chaptersMap}
            importedChaptersCount={importedChaptersCount}
            favorites={favorites}
            notes={notes}
            onRemoveFavorite={(id) =>
              setFavorites((prev) => prev.filter((f) => f.id !== id))
            }
            onRemoveNote={(id) => setNotes((prev) => prev.filter((n) => n.id !== id))}
            onOpenLocation={handleOpenChapterInReader}
            onImportChapters={handleImportChapters}
            onClearImported={handleClearImported}
            onChangeTranslation={(translation: TranslationId) =>
              setProgress((prev) => ({ ...prev, translation }))
            }
            onChangeTheme={(theme: ThemeMode) =>
              setProgress((prev) => ({ ...prev, theme }))
            }
            onChangeFontSize={(fontSize: FontSizeOption) =>
              setProgress((prev) => ({ ...prev, fontSize }))
            }
            onToggleSound={() =>
              setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Tab Bar (md:hidden) — 64px height (<10% mobile viewport) */}
      <nav
        aria-label="Menú inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF6EE]/95 dark:bg-[#0B132B]/95 backdrop-blur-md border-t border-[#B8860B]/25 dark:border-[#E2B44B]/25 pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors cursor-pointer ${
                  active
                    ? 'text-[#9E6F08] dark:text-[#E2B44B]'
                    : 'text-[#5A6582] dark:text-[#98A6C7]'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
