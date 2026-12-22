import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {Sketch, SketchProps} from './Sketch';

const FPS = 24;

const calculateMetadata: CalculateMetadataFunction<SketchProps> = ({props}) => {
  return {
    durationInFrames: Math.max(FPS, Math.ceil(props.durationInSeconds * FPS)),
  };
};

export const Root: React.FC = () => {
  return (
    <Composition
      id="Sketch"
      component={Sketch}
      width={1280}
      height={720}
      fps={FPS}
      durationInFrames={FPS * 10}
      defaultProps={{durationInSeconds: 10, drawSeconds: 25}}
      calculateMetadata={calculateMetadata}
    />
  );
};
