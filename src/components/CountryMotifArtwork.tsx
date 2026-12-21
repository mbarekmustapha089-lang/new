import React, { useId } from 'react';
import { CountryMotifId, HangerShapeId } from '../types/shop';

interface CountryMotifArtworkProps {
  motifId: CountryMotifId;
  shape?: HangerShapeId;
  customLabel?: string;
  customImageUrl?: string;
  customImageScale?: number;
  scentName?: string;
  compact?: boolean;
}

export const CountryMotifArtwork: React.FC<CountryMotifArtworkProps> = ({
  motifId,
  shape = 'viereck',
  customLabel,
  customImageUrl,
  customImageScale = 1,
  scentName,
  compact = false,
}) => {
  const clipUid = useId().replace(/:/g, '');

  const renderCustomShapePreview = () => {
    if (shape === 'rund' || shape === 'dreieck') {
      const clipId = `${clipUid}_${shape}`;
      const isRound = shape === 'rund';
      const outline = isRound ? <circle cx="100" cy="100" r="78" /> : <path d="M100 18 L184 174 H16 Z" />;
      return (
        <div className="relative flex flex-col items-center">
          <div className="w-px h-6 bg-[#C4B49D]" />
          <svg viewBox="0 0 200 200" className={`${compact ? 'w-32 h-32' : 'w-48 h-48'} drop-shadow-sm`} role="img" aria-label={isRound ? 'Runder Duftanhänger' : 'Dreieckiger Duftanhänger'}>
            <defs><clipPath id={clipId}>{outline}</clipPath></defs>
            {React.cloneElement(outline, { fill: '#FAF6EE', stroke: '#DDD2C0', strokeWidth: 2.5, strokeLinejoin: 'round' })}
            <circle cx="100" cy={isRound ? "18" : "34"} r="4.5" fill="#EDE5D6" stroke="#B8A58B" strokeWidth="1.5" />
            {customImageUrl ? <image href={customImageUrl} x="22" y="22" width="156" height="156" preserveAspectRatio="xMidYMid meet" clipPath={`url(#${clipId})`} transform={`translate(${100 * (1 - customImageScale)} ${100 * (1 - customImageScale)}) scale(${customImageScale})`} /> : (
              <g clipPath={`url(#${clipId})`}><rect x="30" y="45" width="140" height="110" rx="8" fill="#F5EFE4" stroke="#C7B8A2" strokeDasharray="4 3" strokeWidth="1.5" /><text x="100" y="105" textAnchor="middle" fill="#786B5D" fontSize="12" fontFamily="sans-serif">Logo</text></g>
            )}
          </svg>
        </div>
      );
    }

    if (shape === 'auto') {
      const clipId = `${clipUid}_auto`;
      return (
        <div className="relative flex flex-col items-center">
          <div className="w-px h-6 bg-[#C4B49D]" />
          <svg
            viewBox="0 0 220 156"
            className={`${compact ? 'w-36 h-24' : 'w-56 h-40'} drop-shadow-sm`}
            role="img"
            aria-label="Auto Duftanhänger Vorschau"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="56" y="48" width="110" height="64" rx="10" />
              </clipPath>
            </defs>
            <path
              d="M22 108 L22 86 C22 76 30 70 46 68 L74 36 C82 27 94 24 114 24 L144 24 C162 24 174 32 184 52 L196 64 C205 68 208 78 208 92 L208 108 C208 118 200 124 188 124 L176 124 A18 18 0 0 1 140 124 L80 124 A18 18 0 0 1 44 124 L34 124 C26 124 22 118 22 108 Z"
              fill="#FAF6EE"
              stroke="#DDD2C0"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="115" cy="34" r="4.5" fill="#EDE5D6" stroke="#B8A58B" strokeWidth="1.5" />
            {customImageUrl ? (
              <image
                href={customImageUrl}
                x="56"
                y="48"
                width="110"
                height="64"
                preserveAspectRatio="xMidYMid meet"
                clipPath={`url(#${clipId})`}
                transform={`translate(${100 * (1 - customImageScale)} ${100 * (1 - customImageScale)}) scale(${customImageScale})`}
              />
            ) : (
              <g>
                <rect
                  x="62"
                  y="52"
                  width="98"
                  height="56"
                  rx="8"
                  fill="#F5EFE4"
                  stroke="#C7B8A2"
                  strokeDasharray="4 3"
                  strokeWidth="1.5"
                />
                <text
                  x="111"
                  y="84"
                  textAnchor="middle"
                  fill="#786B5D"
                  fontSize="12"
                  fontFamily="sans-serif"
                >
                  Logo
                </text>
              </g>
            )}
          </svg>
        </div>
      );
    }

    if (shape === 'haus') {
      const clipId = `${clipUid}_haus`;
      return (
        <div className="relative flex flex-col items-center">
          <div className="w-px h-6 bg-[#C4B49D]" />
          <svg
            viewBox="0 0 190 190"
            className={`${compact ? 'w-32 h-32' : 'w-48 h-48'} drop-shadow-sm`}
            role="img"
            aria-label="Haus Duftanhänger Vorschau"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="48" y="76" width="94" height="82" rx="8" />
              </clipPath>
            </defs>
            <path
              d="M95 16 L174 82 L156 82 L156 172 L34 172 L34 82 L16 82 Z"
              fill="#FAF6EE"
              stroke="#DDD2C0"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="95" cy="38" r="4.5" fill="#EDE5D6" stroke="#B8A58B" strokeWidth="1.5" />
            {customImageUrl ? (
              <image
                href={customImageUrl}
                x="48"
                y="76"
                width="94"
                height="82"
                preserveAspectRatio="xMidYMid meet"
                clipPath={`url(#${clipId})`}
                transform={`translate(${100 * (1 - customImageScale)} ${100 * (1 - customImageScale)}) scale(${customImageScale})`}
              />
            ) : (
              <g>
                <rect
                  x="52"
                  y="80"
                  width="86"
                  height="74"
                  rx="8"
                  fill="#F5EFE4"
                  stroke="#C7B8A2"
                  strokeDasharray="4 3"
                  strokeWidth="1.5"
                />
                <text
                  x="95"
                  y="121"
                  textAnchor="middle"
                  fill="#786B5D"
                  fontSize="12"
                  fontFamily="sans-serif"
                >
                  Logo
                </text>
              </g>
            )}
          </svg>
        </div>
      );
    }

    if (shape === 'herz') {
      const clipId = `${clipUid}_herz`;
      return (
        <div className="relative flex flex-col items-center">
          <div className="w-px h-6 bg-[#C4B49D]" />
          <svg
            viewBox="0 0 190 180"
            className={`${compact ? 'w-32 h-30' : 'w-48 h-44'} drop-shadow-sm`}
            role="img"
            aria-label="Herz Duftanhänger Vorschau"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="50" y="54" width="90" height="76" rx="12" />
              </clipPath>
            </defs>
            <path
              d="M95 164 C95 164 20 116 20 62 C20 34 42 16 66 16 C81 16 91 25 95 34 C99 25 109 16 124 16 C148 16 170 34 170 62 C170 116 95 164 95 164 Z"
              fill="#FAF6EE"
              stroke="#DDD2C0"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="95" cy="44" r="4.5" fill="#EDE5D6" stroke="#B8A58B" strokeWidth="1.5" />
            {customImageUrl ? (
              <image
                href={customImageUrl}
                x="50"
                y="56"
                width="90"
                height="72"
                preserveAspectRatio="xMidYMid meet"
                clipPath={`url(#${clipId})`}
                transform={`translate(${100 * (1 - customImageScale)} ${100 * (1 - customImageScale)}) scale(${customImageScale})`}
              />
            ) : (
              <g>
                <rect
                  x="56"
                  y="58"
                  width="78"
                  height="64"
                  rx="10"
                  fill="#F5EFE4"
                  stroke="#C7B8A2"
                  strokeDasharray="4 3"
                  strokeWidth="1.5"
                />
                <text
                  x="95"
                  y="94"
                  textAnchor="middle"
                  fill="#786B5D"
                  fontSize="12"
                  fontFamily="sans-serif"
                >
                  Logo
                </text>
              </g>
            )}
          </svg>
        </div>
      );
    }

    if (shape === 'trikot') {
      const clipId = `${clipUid}_trikot`;
      return (
        <div className="relative flex flex-col items-center">
          <div className="w-px h-6 bg-[#C4B49D]" />
          <svg
            viewBox="0 0 190 206"
            className={`${compact ? 'w-32 h-34' : 'w-48 h-52'} drop-shadow-sm`}
            role="img"
            aria-label="Trikot Duftanhänger Vorschau"
          >
            <defs>
              <clipPath id={clipId}>
                <rect x="54" y="58" width="82" height="94" rx="10" />
              </clipPath>
            </defs>
            <path
              d="M68 18 Q95 34 122 18 L146 32 L172 68 L148 88 L136 74 L144 174 Q95 192 46 174 L54 74 L42 88 L18 68 L44 32 Z"
              fill="#FAF6EE"
              stroke="#DDD2C0"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="95" cy="36" r="4.5" fill="#EDE5D6" stroke="#B8A58B" strokeWidth="1.5" />
            {customImageUrl ? (
              <image
                href={customImageUrl}
                x="54"
                y="58"
                width="82"
                height="94"
                preserveAspectRatio="xMidYMid meet"
                clipPath={`url(#${clipId})`}
                transform={`translate(${100 * (1 - customImageScale)} ${100 * (1 - customImageScale)}) scale(${customImageScale})`}
              />
            ) : (
              <g>
                <rect
                  x="58"
                  y="62"
                  width="74"
                  height="86"
                  rx="8"
                  fill="#F5EFE4"
                  stroke="#C7B8A2"
                  strokeDasharray="4 3"
                  strokeWidth="1.5"
                />
                <text
                  x="95"
                  y="109"
                  textAnchor="middle"
                  fill="#786B5D"
                  fontSize="12"
                  fontFamily="sans-serif"
                >
                  Logo
                </text>
              </g>
            )}
          </svg>
        </div>
      );
    }

    // Default: 'viereck'
    return (
      <div className="relative flex flex-col items-center">
        <div className="w-px h-6 bg-[#C4B49D]" />
        <div
          className={`relative bg-[#FAF6EE] border border-[#DDD2C0] rounded-xl flex flex-col items-center justify-between shadow-sm ${
            compact ? 'w-32 px-3 pt-4 pb-3 gap-2' : 'w-44 px-5 pt-6 pb-5 gap-3'
          }`}
        >
          <div className="w-2.5 h-2.5 rounded-full border border-[#B8A58B] bg-[#EDE5D6]" />
          {customImageUrl ? (
            <div className="w-28 h-28 rounded-lg overflow-hidden border border-[#DFD5C5] bg-[#FDFBF7] flex items-center justify-center">
              <img
                src={customImageUrl}
                alt="Eigenes Grafik-Motiv"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-1" style={{ transform: `scale(${customImageScale})` }}
              />
            </div>
          ) : (
            <div className="w-28 h-28 rounded-lg border border-dashed border-[#C7B8A2] bg-[#F5EFE4] flex items-center justify-center text-xs text-[#786B5D]">
              Logo
            </div>
          )}
        </div>
      </div>
    );
  };

  if (motifId === 'custom') {
    return (
      <div className={`relative flex flex-col items-center justify-center ${compact ? 'py-2' : 'py-4'}`}>
        {renderCustomShapePreview()}
      </div>
    );
  }

  const renderMotifEmblem = () => {
    switch (motifId) {
      case 'deutschland':
        return (
          <img
            src="/assets/aistudio/deutschland_42316bbc.png"
            alt="Deutschland Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      case 'tuerkei':
        return (
          <img
            src="/assets/aistudio/tuerkei_9277d64c.png"
            alt="Türkei Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      case 'albanien':
        return (
          <img
            src="/assets/aistudio/albanien_3fc65144.png"
            alt="Albanien Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      case 'italien':
        return (
          <img
            src="/assets/aistudio/italien_e9623a42.png"
            alt="Italien Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      case 'griechenland':
        return (
          <img
            src="/assets/aistudio/griechenland_89e3161e.png"
            alt="Griechenland Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      case 'bosnien':
        return (
          <img
            src="/assets/aistudio/bosnien_aa731f14.png"
            alt="Bosnien Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      case 'bulgarien':
        return (
          <img
            src="/assets/aistudio/bulgarien_a65ff44d.png"
            alt="Bulgarien Motiv"
            referrerPolicy="no-referrer"
            className="w-24 h-16 object-contain mix-blend-multiply"
          />
        );
      default:
        return (
          <div className="w-24 h-16 rounded-md border border-dashed border-[#C7B8A2] bg-[#F5EFE4] flex items-center justify-center text-xs text-[#786B5D]">
            Logo
          </div>
        );
    }
  };

  return (
    <div className={`relative flex flex-col items-center justify-center ${compact ? 'py-2' : 'py-4'}`}>
      {/* Linen cord */}
      <div className="w-px h-6 bg-[#C4B49D]" />
      {/* Card Silhouette */}
      <div
        className={`relative bg-[#FAF6EE] border border-[#DDD2C0] rounded-xl flex flex-col items-center justify-between shadow-sm ${
          compact ? 'w-32 px-3 pt-4 pb-3 gap-2' : 'w-44 px-5 pt-6 pb-5 gap-3'
        }`}
      >
        {/* Brass/Wood eyelet */}
        <div className="w-2.5 h-2.5 rounded-full border border-[#B8A58B] bg-[#EDE5D6]" />
        {renderMotifEmblem()}
        <div className="text-center w-full">
          {customLabel && customLabel.trim().length > 0 && (
            <p className="font-display text-sm font-semibold text-[#4D4237] truncate">
              {customLabel}
            </p>
          )}
          {scentName && (
            <p className="text-[11px] text-[#786B5D] truncate mt-0.5">{scentName}</p>
          )}
        </div>
      </div>
    </div>
  );
};
