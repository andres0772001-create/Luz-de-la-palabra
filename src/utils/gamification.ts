import { BadgeDef, UserProgress } from '../types/bible';
import { getLocalDateKey } from './storage';

export interface LevelInfo {
  level: number;
  title: string;
  minPoints: number;
  nextPoints: number | null;
}

const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Peregrino de la Aurora', minPoints: 0, nextPoints: 60 },
  { level: 2, title: 'Buscador de Luz', minPoints: 60, nextPoints: 160 },
  { level: 3, title: 'Lector Sereno', minPoints: 160, nextPoints: 320 },
  { level: 4, title: 'Guardián de la Lámpara', minPoints: 320, nextPoints: 600 },
  { level: 5, title: 'Escriba del Vitral', minPoints: 600, nextPoints: 1000 },
  { level: 6, title: 'Mensajero de la Palabra', minPoints: 1000, nextPoints: null },
];

export const BADGE_CATALOG: BadgeDef[] = [
  {
    id: 'primera_lectura',
    title: 'Primera Lámpara',
    description: 'Completaste la lectura de tu primer capítulo bíblico.',
  },
  {
    id: 'primer_verso',
    title: 'Hilo de Oro',
    description: 'Ordenaste tu primer versículo palabra por palabra.',
  },
  {
    id: 'cinco_versos',
    title: 'Memoria Viva',
    description: 'Ordenaste cinco versículos de la Escritura.',
  },
  {
    id: 'tres_dias',
    title: 'Luz Constante',
    description: 'Caminaste con la Palabra durante tres días seguidos.',
  },
  {
    id: 'corazon_fiel',
    title: 'Tesoro Guardado',
    description: 'Guardaste tu primer versículo favorito en el dispositivo.',
  },
];

export function getLevelInfo(points: number): LevelInfo {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (points >= lvl.minPoints) current = lvl;
  }
  return current;
}

function getYesterdayKey(today = new Date()): string {
  const prev = new Date(today);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateKey(prev);
}

/**
 * Actualiza racha diaria de forma amable y sin castigos:
 * Si ya estuvo activo hoy, conserva la racha.
 * Si estuvo activo ayer, suma 1 día.
 * Si dejó pasar días, reinicia con serenidad en 1 día sin quitar puntos ni insignias.
 */
export function touchDailyActivity(progress: UserProgress, today = new Date()): UserProgress {
  const todayKey = getLocalDateKey(today);
  if (progress.lastActiveDate === todayKey) {
    return progress;
  }
  const yesterdayKey = getYesterdayKey(today);
  const nextStreak =
    progress.lastActiveDate === yesterdayKey ? progress.streakDays + 1 : 1;
  const badges = new Set(progress.badges);
  if (nextStreak >= 3) badges.add('tres_dias');

  return {
    ...progress,
    streakDays: nextStreak,
    lastActiveDate: todayKey,
    badges: Array.from(badges),
  };
}

export function evaluateBadges(
  progress: UserProgress,
  favoritesCount: number
): UserProgress {
  const badges = new Set(progress.badges);
  if (progress.chaptersRead.length >= 1) badges.add('primera_lectura');
  if (progress.versesOrdered >= 1) badges.add('primer_verso');
  if (progress.versesOrdered >= 5) badges.add('cinco_versos');
  if (progress.streakDays >= 3) badges.add('tres_dias');
  if (favoritesCount >= 1) badges.add('corazon_fiel');

  return {
    ...progress,
    badges: Array.from(badges),
  };
}
