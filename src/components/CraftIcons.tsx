import React from 'react';
import { ProjectIconType } from '../types';

export const ProjectIconSvg: React.FC<{
  type: ProjectIconType;
  size?: number;
  color?: string;
}> = ({ type, size = 24, color = 'currentColor' }) => {
  switch (type) {
    case 'sweater':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 4h8l4 4-2.5 3L16 9.5V20H8V9.5L6.5 11 4 8l4-4Z" />
          <path d="M10 4a2 2 0 0 0 4 0" />
        </svg>
      );
    case 'socks':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 3h6v8.5l2.8 2.8a3.2 3.2 0 0 1-4.5 4.5l-4.1-4.1A3 3 0 0 1 8.3 12V3H9Z" />
          <path d="M9 6.5h6" />
        </svg>
      );
    case 'hat':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="5" r="2" />
          <path d="M5 16a7 7 0 0 1 14 0" />
          <rect x="4" y="16" width="16" height="4" rx="2" />
        </svg>
      );
    case 'cardigan':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 4h8l4 4-2.5 3L16 9.5V20H8V9.5L6.5 11 4 8l4-4Z" />
          <path d="M12 4v16" />
          <circle cx="14.2" cy="11" r="0.6" fill={color} />
          <circle cx="14.2" cy="15" r="0.6" fill={color} />
        </svg>
      );
    case 'gloves':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 16V9a5 5 0 0 1 10 0v2h1a2 2 0 0 1 0 4h-1v1H7Z" />
          <rect x="6" y="16" width="12" height="4" rx="1.5" />
        </svg>
      );
    case 'scarf':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="5" width="14" height="5" rx="2.5" />
          <path d="M9 10v9" />
          <path d="M14 10v7" />
          <path d="M9 19l-1 2M14 17l1 2" />
        </svg>
      );
    case 'bag':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 9V7a4 4 0 0 1 8 0v2" />
          <rect x="5" y="9" width="14" height="11" rx="3" />
        </svg>
      );
    case 'yarn':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="7.5" />
          <path d="M6.5 9.5c3-1.8 8-1.8 11 0" />
          <path d="M5.5 13c3.5-1.8 9.5-1.8 13 0" />
          <path d="M17.5 17.5c1.5.8 2.5 1.8 2.5 2.5" />
        </svg>
      );
  }
};

export const YarnMascotSvg: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
    <circle cx="32" cy="34" r="21" fill="#DFC3B0" stroke="#8B735B" strokeWidth="2.5" />
    <path d="M14 27c10-8 26-8 36 0" stroke="#8B735B" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M12 35c11-7 29-7 40 0" stroke="#8B735B" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M17 44c9-5 21-5 30 0" stroke="#8B735B" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="48" y1="12" x2="18" y2="54" stroke="#7A6352" strokeWidth="3" strokeLinecap="round" />
    <circle cx="49" cy="11" r="4" fill="#E8A598" stroke="#8B735B" strokeWidth="1.8" />
    <circle cx="25" cy="34" r="2" fill="#4A3E35" />
    <circle cx="39" cy="34" r="2" fill="#4A3E35" />
    <path d="M29.5 38.5c1.5 1.5 3.5 1.5 5 0" stroke="#4A3E35" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const CalendarKnitBanner: React.FC = () => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      padding: '8px 12px',
      borderRadius: 12,
      background: 'var(--bg-subtle)',
      marginBottom: 10,
      border: '1px dashed var(--border-strong)',
    }}
  >
    {(['scarf', 'gloves', 'socks', 'hat', 'sweater'] as ProjectIconType[]).map((t, i) => {
      const colors = ['#8C5539', '#8C4852', '#456B49', '#3D6382', '#5D4C7A'];
      return <ProjectIconSvg key={t} type={t} size={20} color={colors[i]} />;
    })}
  </div>
);
