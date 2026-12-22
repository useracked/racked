import { Composition, Still } from 'remotion'
import { CHECK_IN_FRAMES, CheckInScene, DASHBOARD_FRAMES, DashboardScene, HERO_FRAMES, HeroLoop, OWED_FRAMES, OwedScene } from './Desk'
import { DOOR_FRAMES, DoorClip } from './Door'
import { PHONE_FRAMES, PHONE_H, PHONE_W, PhoneClip } from './Phone'
import { FPS } from './theme'
import { OgImage, WALKTHROUGH_FRAMES, Walkthrough } from './Walkthrough'

// Every clip on the site. `npm run render` renders them all into ../assets/video.
export function Root() {
  return (
    <>
      <Composition id="hero" component={HeroLoop} durationInFrames={HERO_FRAMES} fps={FPS} width={1440} height={900} />
      <Composition id="checkin" component={CheckInScene} durationInFrames={CHECK_IN_FRAMES} fps={FPS} width={1440} height={900} />
      <Composition id="owed" component={OwedScene} durationInFrames={OWED_FRAMES} fps={FPS} width={1440} height={900} />
      <Composition id="dashboard" component={DashboardScene} durationInFrames={DASHBOARD_FRAMES} fps={FPS} width={1440} height={900} />
      <Composition id="door" component={DoorClip} durationInFrames={DOOR_FRAMES} fps={FPS} width={1180} height={820} />
      <Composition id="phone" component={PhoneClip} durationInFrames={PHONE_FRAMES} fps={FPS} width={PHONE_W} height={PHONE_H} />
      <Composition id="walkthrough" component={Walkthrough} durationInFrames={WALKTHROUGH_FRAMES} fps={FPS} width={1440} height={900} />
      <Still id="og" component={OgImage} width={1200} height={630} />
    </>
  )
}
