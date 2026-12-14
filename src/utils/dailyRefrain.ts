import { BOOKS_BY_ID } from '../data/catholicCanon';
import { BibleBookMeta, BibleChapter, BibleVerse } from '../types/bible';
import { getLocalDateKey } from './storage';

export interface DailyRefrain {
  dateKey: string;
  book: BibleBookMeta;
  chapter: number;
  verse: BibleVerse;
  esMuestra: boolean;
  traduccion: string;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyRefrain(
  chaptersMap: Record<string, BibleChapter>,
  translationLabel: string,
  date = new Date()
): DailyRefrain | null {
  const dateKey = getLocalDateKey(date);
  const allChapters = Object.values(chaptersMap).filter(
    (c) => c.versiculos && c.versiculos.length > 0 && BOOKS_BY_ID[c.libroId]
  );
  if (allChapters.length === 0) return null;

  // Prefer imported chapters if the user has imported any, otherwise use sample chapters
  const importedChapters = allChapters.filter((c) => !c.esMuestra);
  const pool = importedChapters.length > 0 ? importedChapters : allChapters;

  // Deterministic book/chapter and verse pick for the entire calendar day
  const sortedPool = [...pool].sort((a, b) => {
    const orderA = BOOKS_BY_ID[a.libroId]?.order ?? 999;
    const orderB = BOOKS_BY_ID[b.libroId]?.order ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.capitulo - b.capitulo;
  });

  const daySeed = hashString(`luz_palabra_${dateKey}`);
  const chosenChapter = sortedPool[daySeed % sortedPool.length];
  const verseSeed = hashString(`verso_${dateKey}_${chosenChapter.libroId}_${chosenChapter.capitulo}`);
  const chosenVerse =
    chosenChapter.versiculos[verseSeed % chosenChapter.versiculos.length];

  const book = BOOKS_BY_ID[chosenChapter.libroId];
  return {
    dateKey,
    book,
    chapter: chosenChapter.capitulo,
    verse: chosenVerse,
    esMuestra: Boolean(chosenChapter.esMuestra),
    traduccion: chosenChapter.traduccion || translationLabel,
  };
}

export function formatSpanishDate(date = new Date()): string {
  try {
    const formatted = new Intl.DateTimeFormat('es-419', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(date);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  } catch {
    return getLocalDateKey(date);
  }
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderVerseCardImage(
  refrain: DailyRefrain,
  angelImageUrl: string
): Promise<Blob> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  // Midnight blue to dawn rose celestial gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0B132B');
  bgGrad.addColorStop(0.62, '#132046');
  bgGrad.addColorStop(1, '#2D213D');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Soft dawn rose radial glow behind emblem
  const glow = ctx.createRadialGradient(width / 2, 320, 30, width / 2, 320, 420);
  glow.addColorStop(0, 'rgba(226, 180, 75, 0.25)');
  glow.addColorStop(0.5, 'rgba(201, 106, 123, 0.12)');
  glow.addColorStop(1, 'rgba(11, 19, 43, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Ornamental gold outer double frame
  ctx.strokeStyle = '#D9AA46';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.strokeStyle = 'rgba(217, 170, 70, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Corner diamonds
  const corners = [
    [64, 64],
    [width - 64, 64],
    [64, height - 64],
    [width - 64, height - 64],
  ];
  ctx.fillStyle = '#E2B44B';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 10, cy);
    ctx.lineTo(cx, cy + 10);
    ctx.lineTo(cx - 10, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Try loading angel artwork inside a circular gold medallion
  const imgSize = 270;
  const imgX = width / 2;
  const imgY = 250;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = angelImageUrl;
    });

    ctx.save();
    ctx.beginPath();
    ctx.arc(imgX, imgY, imgSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, imgX - imgSize / 2, imgY - imgSize / 2, imgSize, imgSize);
    ctx.restore();

    ctx.strokeStyle = '#E2B44B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(imgX, imgY, imgSize / 2 + 4, 0, Math.PI * 2);
    ctx.stroke();
  } catch {
    // Fallback celestial sun medallion if image fails
    ctx.strokeStyle = '#E2B44B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(imgX, imgY, 90, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Kicker label
  ctx.fillStyle = '#E2B44B';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESTRIBILLO DEL DÍA', width / 2, 462);

  // Verse text in Lora serif
  const verseText = `«${refrain.verse.texto}»`;
  let fontSize = 44;
  if (verseText.length > 180) fontSize = 34;
  else if (verseText.length > 120) fontSize = 38;

  ctx.fillStyle = '#FAF6EE';
  ctx.font = `italic 500 ${fontSize}px "Lora", Georgia, serif`;
  const lines = wrapText(ctx, verseText, width - 210);
  const lineHeight = fontSize * 1.48;
  const blockHeight = lines.length * lineHeight;
  const startY = Math.max(545, 760 - blockHeight / 2);

  lines.forEach((line, i) => {
    ctx.fillText(line, width / 2, startY + i * lineHeight);
  });

  // Citation
  const citationY = Math.min(height - 230, startY + blockHeight + 56);
  ctx.fillStyle = '#E6A0AD';
  ctx.font = '600 30px "Lora", Georgia, serif';
  ctx.fillText(
    `${refrain.book.name} (${refrain.book.abbr}) ${refrain.chapter}, ${refrain.verse.versiculo}`,
    width / 2,
    citationY
  );

  // Divider line
  ctx.strokeStyle = 'rgba(226, 180, 75, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 120, height - 150);
  ctx.lineTo(width / 2 + 120, height - 150);
  ctx.stroke();

  // Footer branding
  ctx.fillStyle = '#D7DFEE';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Luz de la Palabra', width / 2, height - 108);

  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('No se pudo generar la imagen'));
    }, 'image/png');
  });
}
