import React from 'react';
import { TileKind } from '../game/types';

interface TileArtworkProps {
  kind: TileKind;
  className?: string;
}

/**
 * 20 crisp, high-contrast handcrafted vector tile illustrations
 * designed for instant silhouette and color recognition on mobile screens.
 */
export const TileArtwork: React.FC<TileArtworkProps> = React.memo(({ kind, className = 'w-full h-full' }) => {
  switch (kind) {
    case 'strawberry':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 16c-11 0-19 7-18 18 1 11 11 22 18 22s17-11 18-22c1-11-7-18-18-18z" fill="#E11D48" stroke="#881337" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M21 26c-2 5-1 11 2 16" fill="none" stroke="#FDA4AF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <g fill="#FDE68A">
            <ellipse cx="26" cy="31" rx="1.7" ry="2.6" transform="rotate(-12 26 31)" />
            <ellipse cx="38" cy="31" rx="1.7" ry="2.6" transform="rotate(12 38 31)" />
            <ellipse cx="32" cy="38" rx="1.7" ry="2.6" />
            <ellipse cx="25" cy="43" rx="1.6" ry="2.4" transform="rotate(-15 25 43)" />
            <ellipse cx="39" cy="43" rx="1.6" ry="2.4" transform="rotate(15 39 43)" />
            <ellipse cx="32" cy="48" rx="1.5" ry="2.2" />
          </g>
          <path d="M32 18l-8-6 4 10-10-1 9 6 5-5 5 5 9-6-10 1 4-10z" fill="#22C55E" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 17V9" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'bee':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="22" cy="21" rx="9" ry="12" transform="rotate(-25 22 21)" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.4" />
          <ellipse cx="42" cy="21" rx="9" ry="12" transform="rotate(25 42 21)" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.4" />
          <ellipse cx="32" cy="38" rx="18" ry="14" fill="#FBBF24" stroke="#78350F" strokeWidth="2.8" />
          <path d="M24 25.5v25M34 24.2v27.6M43 27.5v21" stroke="#451A03" strokeWidth="5.2" strokeLinecap="round" />
          <ellipse cx="32" cy="38" rx="18" ry="14" fill="none" stroke="#78350F" strokeWidth="2.8" />
          <circle cx="20" cy="36" r="2.6" fill="#1E293B" />
          <circle cx="19.2" cy="35.1" r="0.9" fill="#FFF" />
          <path d="M16 41c2 2 5 2 6.5 0" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="41.5" r="2" fill="#FB7185" opacity="0.65" />
          <path d="M49 38l6 0" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <path d="M18 27c-2-5-5-6-6-4M23 24c0-5-2-7-4-6" fill="none" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'blossom':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <g fill="#F472B6" stroke="#9D174D" strokeWidth="2.4" strokeLinejoin="round">
            <ellipse cx="32" cy="17" rx="9" ry="13" />
            <ellipse cx="32" cy="47" rx="9" ry="13" />
            <ellipse cx="17" cy="27" rx="13" ry="9" transform="rotate(-18 17 27)" />
            <ellipse cx="47" cy="27" rx="13" ry="9" transform="rotate(18 47 27)" />
            <ellipse cx="22" cy="43" rx="9" ry="12" transform="rotate(34 22 43)" />
            <ellipse cx="42" cy="43" rx="9" ry="12" transform="rotate(-34 42 43)" />
          </g>
          <g fill="#FBCFE8" opacity="0.85">
            <ellipse cx="32" cy="19" rx="4.5" ry="7" />
            <ellipse cx="20" cy="28" rx="6" ry="4" transform="rotate(-18 20 28)" />
            <ellipse cx="44" cy="28" rx="6" ry="4" transform="rotate(18 44 28)" />
          </g>
          <circle cx="32" cy="32" r="9" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.4" />
          <g fill="#B45309">
            <circle cx="29" cy="30" r="1.4" />
            <circle cx="35" cy="30" r="1.4" />
            <circle cx="32" cy="35" r="1.4" />
          </g>
        </svg>
      );

    case 'blueberry':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 18c8-9 20-8 25-2-7 3-17 9-25 2z" fill="#22C55E" stroke="#14532D" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M40 16c6-6 14-4 15 3-6 2-12 2-15-3z" fill="#16A34A" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="24" cy="39" r="14" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.8" />
          <circle cx="40" cy="36" r="15" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2.8" />
          <ellipse cx="20" cy="34" rx="3.2" ry="5.5" transform="rotate(25 20 34)" fill="#93C5FD" opacity="0.85" />
          <ellipse cx="34" cy="31" rx="3.5" ry="6" transform="rotate(25 34 31)" fill="#BFDBFE" opacity="0.85" />
          <path d="M38 23l3 3 4-2-1 4 3 3-4 1-2 4-2-4-4-1 3-3z" fill="#1E3A8A" />
        </svg>
      );

    case 'fox':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M13 10l12 10-12 12z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M51 10L39 20l12 12z" fill="#EA580C" stroke="#7C2D12" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M16 15l6 5-6 6z" fill="#FED7AA" />
          <path d="M48 15l-6 5 6 6z" fill="#FED7AA" />
          <path d="M32 54C18 49 11 40 12 29c1-8 9-12 20-12s19 4 20 12c1 11-6 20-20 25z" fill="#F97316" stroke="#7C2D12" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M12 31c8 2 13 6 20 23 7-17 12-21 20-23-1 11-7 19-20 23-13-4-19-12-20-23z" fill="#FFF7ED" stroke="#7C2D12" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="24" cy="34" r="3" fill="#1E293B" />
          <circle cx="40" cy="34" r="3" fill="#1E293B" />
          <circle cx="23" cy="33" r="1" fill="#FFF" />
          <circle cx="39" cy="33" r="1" fill="#FFF" />
          <path d="M27.5 43.5c0-2 9-2 9 0 0 3-4.5 5-4.5 5s-4.5-2-4.5-5z" fill="#1E293B" />
        </svg>
      );

    case 'cupcake':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 35h28l-4 20H22z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M26 35l1.5 20M38 35l-1.5 20" stroke="#B45309" strokeWidth="2.2" />
          <path d="M14 34c0-7 6-10 10-10 1-7 7-11 13-10 5 1 9 5 9 10 4 0 4 4 4 10 0 4-4 5-18 5s-18-1-18-5z" fill="#C084FC" stroke="#581C87" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M21 28c4-3 10-4 17-3" fill="none" stroke="#F3E8FF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="14" r="6" fill="#E11D48" stroke="#881337" strokeWidth="2.4" />
          <circle cx="30" cy="12" r="1.7" fill="#FECDD3" />
          <circle cx="24" cy="30" r="2" fill="#FDE047" />
          <circle cx="40" cy="30" r="2" fill="#38BDF8" />
          <circle cx="33" cy="24" r="1.8" fill="#FB7185" />
        </svg>
      );

    case 'avocado':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 9c-9 0-11 12-16 20-4 6-5 13-2 19 4 7 11 9 18 9s14-2 18-9c3-6 2-13-2-19-5-8-7-20-16-20z" fill="#15803D" stroke="#052E16" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M32 14c-6 0-8 10-12 17-3 5-4 10-2 15 3 5 8 7 14 7s11-2 14-7c2-5 1-10-2-15-4-7-6-17-12-17z" fill="#BEF264" />
          <ellipse cx="32" cy="40" rx="9" ry="10.5" fill="#92400E" stroke="#451A03" strokeWidth="2.4" />
          <ellipse cx="29" cy="36" rx="2.5" ry="4" transform="rotate(20 29 36)" fill="#D97706" opacity="0.8" />
        </svg>
      );

    case 'sunflower':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <g fill="#FACC15" stroke="#A16207" strokeWidth="2" strokeLinejoin="round">
            <ellipse cx="32" cy="13" rx="5.5" ry="10" />
            <ellipse cx="32" cy="51" rx="5.5" ry="10" />
            <ellipse cx="13" cy="32" rx="10" ry="5.5" />
            <ellipse cx="51" cy="32" rx="10" ry="5.5" />
            <ellipse cx="18.5" cy="18.5" rx="5.5" ry="10" transform="rotate(-45 18.5 18.5)" />
            <ellipse cx="45.5" cy="45.5" rx="5.5" ry="10" transform="rotate(-45 45.5 45.5)" />
            <ellipse cx="45.5" cy="18.5" rx="5.5" ry="10" transform="rotate(45 45.5 18.5)" />
            <ellipse cx="18.5" cy="45.5" rx="5.5" ry="10" transform="rotate(45 18.5 45.5)" />
          </g>
          <circle cx="32" cy="32" r="13.5" fill="#78350F" stroke="#451A03" strokeWidth="2.6" />
          <g fill="#B45309">
            <circle cx="27" cy="27" r="1.8" />
            <circle cx="35" cy="26" r="1.8" />
            <circle cx="32" cy="32" r="1.8" />
            <circle cx="26" cy="36" r="1.8" />
            <circle cx="37" cy="36" r="1.8" />
          </g>
        </svg>
      );

    case 'orange':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 16V9" stroke="#78350F" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M33 13c7-6 15-4 16 2-6 3-13 2-16-2z" fill="#22C55E" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="19" fill="#F97316" stroke="#9A3412" strokeWidth="2.8" />
          <ellipse cx="24" cy="28" rx="4" ry="8" transform="rotate(28 24 28)" fill="#FED7AA" opacity="0.72" />
          <circle cx="38" cy="42" r="1.4" fill="#C2410C" />
          <circle cx="43" cy="35" r="1.4" fill="#C2410C" />
          <circle cx="34" cy="47" r="1.3" fill="#C2410C" />
        </svg>
      );

    case 'panda':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="17" cy="18" r="8" fill="#1E293B" />
          <circle cx="47" cy="18" r="8" fill="#1E293B" />
          <ellipse cx="32" cy="35" rx="21" ry="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.8" />
          <ellipse cx="23" cy="33" rx="6.5" ry="5.5" transform="rotate(-18 23 33)" fill="#1E293B" />
          <ellipse cx="41" cy="33" rx="6.5" ry="5.5" transform="rotate(18 41 33)" fill="#1E293B" />
          <circle cx="24" cy="32.5" r="2.2" fill="#FFFFFF" />
          <circle cx="40" cy="32.5" r="2.2" fill="#FFFFFF" />
          <circle cx="17" cy="41" r="3" fill="#FDA4AF" opacity="0.7" />
          <circle cx="47" cy="41" r="3" fill="#FDA4AF" opacity="0.7" />
          <ellipse cx="32" cy="41" rx="3.8" ry="2.6" fill="#1E293B" />
          <path d="M27.5 46c2.5 2.5 6.5 2.5 9 0" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'donut':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#F59E0B" stroke="#78350F" strokeWidth="2.8" />
          <path d="M12 31c0-11 9-19 20-19s20 8 20 19c0 5-3 7-6 5-3-2-5 3-9 2-3-1-6 3-10 2-4-1-5-5-9-4-3 1-6-1-6-5z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="8" fill="#FFFDF7" stroke="#78350F" strokeWidth="2.6" />
          <g strokeLinecap="round" strokeWidth="3">
            <path d="M22 21l4 2" stroke="#FDE047" />
            <path d="M36 18l3 3" stroke="#38BDF8" />
            <path d="M44 26l-3 3" stroke="#FFFFFF" />
            <path d="M19 30l3-2" stroke="#86EFAC" />
          </g>
        </svg>
      );

    case 'watermelon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M9 24c0 16 10 29 23 29s23-13 23-29z" fill="#16A34A" stroke="#14532D" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M13 24c0 13 8 24 19 24s19-11 19-24z" fill="#DCFCE7" />
          <path d="M16 24c0 11 7 20 16 20s16-9 16-20z" fill="#F43F5E" />
          <g fill="#1E293B">
            <ellipse cx="25" cy="32" rx="1.6" ry="2.7" transform="rotate(-18 25 32)" />
            <ellipse cx="32" cy="35" rx="1.6" ry="2.7" />
            <ellipse cx="39" cy="32" rx="1.6" ry="2.7" transform="rotate(18 39 32)" />
            <ellipse cx="28" cy="39" rx="1.3" ry="2.2" transform="rotate(-15 28 39)" />
            <ellipse cx="36" cy="39" rx="1.3" ry="2.2" transform="rotate(15 36 39)" />
          </g>
        </svg>
      );

    case 'frog':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="21" cy="21" r="8.5" fill="#22C55E" stroke="#14532D" strokeWidth="2.6" />
          <circle cx="43" cy="21" r="8.5" fill="#22C55E" stroke="#14532D" strokeWidth="2.6" />
          <circle cx="21" cy="20" r="4.5" fill="#FFFFFF" />
          <circle cx="43" cy="20" r="4.5" fill="#FFFFFF" />
          <circle cx="21.5" cy="20" r="2.4" fill="#0F172A" />
          <circle cx="42.5" cy="20" r="2.4" fill="#0F172A" />
          <ellipse cx="32" cy="38" rx="22" ry="15" fill="#22C55E" stroke="#14532D" strokeWidth="2.8" />
          <ellipse cx="32" cy="43" rx="14" ry="8" fill="#BBF7D0" />
          <path d="M21 38c6 5 16 5 22 0" fill="none" stroke="#14532D" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="17" cy="37" r="3" fill="#FB7185" opacity="0.65" />
          <circle cx="47" cy="37" r="3" fill="#FB7185" opacity="0.65" />
        </svg>
      );

    case 'icecream':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M22 33h20L32 56z" fill="#F59E0B" stroke="#92400E" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M25 39l10 10M39 39L29 49" stroke="#B45309" strokeWidth="1.8" />
          <circle cx="24" cy="29" r="10" fill="#67E8F9" stroke="#0E7490" strokeWidth="2.4" />
          <circle cx="40" cy="29" r="10" fill="#F9A8D4" stroke="#9D174D" strokeWidth="2.4" />
          <circle cx="32" cy="20" r="11" fill="#FEF08A" stroke="#A16207" strokeWidth="2.4" />
          <circle cx="28" cy="16" r="2.5" fill="#FFFFFF" opacity="0.75" />
        </svg>
      );

    case 'tulip':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 36v21" stroke="#15803D" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M32 50c-8 0-14-5-14-12 7 0 12 4 14 12z" fill="#22C55E" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 50c8 0 14-5 14-12-7 0-12 4-14 12z" fill="#16A34A" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M18 19v8c0 9 6 14 14 14s14-5 14-14v-8l-7 6-7-12-7 12z" fill="#F43F5E" stroke="#881337" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M27 25c0 7 2 12 5 15" fill="none" stroke="#FDA4AF" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
        </svg>
      );

    case 'duck':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 38c0-9 6-11 11-11 2-8 9-14 17-14 8 0 12 6 11 13-1 5 4 8 3 14-1 8-9 13-22 13-14 0-20-6-20-15z" fill="#FDE047" stroke="#A16207" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M14 37l-8 3c2 4 7 5 10 3z" fill="#F97316" stroke="#9A3412" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="29" cy="26" r="2.8" fill="#1E293B" />
          <circle cx="28" cy="25" r="1" fill="#FFF" />
          <path d="M29 40c5 5 13 4 16-2" fill="none" stroke="#CA8A04" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M35 13c1-4 4-6 6-4-1 2-2 4-6 4z" fill="#FACC15" stroke="#A16207" strokeWidth="1.8" />
        </svg>
      );

    case 'peach':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 18c-3-7-10-9-16-6 3 7 9 10 16 6z" fill="#22C55E" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 18c3-7 10-9 16-6-3 7-9 10-16 6z" fill="#16A34A" stroke="#14532D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 54C19 49 12 39 14 27c1-8 9-12 18-8 9-4 17 0 18 8 2 12-5 22-18 27z" fill="#FB7185" stroke="#9F1239" strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M32 19c2 9 2 18-1 30" fill="none" stroke="#BE123C" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
          <ellipse cx="22" cy="29" rx="3.5" ry="6.5" transform="rotate(20 22 29)" fill="#FECDD3" opacity="0.8" />
          <circle cx="40" cy="36" r="6" fill="#FDBA74" opacity="0.55" />
        </svg>
      );

    case 'honey':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M21 20h22c6 0 10 7 9 20-1 9-6 14-20 14s-19-5-20-14c-1-13 3-20 9-20z" fill="#F59E0B" stroke="#78350F" strokeWidth="2.8" strokeLinejoin="round" />
          <rect x="20" y="11" width="24" height="9" rx="3" fill="#B45309" stroke="#451A03" strokeWidth="2.6" />
          <path d="M18 21h28c0 5-3 7-5 5s-4 5-8 3-5 4-8 1-4 2-7-2z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="23" y="34" width="18" height="11" rx="3" fill="#FFFBEB" stroke="#92400E" strokeWidth="2" />
          <circle cx="32" cy="39.5" r="2.8" fill="#D97706" />
        </svg>
      );

    case 'clover':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 34c0 10 3 16 8 21" fill="none" stroke="#14532D" strokeWidth="4" strokeLinecap="round" />
          <g fill="#10B981" stroke="#064E3B" strokeWidth="2.4" strokeLinejoin="round">
            <path d="M32 32c-10-2-15-9-11-15 3-5 10-3 11 4 1-7 8-9 11-4 4 6-1 13-11 15z" />
            <path d="M32 32c-2-10-9-15-15-11-5 3-3 10 4 11-7 1-9 8-4 11 6 4 13-1 15-11z" />
            <path d="M32 32c2-10 9-15 15-11 5 3 3 10-4 11 7 1 9 8 4 11-6 4-13-1-15-11z" />
            <path d="M32 32c10 2 15 9 11 15-3 5-10 3-11-4-1 7-8 9-11 4-4-6 1-13 11-15z" />
          </g>
          <circle cx="32" cy="32" r="3.5" fill="#A7F3D0" stroke="#065F46" strokeWidth="1.8" />
        </svg>
      );

    case 'star':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path
            d="M32 8l7.4 14.9L56 25.3l-12 11.7 2.8 16.5L32 45.7l-14.8 7.8L20 37 8 25.3l16.6-2.4z"
            fill="#FBBF24"
            stroke="#92400E"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M32 15l4.2 8.5 9.3 1.4-6.7 6.5" fill="none" stroke="#FEF9C3" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
        </svg>
      );
  }
});

TileArtwork.displayName = 'TileArtwork';
