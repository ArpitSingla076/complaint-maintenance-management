import React from 'react';

const Logo = ({ size = 32, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className}>
    <rect width="40" height="40" rx="10" fill="#E8A33D" />
    <path
      d="M13 27L22.5 17.5C22 16 22.3 14.2 23.6 12.9C25 11.5 27.1 11.2 28.8 12L25.8 15L26.5 17.5L29 18.2L32 15.2C32.7 16.9 32.4 19 31 20.4C29.7 21.7 27.9 22 26.4 21.5L16.9 31C16.2 31.7 15 31.7 14.3 31L13 29.7C12.3 29 12.3 27.7 13 27Z"
      fill="#0B1220"
    />
  </svg>
);

export default Logo;
