import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Heart,
  Image as ImageIcon,
  Pause,
  Play,
  Share2,
  Square,
  Sun,
  X,
} from 'lucide-react';
import { BOOKS_BY_ID } from '../data/catholicCanon';
import {
  DailyRefrain,
  formatSpanishDate,
  renderVerseCardImage,
} from '../utils/dailyRefrain';
import { SpeechStatus } from '../hooks/useSpeechReader';
import { UserProgress } from '../types/bible';
import { getLevelInfo } from '../utils/gamification';
import {
  ANGEL_ARTWORK_URL,
  AngelMedallion,
  GoldCornerOrnament,
  StainedGlassBanner,
} from './CelestialMotifs';

interface HoyViewProps {
  refrain: DailyRefrain | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onReadChapter: (libroId: string, capitulo: number) => void;
  speechStatus: SpeechStatus;
  speechSupported: boolean;
  onListenRefrain: () => void;
  onPauseSpeech: () => void;
  onResumeSpeech: () => void;
  onStopSpeech: () => void;
  progress: UserProgress;
  importedChaptersCount: number;
  onOpenImport: () => void;
}

export function HoyView({
  refrain,
  isFavorite,
  onToggleFavorite,
  onReadChapter,
  speechStatus,
  speechSupported,
  onListenRefrain,
  onPauseSpeech,
  onResumeSpeech,
  onStopSpeech,
  progress,
  importedChaptersCount,
  onOpenImport,
}: HoyViewProps) {
  const [sharePreviewUrl, setSharePreviewUrl] = useState<string | null>(null);
  const [shareBlob, setShareBlob] = useState<Blob | null>(null);
  const [renderingImage, setRenderingImage] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);

  const levelInfo = getLevelInfo(progress.points);
  const lastBook = BOOKS_BY_ID[progress.lastLocation.libroId];
  const todayLabel = formatSpanishDate(new Date());

  const handleCreateImage = async () => {
    if (!refrain) return;
    setRenderingImage(true);
    setShareMessage(null);
    try {
      const blob = await renderVerseCardImage(refrain, ANGEL_ARTWORK_URL);
      const url = URL.createObjectURL(blob);
      setShareBlob(blob);
      setSharePreviewUrl(url);
    } catch {
      setShareMessage('No se pudo generar la imagen en este navegador.');
    } finally {
      setRenderingImage(false);
    }
  };

  const handleClosePreview = () => {
    if (sharePreviewUrl) URL.revokeObjectURL(sharePreviewUrl);
    setSharePreviewUrl(null);
    setShareBlob(null);
    setShareMessage(null);
  };

  const handleDownloadImage = () => {
    if (!sharePreviewUrl || !refrain) return;
    const a = document.createElement('a');
    a.href = sharePreviewUrl;
    a.download = `luz-de-la-palabra-${refrain.book.id}-${refrain.chapter}-${refrain.verse.versiculo}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setShareMessage('Imagen guardada en tu dispositivo.');
  };

  const handleNativeShare = async () => {
    if (!shareBlob || !refrain) return;
    const file = new File(
      [shareBlob],
      `luz-de-la-palabra-${refrain.book.id}.png`,
      { type: 'image/png' }
    );
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: 'Luz de la Palabra',
          text: `«${refrain.verse.texto}» (${refrain.book.abbr} ${refrain.chapter}, ${refrain.verse.versiculo})`,
          files: [file],
        });
        return;
      } catch {
        // User cancelled or share unsupported, fallback to download
      }
    }
    handleDownloadImage();
  };

  const firstLetter = refrain ? refrain.verse.texto.charAt(0) : '';
  const restOfVerse = refrain ? refrain.verse.texto.slice(1) : '';

  return (
    <div className="space-y-6">
      {/* Main 12-col responsive desktop grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Dominant Focal Anchor: Estribillo del día */}
        <section
          aria-label="Estribillo del día"
          className="lg:col-span-8 illuminated-frame rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] overflow-hidden flex flex-col justify-between"
        >
          {/* Stained Glass Arch Header */}
          <div className="relative h-44 sm:h-52 w-full">
            <StainedGlassBanner className="w-full h-full" />
            <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-wide text-[#E2B44B]">
                  Estribillo del día · {todayLabel}
                </p>
                <h1 className="font-scripture text-2xl sm:text-3xl font-semibold text-[#FAF6EE] text-balance">
                  Luz para tu jornada
                </h1>
              </div>
              <AngelMedallion className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" />
            </div>
          </div>

          {/* Illuminated Manuscript Body */}
          <div className="relative px-6 py-7 sm:px-9 sm:py-9 flex-1 flex flex-col justify-between">
            <GoldCornerOrnament className="absolute top-3 left-3" />
            <GoldCornerOrnament className="absolute top-3 right-3" flipX />
            <GoldCornerOrnament className="absolute bottom-3 left-3" flipY />
            <GoldCornerOrnament className="absolute bottom-3 right-3" flipX flipY />

            {refrain ? (
              <div className="space-y-6 my-auto">
                {/* Unboxed metadata line */}
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                  <span>{refrain.book.section}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {refrain.esMuestra
                      ? 'Texto de muestra (Torres Amat · dominio público)'
                      : refrain.traduccion}
                  </span>
                </div>

                {/* Verse with illuminated initial drop cap */}
                <blockquote className="font-scripture text-xl sm:text-2xl leading-relaxed text-[#141E38] dark:text-[#F6F1E7] tracking-[0.005em]">
                  <span className="float-left mr-3 mt-1 font-scripture text-5xl sm:text-6xl font-bold leading-none text-[#B8860B] dark:text-[#E2B44B] select-none">
                    {firstLetter}
                  </span>
                  {restOfVerse}
                </blockquote>

                <div className="pt-1 flex items-center justify-between border-t border-[#B8860B]/20 dark:border-[#E2B44B]/20">
                  <p className="font-scripture italic text-base sm:text-lg font-semibold text-[#9E6F08] dark:text-[#E2B44B]">
                    {refrain.book.name} ({refrain.book.abbr}) {refrain.chapter}, {refrain.verse.versiculo}
                  </p>
                  <span className="text-xs text-[#6B7692] dark:text-[#A3B0CE]">
                    Cambia cada día
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#5A6582] dark:text-[#B5C0DB]">
                No hay pasajes disponibles en este momento.
              </p>
            )}

            {/* Primary & Contextual Actions */}
            {refrain && (
              <div className="mt-7 pt-5 border-t border-[#141E38]/10 dark:border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Escuchar */}
                {speechSupported ? (
                  speechStatus === 'idle' ? (
                    <button
                      type="button"
                      onClick={onListenRefrain}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] font-medium text-sm flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 shrink-0" />
                      <span>Escuchar</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={speechStatus === 'playing' ? onPauseSpeech : onResumeSpeech}
                        className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] font-medium text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        {speechStatus === 'playing' ? (
                          <>
                            <Pause className="w-4 h-4 shrink-0" />
                            <span>Pausar</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 shrink-0" />
                            <span>Seguir</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={onStopSpeech}
                        aria-label="Detener audio"
                        className="min-h-[44px] min-w-[44px] rounded-xl border border-[#141E38]/15 dark:border-white/15 flex items-center justify-center text-[#141E38] dark:text-[#F6F1E7] cursor-pointer"
                      >
                        <Square className="w-4 h-4" />
                      </button>
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    disabled
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-xs text-[#6B7692] dark:text-[#98A6C7] whitespace-nowrap"
                  >
                    Audio no disponible
                  </button>
                )}

                {/* Guardar */}
                <button
                  type="button"
                  onClick={onToggleFavorite}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer ${
                    isFavorite
                      ? 'border-[#C96A7B] bg-[#C96A7B]/12 text-[#9F3D50] dark:text-[#F09EAD] dark:border-[#E08B9A]'
                      : 'border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7] hover:bg-[#141E38]/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Heart className={`w-4 h-4 shrink-0 ${isFavorite ? 'fill-current' : ''}`} />
                  <span>{isFavorite ? 'Guardado' : 'Guardar'}</span>
                </button>

                {/* Compartir como imagen */}
                <button
                  type="button"
                  onClick={handleCreateImage}
                  disabled={renderingImage}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-[#141E38] dark:text-[#F6F1E7] hover:bg-[#141E38]/5 dark:hover:bg-white/5 font-medium text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  <span>{renderingImage ? 'Creando...' : 'Imagen'}</span>
                </button>

                {/* Leer capítulo completo */}
                <button
                  type="button"
                  onClick={() => onReadChapter(refrain.book.id, refrain.chapter)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#B8860B]/14 dark:bg-[#E2B44B]/18 border border-[#B8860B]/35 dark:border-[#E2B44B]/40 text-[#7E5904] dark:text-[#F3D17A] font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#B8860B]/20 active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Leer capítulo</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Secondary Column: Camino y continuidad sin culpa */}
        <aside className="lg:col-span-4 flex flex-col gap-5">
          {/* Tu lámpara hoy */}
          <div className="rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/25 dark:border-[#E2B44B]/25 p-6 space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-[#5A6582] dark:text-[#B5C0DB]">
                  Tu camino hoy
                </span>
                <Sun className="w-4 h-4 text-[#B8860B] dark:text-[#E2B44B]" aria-hidden="true" />
              </div>

              <div>
                <p className="font-scripture text-xl font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                  {levelInfo.title}
                </p>
                <p className="mt-1 text-sm text-[#5A6582] dark:text-[#B5C0DB] tabular-nums">
                  {progress.points} puntos de luz · Racha de {progress.streakDays}{' '}
                  {progress.streakDays === 1 ? 'día' : 'días'}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[#47526E] dark:text-[#C5CFE6]">
                {progress.streakDays > 0
                  ? 'Camina a tu ritmo. Cada lectura suma paz y claridad, sin prisas ni presiones.'
                  : 'Hoy es un buen comienzo para abrir la Escritura con serenidad.'}
              </p>
            </div>

            {/* Continue reading */}
            {lastBook && (
              <div className="pt-4 border-t border-[#141E38]/10 dark:border-white/10 space-y-3">
                <p className="text-xs text-[#5A6582] dark:text-[#B5C0DB]">
                  Última lectura · {lastBook.name} {progress.lastLocation.capitulo}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onReadChapter(
                      progress.lastLocation.libroId,
                      progress.lastLocation.capitulo
                    )
                  }
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#1D2D5E] dark:text-[#F6F1E7] dark:border dark:border-[#E2B44B]/30 font-medium text-sm flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Continuar lectura</span>
                </button>
              </div>
            )}
          </div>

          {/* Transparent Data Source Card */}
          <div className="rounded-3xl bg-[#F4EDE0] dark:bg-[#162347] border border-[#141E38]/10 dark:border-white/10 p-5 space-y-3">
            <p className="text-sm font-semibold text-[#141E38] dark:text-[#F6F1E7]">
              {importedChaptersCount > 0
                ? `${importedChaptersCount} capítulos importados en el dispositivo`
                : 'Modo de muestra · Torres Amat'}
            </p>
            <p className="text-xs leading-relaxed text-[#47526E] dark:text-[#B9C2D9]">
              {importedChaptersCount > 0
                ? 'Tus textos bíblicos se guardan localmente en este dispositivo y nunca se generan con inteligencia artificial.'
                : 'Actualmente lees pasajes de muestra de dominio público. Puedes cargar la Biblia completa en formato JSON cuando gustes.'}
            </p>
            <button
              type="button"
              onClick={onOpenImport}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#B8860B]/40 dark:border-[#E2B44B]/40 text-xs font-semibold text-[#7E5904] dark:text-[#F3D17A] hover:bg-[#B8860B]/10 transition whitespace-nowrap cursor-pointer"
            >
              {importedChaptersCount > 0 ? 'Gestionar archivos JSON' : 'Importar Biblia en JSON'}
            </button>
          </div>
        </aside>
      </div>

      {/* Share Image Modal */}
      {sharePreviewUrl && refrain && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compartir estribillo como imagen"
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF8] dark:bg-[#121D3D] border border-[#B8860B]/40 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-scripture text-lg font-semibold text-[#141E38] dark:text-[#F6F1E7]">
                Estampa del día
              </h2>
              <button
                type="button"
                onClick={handleClosePreview}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#47526E] dark:text-[#B9C2D9] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#B8860B]/30 bg-[#0B132B]">
              <img
                src={sharePreviewUrl}
                alt={`Estribillo ${refrain.book.abbr} ${refrain.chapter}, ${refrain.verse.versiculo}`}
                className="w-full max-h-[55vh] object-contain mx-auto"
              />
            </div>

            {shareMessage && (
              <p className="text-xs text-center text-[#7E5904] dark:text-[#E2B44B]">
                {shareMessage}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownloadImage}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#141E38]/15 dark:border-white/15 text-sm font-medium text-[#141E38] dark:text-[#F6F1E7] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Descargar PNG</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#141E38] text-[#FAF6EE] dark:bg-[#E2B44B] dark:text-[#0B132B] text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>Compartir</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
