import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type SketchProps = {
  durationInSeconds: number;
  drawSeconds: number;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Sketch: React.FC<SketchProps> = ({durationInSeconds, drawSeconds}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;

  const startAt = 0.5;
  const drawLen = Math.min(drawSeconds, durationInSeconds * 0.6);
  const progress = interpolate(t, [startAt, startAt + drawLen], [0, 1], clamp);
  const colorOpacity = interpolate(
    t,
    [startAt + drawLen + 0.5, startAt + drawLen + 2.5],
    [0, 1],
    clamp
  );

  // Pencil moves left-right in a zigzag while the sketch is revealed top to bottom.
  const penX = width / 2 + Math.sin(t * 9) * width * 0.34;
  const penY = progress * height;
  const penVisible = progress > 0 && progress < 1;

  const imgStyle: React.CSSProperties = {
    width: width,
    height: height,
    objectFit: 'contain',
  };

  return (
    <AbsoluteFill style={{backgroundColor: '#f6f1e7'}}>
      <Audio src={staticFile('audio.m4a')} />

      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="pencil" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feConvolveMatrix
              order="3"
              kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1"
              divisor="1"
              bias="0"
              edgeMode="duplicate"
              preserveAlpha="true"
            />
            <feComponentTransfer>
              <feFuncR type="linear" slope="-5" intercept="1" />
              <feFuncG type="linear" slope="-5" intercept="1" />
              <feFuncB type="linear" slope="-5" intercept="1" />
            </feComponentTransfer>
          </filter>
        </defs>
      </svg>

      {/* Sketch layer, revealed from the top down */}
      <AbsoluteFill style={{clipPath: `inset(0 0 ${(1 - progress) * 100}% 0)`}}>
        <Img
          src={staticFile('photo.jpg')}
          style={{
            ...imgStyle,
            position: 'absolute',
            filter: 'grayscale(1) brightness(1.25) contrast(0.8)',
            opacity: 0.3,
          }}
        />
        <Img
          src={staticFile('photo.jpg')}
          style={{
            ...imgStyle,
            position: 'absolute',
            filter: 'url(#pencil)',
            mixBlendMode: 'multiply',
          }}
        />
      </AbsoluteFill>

      {/* Colour photo fades in once the drawing is done */}
      <AbsoluteFill style={{opacity: colorOpacity}}>
        <Img src={staticFile('photo.jpg')} style={imgStyle} />
      </AbsoluteFill>

      {/* Pencil */}
      {penVisible ? (
        <svg
          width={120}
          height={120}
          viewBox="0 0 100 100"
          style={{position: 'absolute', left: penX - 10, top: penY - 90}}
        >
          <line x1="22" y1="78" x2="82" y2="18" stroke="#f2b134" strokeWidth="14" />
          <line x1="82" y1="18" x2="90" y2="10" stroke="#e0566b" strokeWidth="14" />
          <polygon points="10,90 17,73 27,83" fill="#e8c9a0" />
          <polygon points="10,90 13,81 19,87" fill="#333" />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};
