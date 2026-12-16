import React from "react";
import { Composition, registerRoot } from "remotion";
import { MarketingFilm, DURATION, FPS } from "./Film";
const Root = () => (
  <Composition
    id="DigitalMarketing"
    component={MarketingFilm}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={DURATION}
  />
);
registerRoot(Root);
