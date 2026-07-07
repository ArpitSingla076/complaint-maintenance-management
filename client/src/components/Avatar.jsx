import React from 'react';

const COLORS = ['#E8A33D', '#2FA891', '#7C8BA8', '#D9534F', '#5B7DB1'];

const getInitials = (name = '') =>
  name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

const hashColor = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
};

const Avatar = ({ name, size = 36 }) => (
  <div
    className="rounded-full flex items-center justify-center font-display font-bold text-white shrink-0"
    style={{
      width: size,
      height: size,
      fontSize: size * 0.38,
      background: hashColor(name || 'U'),
    }}
  >
    {getInitials(name) || 'U'}
  </div>
);

export default Avatar;
