import React from 'react';
import Svg, { Rect, Circle, Ellipse, Path, G } from 'react-native-svg';

export type CategoryIconName =
  | 'Paintings'
  | 'Drawing'
  | 'Sculptures'
  | 'DigitalArt'
  | 'Photography'
  | 'CeramicsPottery'
  | 'WoodCarving'
  | 'ResinArt'
  | 'Jewellery'
  | 'TattooDesign'
  | 'Services'
  | 'PhotographyAlt';

export function getCategoryIconName(slugOrName: string): CategoryIconName {
  const s = (slugOrName || '').toLowerCase();
  if (s.includes('paint')) return 'Paintings';
  if (s.includes('draw') || s.includes('sketch')) return 'Drawing';
  if (s.includes('sculpt')) return 'Sculptures';
  if (s.includes('digit')) return 'DigitalArt';
  if (s.includes('photo')) return 'Photography';
  if (s.includes('potter') || s.includes('ceramic')) return 'CeramicsPottery';
  if (s.includes('wood')) return 'WoodCarving';
  if (s.includes('resin')) return 'ResinArt';
  if (s.includes('jewel') || s.includes('access')) return 'Jewellery';
  if (s.includes('tattoo')) return 'TattooDesign';
  if (s.includes('service') || s.includes('hire') || s.includes('perform')) return 'Services';
  if (s.includes('event')) return 'PhotographyAlt';
  return 'Paintings';
}

export const CategoryIcon = React.memo(function CategoryIcon({
  name,
  size = 44,
}: {
  name: CategoryIconName | string;
  size?: number;
}) {
  const key = (
    [
      'Paintings',
      'Drawing',
      'Sculptures',
      'DigitalArt',
      'Photography',
      'CeramicsPottery',
      'WoodCarving',
      'ResinArt',
      'Jewellery',
      'TattooDesign',
      'Services',
      'PhotographyAlt',
    ].includes(name)
      ? name
      : getCategoryIconName(name)
  ) as CategoryIconName;

  switch (key) {
    case 'Paintings':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Ellipse cx={24} cy={24} rx={20} ry={17} fill="#FFF2DE" />
          <Path
            d="M12 24C12 16 17 11 26 11C34 11 38 16 38 23C38 28 35 30 31 30C28.5 30 27.5 31.5 27.5 33C27.5 35 25.5 37 23 37C17 37 12 32 12 24Z"
            fill="#F8DFB5"
          />
          <Circle cx={18} cy={19} r={3.2} fill="#E15B5B" />
          <Circle cx={25} cy={16} r={3.2} fill="#F6A723" />
          <Circle cx={32} cy={19} r={3.2} fill="#2DA562" />
          <Circle cx={33} cy={26} r={3.2} fill="#3D7BDB" />
          <Path d="M19 32L35 15" stroke="#A06734" strokeWidth={2.5} strokeLinecap="round" />
          <Path
            d="M35 15L37 13C37.5 12.5 38.5 12.5 39 13L39.5 13.5C40 14 40 15 39.5 15.5L37.5 17.5L35 15Z"
            fill="#7C3AED"
          />
        </Svg>
      );
    case 'Drawing':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#EBF3FF" />
          <Circle cx={19} cy={18} r={3.5} fill="#FF8D6B" />
          <Path
            d="M19 21.5V30M19 24L15 28M19 24L23 28M19 30L16 35M19 30L22 35"
            stroke="#4A6572"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={30} cy={20} r={3} fill="#69C29D" />
          <Path
            d="M30 23V31M30 25.5L27 29M30 25.5L33 29M30 31L28 35M30 31L32 35"
            stroke="#4A6572"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path d="M22 14L28 14" stroke="#FFA726" strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'Sculptures':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#F0F4F8" />
          <Circle cx={24} cy={18} r={6} stroke="#2D3748" strokeWidth={2.2} fill="#E2E8F0" />
          <Path d="M24 16V20" stroke="#2D3748" strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M18 32C18 26.5 21 24.5 24 24.5C27 24.5 30 26.5 30 32" stroke="#2D3748" strokeWidth={2.2} strokeLinecap="round" />
          <Rect x={16} y={32} width={16} height={5} rx={1.5} stroke="#2D3748" strokeWidth={2.2} fill="#CBD5E0" />
        </Svg>
      );
    case 'DigitalArt':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={10} width={32} height={24} rx={4} fill="#D5F4EC" stroke="#2EC4B6" strokeWidth={2} />
          <Path d="M13 26L19 19L24 24L30 17L35 26H13Z" fill="#38B2AC" />
          <Circle cx={16} cy={16} r={2.5} fill="#FFB703" />
          <Path d="M24 34V40M19 40H29" stroke="#2EC4B6" strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M33 28L39 23L41 25L35 30L33 28Z" fill="#FF6B6B" />
        </Svg>
      );
    case 'Photography':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={13} width={32} height={23} rx={5} fill="#FFE8D6" stroke="#FB8500" strokeWidth={2} />
          <Path d="M18 13L20 10H28L30 13H18Z" fill="#FB8500" />
          <Circle cx={24} cy={24.5} r={6} fill="#8ECAE6" stroke="#219EBC" strokeWidth={2} />
          <Circle cx={26} cy={23} r={1.8} fill="#FFFFFF" />
          <Circle cx={34} cy={18} r={1.5} fill="#FB8500" />
        </Svg>
      );
    case 'CeramicsPottery':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#FBF0EA" />
          <Path
            d="M19 14H29M20 14L18 20C17 24 16 28 20 32C22 34 26 34 28 32C32 28 31 24 30 20L28 14"
            stroke="#BC6C25"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#DDA15E"
          />
          <Ellipse cx={24} cy={33.5} rx={5} ry={1.5} fill="#BC6C25" />
          <Path d="M21 21C24 22 27 20 27 20" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" />
          <Path d="M20 26C23 27 27 25 28 25" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
      );
    case 'WoodCarving':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#FDF3E7" />
          <Path
            d="M14 26C14 22 18 20 24 20C30 20 34 22 34 26C34 30 30 34 24 34C18 34 14 30 14 26Z"
            fill="#D4A373"
            stroke="#8A5A36"
            strokeWidth={2}
          />
          <Ellipse cx={24} cy={26} rx={6} ry={3} fill="#E6CCB2" />
          <Path d="M30 12L25 21L23 19L28 10C28.5 9 30 9.5 30 10V12Z" fill="#C0392B" stroke="#962D22" strokeWidth={1.5} />
          <Path d="M23 19L20 24L24 22L25 21" fill="#BDC3C7" />
        </Svg>
      );
    case 'ResinArt':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#F4EDFD" />
          <Path
            d="M17 19C15 25 18 32 24 33C30 34 33 29 33 23C33 17 29 15 24 16C19 17 19 13 17 19Z"
            fill="#C084FC"
            stroke="#7C3AED"
            strokeWidth={2}
          />
          <Path d="M20 22C19 26 21 30 25 30C29 30 30 26 29 22C28 19 25 19 23 20" stroke="#FDF4FF" strokeWidth={2} strokeLinecap="round" />
          <Circle cx={25} cy={24} r={2} fill="#E9D5FF" />
        </Svg>
      );
    case 'Jewellery':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#FDF2F8" />
          <Path d="M15 15C18 24 30 24 33 15" stroke="#F472B6" strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M24 22L28 27L24 33L20 27L24 22Z" fill="#60A5FA" stroke="#2563EB" strokeWidth={2} />
          <Circle cx={16} cy={15} r={2} fill="#F472B6" />
          <Circle cx={32} cy={15} r={2} fill="#F472B6" />
          <Path d="M22 25L26 25" stroke="#FFFFFF" strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
      );
    case 'TattooDesign':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#EFF6FF" />
          <Path d="M15 14L28 27" stroke="#3B82F6" strokeWidth={3} strokeLinecap="round" />
          <Path d="M28 27L33 32L34 30L30 25" fill="#1D4ED8" />
          <Path d="M33 32L36 36L33 34" stroke="#1D4ED8" strokeWidth={2} strokeLinecap="round" />
          <G rotation={45} origin="18, 12">
            <Rect x={18} y={12} width={6} height={8} rx={1.5} fill="#EF4444" />
          </G>
          <Circle cx={29} cy={16} r={3} fill="#F59E0B" />
        </Svg>
      );
    case 'Services':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#F0F9FF" />
          <Rect x={15} y={15} width={7} height={7} rx={2} fill="#2563EB" />
          <Rect x={26} y={15} width={7} height={7} rx={2} fill="#2563EB" />
          <Rect x={15} y={26} width={7} height={7} rx={2} fill="#2563EB" />
          <Path d="M29.5 26V33M26 29.5H33" stroke="#2563EB" strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      );
    case 'PhotographyAlt':
      return (
        <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <Rect x={8} y={8} width={32} height={32} rx={10} fill="#FFF7ED" />
          <Rect x={13} y={17} width={22} height={17} rx={3.5} fill="#FB923C" />
          <Path d="M18 17L20 14H28L30 17H18Z" fill="#EA580C" />
          <Circle cx={24} cy={25.5} r={4.5} fill="#FFFFFF" />
          <Circle cx={24} cy={25.5} r={2.5} fill="#EA580C" />
        </Svg>
      );
  }
});
