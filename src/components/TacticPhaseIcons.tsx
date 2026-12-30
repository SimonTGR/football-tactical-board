import React from 'react';

interface IconProps {
  className?: string;
}

/** Crisp minimalist football icon for In-Possession (持球 / 进攻) */
export const FootballIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" />
    <polygon
      points="12,7.2 16.4,10.4 14.7,15.5 9.3,15.5 7.6,10.4"
      fill="currentColor"
      fillOpacity="0.18"
    />
    <path d="M12 2.5V7.2" />
    <path d="M21 9.2L16.4 10.4" />
    <path d="M17.8 19.4L14.7 15.5" />
    <path d="M6.2 19.4L9.3 15.5" />
    <path d="M3 9.2L7.6 10.4" />
  </svg>
);

/** Crisp minimalist tactical defensive-block line icon for Out-of-Possession (无球 / 防守) */
export const DefenseLineIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3.5 14.5C6.5 10.8 17.5 10.8 20.5 14.5" />
    <circle cx="5.5" cy="16.5" r="2.1" fill="currentColor" fillOpacity="0.22" />
    <circle cx="12" cy="13.5" r="2.1" fill="currentColor" fillOpacity="0.22" />
    <circle cx="18.5" cy="16.5" r="2.1" fill="currentColor" fillOpacity="0.22" />
    <path d="M12 5v4.5" />
    <path d="M9.5 7.2L12 4.7L14.5 7.2" />
  </svg>
);
