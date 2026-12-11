import React from 'react';

interface BrandIconProps {
  size?: number;
  className?: string;
}

export const BrandAppIcon: React.FC<BrandIconProps> = ({size = 36, className = ''}) => {
  return (
    <img
      src="/int-icon.png"
      alt="INT"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      className={`shrink-0 object-contain select-none ${className}`}
      style={{width: size, height: size}}
    />
  );
};

interface BrandWordmarkProps {
  className?: string;
  showIcon?: boolean;
  forceDarkSurface?: boolean;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  className = '',
  showIcon = true,
  forceDarkSurface = false,
}) => {
  const textFill = forceDarkSurface ? 'fill-white' : 'fill-[#111111] dark:fill-white';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      {showIcon && <BrandAppIcon size={34} className="rounded-[9px]" />}
      <svg
        viewBox="0 0 210 56"
        className="h-7 w-auto shrink-0"
        role="img"
        aria-label="INT MARKET"
      >
        {/* Green diagonal leaf dot on 'i' */}
        <path d="M10.5 11.5L22.5 8L19.5 16L8.5 19.5L10.5 11.5Z" fill="#A3FF00" />
        {/* Italic 'i' stem */}
        <path d="M7.5 22L17 18.5L11.5 40H2L7.5 22Z" className={textFill} />
        {/* Italic 'n' */}
        <path
          d="M21.5 18.5H30.5L29.3 22.8C31.8 19.5 35.4 17.8 39.6 17.8C45.8 17.8 48.6 21.8 47.1 28.5L43.8 40H34.4L37.4 29C38.1 26 36.8 24.2 33.8 24.2C30.8 24.2 28.6 26.2 27.6 29.5L24.5 40H15.3L21.5 18.5Z"
          className={textFill}
        />
        {/* Italic 't' */}
        <path
          d="M55 10H64L61.8 18.5H68.5L66.8 24.8H60.1L57.5 34C57 35.8 57.9 36.6 59.8 36.6H64.5L63.1 42.2C60.4 42.8 57.1 43.1 54.6 42.8C49.2 42.1 46.5 38.8 48.1 32.6L50.5 24.8H46.8L48.5 18.5H52.3L55 10Z"
          className={textFill}
        />
        {/* Vertical green separator bar */}
        <rect x="78" y="12" width="2.5" height="28" rx="1.25" fill="#A3FF00" />
        {/* MARKET lettering */}
        <text
          x="90"
          y="34"
          className={`${textFill} font-display`}
          fontSize="21"
          fontWeight="600"
          letterSpacing="1.6"
        >
          MARKET
        </text>
        {/* Curved green underline swoosh */}
        <path
          d="M48 45.5C84 54.5 132 53 172 40.5C138 49.5 86 50.5 48 45.5Z"
          fill="#8CE600"
        />
      </svg>
    </span>
  );
};
