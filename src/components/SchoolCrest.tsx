import React from 'react';

interface SchoolCrestProps {
  className?: string;
  logoSrc?: string;
  alt?: string;
}

export const SchoolCrest: React.FC<SchoolCrestProps> = ({
  className = 'w-11 h-11',
  logoSrc = '/assets/images/logo_cbds.png',
  alt = 'Escudo oficial del plantel',
}) => {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg bg-white p-0.5 border border-slate-200/90 overflow-hidden shadow-2xs ${className}`}
    >
      <img
        src={logoSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain"
      />
    </div>
  );
};

export const SepCoahuilaMark: React.FC<{ className?: string }> = ({
  className = 'w-12 h-12',
}) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="29" fill="#0F2C4C" stroke="#C99A2E" strokeWidth="2" />
      <path
        d="M21 40L32 16L43 40H21Z"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M27 40L32 28L37 40"
        stroke="#EAB308"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <text
        x="32"
        y="52"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        SEP
      </text>
    </svg>
  );
};
