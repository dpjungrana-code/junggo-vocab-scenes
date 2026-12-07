import React from 'react';
import { CanvasImage, staticFile } from 'remotion';

/** Colors sampled from the JungGo ninja logo artwork. */
export const BRAND = {
  green: '#2F7A50',
  greenDeep: '#1F5A3A',
  greenSoft: '#E4F1E8',
  ink: '#1D2320',
  red: '#E0453B',
  redSoft: '#FDE7E4',
  blue: '#2A5CB3',
  blueSoft: '#E3ECFA',
} as const;

const LOGO_SOURCE_SIZE = 1024;
/** Square crop of the ninja's head (headband + eyes) inside the 1024px logo. */
const HEAD_CROP = { x: 302, y: 92, size: 410 };
/** Draw the avatar canvas at 2x its display size so the small icon stays crisp. */
const AVATAR_PIXEL_RATIO = 2;

interface NinjaAvatarProps {
  logo: string;
  size: number;
  ringColor?: string;
  ringWidth?: number;
}

/** Small crisp circular ninja icon, cropped from the full JungGo logo. */
export const NinjaAvatar: React.FC<NinjaAvatarProps> = ({
  logo,
  size,
  ringColor = BRAND.green,
  ringWidth = 3,
}) => {
  const k = size / HEAD_CROP.size;
  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        backgroundColor: '#FFFFFF',
        boxShadow: `0 0 0 ${ringWidth}px ${ringColor}, 0 4px 10px rgba(29, 35, 32, 0.18)`,
        flexShrink: 0,
      }}
    >
      <CanvasImage
        name="Ninja avatar"
        src={staticFile(logo)}
        width={Math.round(LOGO_SOURCE_SIZE * k * AVATAR_PIXEL_RATIO)}
        height={Math.round(LOGO_SOURCE_SIZE * k * AVATAR_PIXEL_RATIO)}
        style={{
          position: 'absolute',
          left: -HEAD_CROP.x * k,
          top: -HEAD_CROP.y * k,
          width: LOGO_SOURCE_SIZE * k,
          height: LOGO_SOURCE_SIZE * k,
        }}
      />
    </div>
  );
};

interface LogoCardProps {
  logo: string;
  size: number;
  style?: React.CSSProperties;
}

/** Full JungGo logo on a soft white card (the artwork has a white background). */
export const LogoCard: React.FC<LogoCardProps> = ({ logo, size, style }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 40,
        backgroundColor: '#FFFFFF',
        boxShadow: '0 18px 44px rgba(29, 35, 32, 0.12), 0 0 0 3px rgba(47, 122, 80, 0.18)',
        overflow: 'hidden',
        flexShrink: 0,
        ...style,
      }}
    >
      <CanvasImage
        name="JungGo logo"
        src={staticFile(logo)}
        width={Math.min(LOGO_SOURCE_SIZE, size * 2)}
        height={Math.min(LOGO_SOURCE_SIZE, size * 2)}
        style={{ width: size, height: size, display: 'block' }}
      />
    </div>
  );
};

interface ChannelWordmarkProps {
  channelName: string;
  channelTagline: string;
  fontFamily: string;
  fontSize: number;
}

/** "JungGo – Learn Japanese" with the two-tone logo coloring. */
export const ChannelWordmark: React.FC<ChannelWordmarkProps> = ({
  channelName,
  channelTagline,
  fontFamily,
  fontSize,
}) => {
  // Split "JungGo" into "Jung" (ink) + "Go" (green) like the logo artwork
  const splitAt = channelName.endsWith('Go') ? channelName.length - 2 : channelName.length;
  return (
    <div
      style={{
        fontFamily,
        fontSize,
        fontWeight: 700,
        lineHeight: 1.1,
        whiteSpace: 'nowrap',
        letterSpacing: '0.01em',
      }}
    >
      <span style={{ color: BRAND.ink }}>{channelName.slice(0, splitAt)}</span>
      <span style={{ color: BRAND.green }}>{channelName.slice(splitAt)}</span>
      <span style={{ color: '#5A606D', fontWeight: 600 }}> – {channelTagline}</span>
    </div>
  );
};
