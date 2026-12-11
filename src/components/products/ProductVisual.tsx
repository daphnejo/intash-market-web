import React from 'react';
import {ProductVisualType} from '../../types';

interface ProductVisualProps {
  visualType: ProductVisualType;
  colorHex?: string;
  angle?: 'front' | 'profile' | 'detail';
  className?: string;
  alt?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  visualType,
  colorHex = '#1F2024',
  angle = 'front',
  className = '',
  alt = 'Product illustration',
}) => {
  const accent = '#A3FF00';
  const bodyColor = colorHex || '#27272A';

  const transformStyle =
    angle === 'profile'
      ? 'scale(0.94) rotate(-6deg)'
      : angle === 'detail'
        ? 'scale(1.16) translateY(4%)'
        : 'scale(1)';

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[#F0F1EE] dark:bg-[#19191C] select-none ${className}`}
    >
      {/* Subtle studio pedestal floor shadow */}
      <div
        className="w-[58%] h-4 rounded-full bg-black/10 dark:bg-black/50 blur-md absolute bottom-[12%] pointer-events-none"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 320 240"
        className="w-[82%] h-[82%] transition-transform duration-300 ease-out"
        style={{transform: transformStyle}}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`grad-${visualType}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={bodyColor} stopOpacity="1" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0.92" />
          </linearGradient>
          <linearGradient id="screenGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1F2937" />
            <stop offset="50%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
          <linearGradient id="metalLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E4E4E7" />
            <stop offset="100%" stopColor="#9CA3AF" />
          </linearGradient>
        </defs>

        {visualType === 'smartphone' && (
          <g>
            <rect x="108" y="24" width="104" height="192" rx="22" fill={bodyColor} stroke="#52525B" strokeWidth="2.5" />
            <rect x="115" y="31" width="90" height="178" rx="16" fill="url(#screenGlass)" />
            <rect x="144" y="37" width="32" height="7" rx="3.5" fill="#09090B" />
            <circle cx="160" cy="112" r="28" fill="none" stroke={accent} strokeWidth="2.2" opacity="0.9" />
            <path d="M148 112L157 121L175 102" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <rect x="132" y="160" width="56" height="6" rx="3" fill="#FFFFFF" opacity="0.22" />
            <rect x="142" y="172" width="36" height="5" rx="2.5" fill="#FFFFFF" opacity="0.14" />
          </g>
        )}

        {visualType === 'laptop' && (
          <g>
            <rect x="52" y="42" width="216" height="134" rx="10" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="60" y="50" width="200" height="118" rx="5" fill="url(#screenGlass)" />
            <circle cx="160" cy="109" r="22" fill="none" stroke={accent} strokeWidth="2" opacity="0.85" />
            <rect x="106" y="88" width="108" height="4" rx="2" fill="#FFFFFF" opacity="0.18" />
            <rect x="128" y="138" width="64" height="4" rx="2" fill={accent} opacity="0.65" />
            <path d="M32 178H288L276 192H44L32 178Z" fill="url(#metalLight)" />
            <rect x="132" y="178" width="56" height="4" rx="2" fill="#71717A" />
          </g>
        )}

        {visualType === 'headphones' && (
          <g>
            <path
              d="M84 128V104C84 62 118 36 160 36C202 36 236 62 236 104V128"
              fill="none"
              stroke={bodyColor}
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M94 98C94 64 124 44 160 44C196 44 226 64 226 98"
              fill="none"
              stroke="#52525B"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect x="66" y="114" width="34" height="68" rx="17" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="220" y="114" width="34" height="68" rx="17" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="94" y="122" width="12" height="52" rx="6" fill="#3F3F46" />
            <rect x="214" y="122" width="12" height="52" rx="6" fill="#3F3F46" />
            <circle cx="83" cy="148" r="4" fill={accent} />
            <circle cx="237" cy="148" r="4" fill={accent} />
          </g>
        )}

        {visualType === 'smartwatch' && (
          <g>
            <rect x="134" y="22" width="52" height="52" rx="8" fill={bodyColor} opacity="0.9" />
            <rect x="134" y="166" width="52" height="52" rx="8" fill={bodyColor} opacity="0.9" />
            <rect x="114" y="64" width="92" height="112" rx="26" fill="#52525B" stroke="#71717A" strokeWidth="2" />
            <rect x="122" y="72" width="76" height="96" rx="20" fill="url(#screenGlass)" />
            <circle cx="160" cy="120" r="26" fill="none" stroke="#27272A" strokeWidth="5" />
            <circle cx="160" cy="120" r="26" fill="none" stroke={accent} strokeWidth="5" strokeDasharray="116 164" strokeLinecap="round" />
            <text x="160" y="124" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700" fontFamily="monospace">
              10:09
            </text>
            <rect x="206" y="102" width="6" height="22" rx="3" fill="#71717A" />
          </g>
        )}

        {visualType === 'espresso' && (
          <g>
            <rect x="86" y="34" width="148" height="164" rx="14" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="98" y="46" width="124" height="32" rx="6" fill="#18181B" />
            <circle cx="160" cy="62" r="9" fill="#09090B" stroke={accent} strokeWidth="2" />
            <rect x="108" y="96" width="104" height="68" rx="4" fill="#09090B" opacity="0.35" />
            <rect x="142" y="90" width="36" height="16" rx="3" fill="#71717A" />
            <line x1="178" y1="98" x2="212" y2="98" stroke="#18181B" strokeWidth="6" strokeLinecap="round" />
            <rect x="144" y="132" width="32" height="28" rx="4" fill="#F4F4F5" />
            <rect x="92" y="176" width="136" height="14" rx="4" fill="#71717A" />
          </g>
        )}

        {visualType === 'sneaker' && (
          <g>
            <path
              d="M48 158C48 142 64 134 86 124L126 84L154 96C166 102 184 106 206 112C242 122 268 138 272 158H48Z"
              fill={bodyColor}
              stroke="#52525B"
              strokeWidth="2"
            />
            <path d="M44 158H276C276 172 262 180 238 180H62C48 180 44 170 44 158Z" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.5" />
            <path d="M98 168H188" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <line x1="126" y1="96" x2="144" y2="108" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <line x1="114" y1="108" x2="132" y2="120" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
          </g>
        )}

        {visualType === 'lamp' && (
          <g>
            <ellipse cx="160" cy="196" rx="48" ry="10" fill={bodyColor} />
            <line x1="160" y1="196" x2="160" y2="86" stroke={bodyColor} strokeWidth="7" strokeLinecap="round" />
            <circle cx="160" cy="78" r="46" fill="none" stroke={bodyColor} strokeWidth="8" />
            <circle cx="160" cy="78" r="38" fill={accent} opacity="0.14" />
            <circle cx="160" cy="78" r="38" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.8" />
          </g>
        )}

        {visualType === 'serum' && (
          <g>
            <rect x="148" y="34" width="24" height="28" rx="6" fill="#18181B" />
            <rect x="140" y="60" width="40" height="14" rx="4" fill="#3F3F46" />
            <rect x="118" y="74" width="84" height="122" rx="18" fill={bodyColor} opacity="0.92" stroke="#78350F" strokeWidth="2" />
            <rect x="130" y="102" width="60" height="68" rx="6" fill="#FAF9F6" />
            <rect x="140" y="116" width="40" height="5" rx="2.5" fill="#111111" />
            <rect x="146" y="128" width="28" height="4" rx="2" fill="#71717A" />
            <rect x="148" y="148" width="24" height="5" rx="2.5" fill={accent} />
          </g>
        )}

        {visualType === 'jacket' && (
          <g>
            <path
              d="M114 48L140 38H180L206 48L252 84L236 124L214 108V194H106V108L84 124L68 84L114 48Z"
              fill={bodyColor}
              stroke="#52525B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="160" y1="42" x2="160" y2="194" stroke="#52525B" strokeWidth="2.5" />
            <rect x="172" y="92" width="26" height="4" rx="2" fill={accent} />
            <path d="M138 38C144 50 176 50 182 38" fill="none" stroke="#52525B" strokeWidth="2.5" />
          </g>
        )}

        {visualType === 'keyboard' && (
          <g>
            <rect x="40" y="72" width="240" height="96" rx="12" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            {[0, 1, 2, 3].map((row) =>
              Array.from({length: 10}).map((_, col) => {
                const isEsc = row === 0 && col === 0;
                const isSpace = row === 3 && col >= 3 && col <= 6;
                if (row === 3 && col > 3 && col <= 6) return null;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={54 + col * 21.5}
                    y={84 + row * 19}
                    width={isSpace ? 82 : 17.5}
                    height="14"
                    rx="3"
                    fill={isEsc ? accent : '#3F3F46'}
                  />
                );
              }),
            )}
          </g>
        )}

        {visualType === 'speaker' && (
          <g>
            <rect x="98" y="40" width="124" height="156" rx="26" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <circle cx="160" cy="118" r="40" fill="none" stroke="#3F3F46" strokeWidth="2" />
            <circle cx="160" cy="118" r="22" fill="#18181B" stroke={accent} strokeWidth="2" opacity="0.85" />
            <circle cx="160" cy="60" r="3" fill={accent} />
          </g>
        )}

        {visualType === 'tablet' && (
          <g>
            <rect x="62" y="42" width="196" height="148" rx="14" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="70" y="50" width="180" height="132" rx="8" fill="url(#screenGlass)" />
            <path d="M98 134C122 92 152 146 184 98C202 72 216 106 226 94" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <line x1="90" y1="196" x2="230" y2="196" stroke="#71717A" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}

        {visualType === 'vacuum' && (
          <g>
            <rect x="142" y="34" width="36" height="62" rx="12" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <circle cx="160" cy="54" r="10" fill={accent} opacity="0.85" />
            <rect x="155" y="96" width="10" height="82" fill="#71717A" />
            <rect x="116" y="178" width="88" height="20" rx="8" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <line x1="122" y1="198" x2="198" y2="198" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {visualType === 'bottle' && (
          <g>
            <rect x="142" y="28" width="36" height="22" rx="6" fill="#27272A" />
            <path d="M132 58C132 48 188 48 188 58V188C188 196 180 202 172 202H148C140 202 132 196 132 188V58Z" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="148" y="114" width="24" height="5" rx="2.5" fill={accent} />
          </g>
        )}

        {visualType === 'backpack' && (
          <g>
            <path d="M136 42C136 28 184 28 184 42" fill="none" stroke={bodyColor} strokeWidth="8" strokeLinecap="round" />
            <rect x="94" y="44" width="132" height="154" rx="28" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="108" y="106" width="104" height="76" rx="14" fill="#111113" opacity="0.45" stroke="#52525B" strokeWidth="1.5" />
            <line x1="122" y1="124" x2="198" y2="124" stroke={accent} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {visualType === 'chair' && (
          <g>
            <path d="M98 54C98 44 222 44 222 54V122H98V54Z" fill={bodyColor} stroke="#78716C" strokeWidth="2" />
            <rect x="92" y="118" width="136" height="30" rx="10" fill={bodyColor} stroke="#78716C" strokeWidth="2" />
            <line x1="106" y1="148" x2="96" y2="198" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
            <line x1="214" y1="148" x2="224" y2="198" stroke="#92400E" strokeWidth="8" strokeLinecap="round" />
          </g>
        )}

        {visualType === 'monitor' && (
          <g>
            <rect x="44" y="36" width="232" height="136" rx="8" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="52" y="44" width="216" height="120" rx="4" fill="url(#screenGlass)" />
            <rect x="86" y="76" width="148" height="56" rx="8" fill="none" stroke={accent} strokeWidth="2" opacity="0.7" />
            <rect x="150" y="172" width="20" height="24" fill="url(#metalLight)" />
            <rect x="116" y="194" width="88" height="8" rx="4" fill="url(#metalLight)" />
          </g>
        )}

        {visualType === 'dumbbell' && (
          <g>
            <rect x="74" y="112" width="172" height="16" rx="8" fill="#71717A" />
            <rect x="56" y="74" width="22" height="92" rx="6" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="82" y="64" width="24" height="112" rx="6" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="214" y="64" width="24" height="112" rx="6" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="242" y="74" width="22" height="92" rx="6" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <rect x="136" y="116" width="48" height="8" rx="4" fill={accent} />
          </g>
        )}

        {visualType === 'fragrance' && (
          <g>
            <rect x="140" y="34" width="40" height="28" rx="4" fill="#18181B" />
            <rect x="108" y="62" width="104" height="132" rx="10" fill="#E4E4E7" opacity="0.88" stroke="#A1A1AA" strokeWidth="2" />
            <rect x="122" y="92" width="76" height="68" rx="4" fill="#18181B" />
            <rect x="136" y="114" width="48" height="5" rx="2.5" fill="#FFFFFF" />
            <rect x="144" y="128" width="32" height="4" rx="2" fill={accent} />
          </g>
        )}

        {visualType === 'camera' && (
          <g>
            <rect x="72" y="68" width="176" height="116" rx="14" fill={bodyColor} stroke="#52525B" strokeWidth="2" />
            <circle cx="160" cy="126" r="38" fill="#09090B" stroke="#71717A" strokeWidth="4" />
            <circle cx="160" cy="126" r="22" fill="#18181B" stroke={accent} strokeWidth="2" />
          </g>
        )}
      </svg>
    </div>
  );
};
