import { Composition } from "remotion";
import { Pitch } from "./Pitch";
import n from "../../../../docs/video/narration.json";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Pitch"
    component={Pitch}
    width={1920}
    height={1080}
    fps={n.fps}
    durationInFrames={Math.round(n.totalSeconds * n.fps)}
  />
);
