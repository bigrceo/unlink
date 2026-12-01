import { Composition, Still } from "remotion";
import { Opener, Banner, Pfp, Og } from "./Film";
export const Root = () => <>
  <Composition id="opener" component={Opener} durationInFrames={900} fps={60} width={1920} height={1080} />
  <Still id="banner" component={Banner} width={1500} height={500} />
  <Still id="pfp" component={Pfp} width={400} height={400} />
  <Still id="og" component={Og} width={1200} height={630} />
</>;
