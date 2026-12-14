import React, { useState } from 'react';

export const ANGEL_ARTWORK_URL = '/src/assets/images/angel_luz_iluminada_1796748368073.jpg';
export const STAINED_GLASS_URL = '/src/assets/images/vitral_cielo_dorado_1796748368936.jpg';

export function GoldCornerOrnament({
  className = '',
  flipX = false,
  flipY = false,
}: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const transform = `${flipX ? 'scaleX(-1)' : ''} ${flipY ? 'scaleY(-1)' : ''}`.trim();
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      style={transform ? { transform } : undefined}
      className={`w-8 h-8 pointer-events-none text-[#B8860B] dark:text-[#E2B44B] ${className}`}
    >
      <path
        d="M4 36V12C4 7.58172 7.58172 4 12 4H36"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M10 26V14C10 11.7909 11.7909 10 14 10H26"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.45"
      />
      <path
        d="M8 8L14 14M16 7C16 9.5 14 11 11.5 11M7 16C9.5 16 11 14 11 11.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.65"
      />
      <circle cx="8" cy="8" r="2" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function AngelMedallion({ className = '' }: { className?: string }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden rounded-full border-2 border-[#C9962B]/60 dark:border-[#E2B44B]/60 shadow-md bg-gradient-to-b from-[#0B132B] via-[#17254E] to-[#3B2643] flex items-center justify-center ${className}`}
    >
      {!imgError ? (
        <img
          src={ANGEL_ARTWORK_URL}
          alt="Ilustración original de ángel con lámpara dorada"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <svg viewBox="0 0 64 64" className="w-10 h-10 text-[#E2B44B]" fill="none" aria-hidden="true">
          <circle cx="32" cy="20" r="7" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M32 10C22 10 14 18 14 28M32 10C42 10 50 18 50 28"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M22 31C22 27 26.5 25 32 25C37.5 25 42 27 42 31L45 50H19L22 31Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M20 26C13 21 8 24 10 32C12 37 18 38 22 35M44 26C51 21 56 24 54 32C52 37 46 38 42 35"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      )}
    </div>
  );
}

export function StainedGlassBanner({ className = '' }: { className?: string }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0B132B] via-[#17254E] to-[#3D253E] ${className}`}
    >
      {!imgError ? (
        <img
          src={STAINED_GLASS_URL}
          alt="Vitral celestial con rayos de luz del amanecer"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6">
          <svg viewBox="0 0 240 120" className="w-48 h-24 text-[#E2B44B]/70" fill="none" aria-hidden="true">
            <circle cx="120" cy="60" r="46" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="120" cy="60" r="30" stroke="currentColor" strokeWidth="1.2" />
            <path
              d="M120 14V106M74 60H166M87 27L153 93M153 27L87 93"
              stroke="currentColor"
              strokeWidth="1"
            />
          </svg>
        </div>
      )}
      {/* Measured scrim for crisp text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/90 via-[#0B132B]/40 to-[#0B132B]/25 pointer-events-none" />
    </div>
  );
}

export function CelestialLightRays() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
    >
      <div
        className="animate-celestial absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full blur-3xl opacity-40 dark:opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(226, 180, 75, 0.28) 0%, rgba(201, 106, 123, 0.14) 45%, transparent 75%)',
        }}
      />
    </div>
  );
}
