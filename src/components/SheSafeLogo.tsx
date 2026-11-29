import React from 'react';

interface SheSafeLogoProps {
  size?: number;
  className?: string;
}

export const SheSafeLogo: React.FC<SheSafeLogoProps> = ({ size = 34, className = '' }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shesafe-shield-grad" x1="6" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F1F42" />
          <stop offset="52%" stopColor="#134E4A" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
        <linearGradient id="shesafe-inner-arc" x1="12" y1="12" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE9FE" />
          <stop offset="100%" stopColor="#99F6E4" />
        </linearGradient>
      </defs>
      <path
        d="M20 3.5L7 8.8V18.6C7 26.8 12.55 34.25 20 36.5C27.45 34.25 33 26.8 33 18.6V8.8L20 3.5Z"
        fill="url(#shesafe-shield-grad)"
      />
      <path
        d="M20 6.5L10 10.6V18.5C10 25.1 14.3 31.1 20 33.1C25.7 31.1 30 25.1 30 18.5V10.6L20 6.5Z"
        stroke="#C4B5FD"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <path
        d="M20 13.2C18.3 13.2 17 14.5 17 16.1C17 17.7 18.3 19 20 19C21.7 19 23 17.7 23 16.1C23 14.5 21.7 13.2 20 13.2Z"
        fill="url(#shesafe-inner-arc)"
      />
      <path
        d="M14.2 25.6C14.7 22.7 17.1 21 20 21C22.9 21 25.3 22.7 25.8 25.6"
        stroke="url(#shesafe-inner-arc)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
};
