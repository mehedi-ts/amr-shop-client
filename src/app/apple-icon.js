import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#111111',
          borderRadius: 40,
          color: '#FFFFFF',
          fontSize: 108,
          fontWeight: 700,
          fontFamily: 'sans-serif',
          letterSpacing: '-0.03em',
        }}
      >
        A
      </div>
    ),
    { ...size }
  );
}

