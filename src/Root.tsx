import React from 'react';
import {Composition} from 'remotion';
import {Tactic} from './Tactic';

const FPS = 30;

// The id stays "Sketch" because the "Render video" workflow renders that id.
export const Root: React.FC = () => {
  return (
    <Composition
      id="Sketch"
      component={Tactic}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 30}
    />
  );
};
