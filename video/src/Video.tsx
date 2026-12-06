import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { LINES } from "./script";
import { TIMINGS, VO_DELAY } from "./timing";
import { Caption } from "./components/common";
import { ShotMotion } from "./components/motion";
import { SFX, musicVolume } from "./sound";
import { S01, S02, S03, S04, S05, S06 } from "./scenes/A";
import { S07, S08, S09, S10, S11, S12, S13 } from "./scenes/B";
import { S14, S15, S16, S17, S18, S19, S20 } from "./scenes/C";

const SHOTS = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15, S16, S17, S18, S19, S20];

export { TOTAL } from "./timing";

export const Explainer: React.FC = () => (
  <AbsoluteFill style={{ background: "#061c20" }}>
    <Audio src={staticFile("music/bed.mp3")} volume={musicVolume} />
    {SFX.map((s, i) => (
      <Sequence key={`sfx${i}`} from={s.from} layout="none" name={`sfx ${s.name}`}>
        <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.vol} />
      </Sequence>
    ))}
    {SHOTS.map((Shot, i) => {
      const t = TIMINGS[i];
      return (
        <Sequence key={i} from={t.from} durationInFrames={t.len} name={`${i + 1}. ${LINES[i].text.slice(0, 28)}`}>
          <ShotMotion i={i} len={t.len}>
            <Shot />
          </ShotMotion>
          <Caption line={LINES[i]} start={VO_DELAY} speech={t.speech} words={t.words} len={t.len} />
          <Sequence from={VO_DELAY} layout="none">
            <Audio src={staticFile(t.file)} />
          </Sequence>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
