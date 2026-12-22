// A ~45-second walkthrough for the demo section and for sharing on WhatsApp:
// the desk scenes, the door tablet and the phone page, with captions.
import type { ReactNode } from 'react'
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { CHECK_IN_FRAMES, CheckInScene, DASHBOARD_FRAMES, DashboardScene, OWED_FRAMES, OwedScene } from './Desk'
import { DOOR_FRAMES, DoorClip } from './Door'
import { PHONE_FRAMES, PHONE_H, PHONE_W, PhoneClip } from './Phone'
import { ease } from './parts'
import { C, FONT } from './theme'

export function Logo({ size = 44, light = true }: { size?: number; light?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.3, fontFamily: FONT }}>
      {/* The Racked mark: brand/racked-icon.svg (plates on the end of a bar). */}
      <svg width={size} height={size} viewBox="0 0 64 64">
        <rect width="64" height="64" rx="16" fill={C.orange} />
        <rect x="6" y="29.5" width="52" height="5" rx="2.5" fill="#fff" />
        <rect x="13" y="22.5" width="8" height="19" rx="3" fill="#fff" />
        <rect x="24" y="17.5" width="8" height="29" rx="3" fill="#fff" />
        <rect x="35" y="11.5" width="8" height="41" rx="3" fill="#fff" />
      </svg>
      <span style={{ fontSize: size * 0.72, fontWeight: 760, letterSpacing: '-0.035em', color: light ? C.white : C.navy }}>Racked</span>
    </div>
  )
}

function Caption({ kicker, text, duration }: { kicker: string; text: string; duration: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const enter = spring({ frame: frame - 6, fps, config: { damping: 20, stiffness: 140 } })
  const leave = ease(frame, [duration - 12, duration])
  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        bottom: 44,
        maxWidth: 760,
        padding: '18px 26px 20px',
        background: 'rgba(10,24,48,0.92)',
        borderRadius: 14,
        fontFamily: FONT,
        color: C.white,
        boxShadow: '0 20px 50px rgba(0,0,0,.35)',
        transform: `translateY(${(1 - enter) * 30 + leave * 20}px)`,
        opacity: Math.min(enter, 1 - leave)
      }}
    >
      <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: C.orange }}>{kicker}</div>
      <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6, lineHeight: 1.2 }}>{text}</div>
    </div>
  )
}

/** A device on a navy stage, for the tablet and phone clips. */
function Stage({ children, duration }: { children: ReactNode; duration: number }) {
  const frame = useCurrentFrame()
  const opacity = Math.min(ease(frame, [0, 12]), ease(frame, [duration - 12, duration], [1, 0]))
  return (
    <AbsoluteFill style={{ background: `radial-gradient(1000px 600px at 70% 30%, #1d3a6e 0%, ${C.navyDeep} 70%)`, opacity }}>
      {children}
    </AbsoluteFill>
  )
}

function Title({ duration }: { duration: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const a = spring({ frame, fps, config: { damping: 18 } })
  const b = spring({ frame: frame - 10, fps, config: { damping: 18 } })
  const out = ease(frame, [duration - 10, duration])
  return (
    <AbsoluteFill style={{ background: C.navyDeep, justifyContent: 'center', alignItems: 'center', fontFamily: FONT, opacity: 1 - out }}>
      <div style={{ transform: `scale(${0.9 + 0.1 * a})`, opacity: a }}>
        <Logo size={72} />
      </div>
      <div style={{ color: C.white, fontSize: 46, fontWeight: 800, marginTop: 34, opacity: b, transform: `translateY(${(1 - b) * 20}px)`, letterSpacing: -0.5 }}>
        Run your whole gym from the front desk.
      </div>
      <div style={{ color: '#9fb0cc', fontSize: 24, marginTop: 14, opacity: b }}>A one-minute tour, with a made-up gym.</div>
    </AbsoluteFill>
  )
}

function End({ duration }: { duration: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const a = spring({ frame, fps, config: { damping: 18 } })
  return (
    <AbsoluteFill style={{ background: C.navyDeep, justifyContent: 'center', alignItems: 'center', fontFamily: FONT, opacity: ease(frame, [0, 10]) * ease(frame, [duration - 2, duration], [1, 1]) }}>
      <Logo size={64} />
      <div style={{ color: C.white, fontSize: 52, fontWeight: 800, marginTop: 30, letterSpacing: -0.5, transform: `translateY(${(1 - a) * 20}px)` }}>See it with your own gym.</div>
      <div style={{ marginTop: 30, padding: '18px 40px', borderRadius: 999, background: C.orange, color: C.white, fontSize: 28, fontWeight: 700, transform: `scale(${0.9 + 0.1 * a})` }}>Book a free demo</div>
    </AbsoluteFill>
  )
}

const T = 75
const steps: Array<{ frames: number; kicker?: string; text?: string; render: (d: number) => ReactNode }> = [
  { frames: T, render: (d) => <Title duration={d} /> },
  { frames: CHECK_IN_FRAMES, kicker: 'Front desk', text: 'Find a member and check them in, in seconds.', render: () => <CheckInScene /> },
  {
    frames: DOOR_FRAMES,
    kicker: 'Door tablet',
    text: 'Members check themselves in. First names only, never phones or money.',
    render: (d) => (
      <Stage duration={d}>
        <div style={{ position: 'absolute', left: 220, top: 70, width: 1180 * 0.72, height: 820 * 0.72, borderRadius: 34, padding: 18, background: '#05080f', boxShadow: '0 40px 90px rgba(0,0,0,.5)' }}>
          <div style={{ width: 1180, height: 820, transform: 'scale(0.72)', transformOrigin: '0 0', borderRadius: 22, overflow: 'hidden' }}>
            <DoorClip />
          </div>
        </div>
      </Stage>
    )
  },
  { frames: OWED_FRAMES, kicker: 'Money owed', text: 'See who owes, remind them on WhatsApp, take the payment.', render: () => <OwedScene /> },
  {
    frames: PHONE_FRAMES,
    kicker: 'Instructors’ phones',
    text: 'Sell drinks and supplements from the gym floor. Stock keeps up.',
    render: (d) => (
      <Stage duration={d}>
        <div style={{ position: 'absolute', left: 860, top: 40, width: PHONE_W * 0.6 + 24, height: PHONE_H * 0.6 + 24, borderRadius: 52, background: '#05080f', padding: 12, boxSizing: 'border-box', boxShadow: '0 40px 90px rgba(0,0,0,.5)' }}>
          <div style={{ width: PHONE_W, height: PHONE_H, transform: 'scale(0.6)', transformOrigin: '0 0', borderRadius: 66, overflow: 'hidden' }}>
            <PhoneClip />
          </div>
        </div>
      </Stage>
    )
  },
  {
    frames: 120,
    kicker: 'Calendar',
    text: 'Classes, renewals due and each day’s takings on one calendar.',
    render: (d) => <Pan name="calendar" duration={d} />
  },
  {
    frames: 105,
    kicker: 'Personal training',
    text: 'Packages, sessions left, no-shows and trainer commission.',
    render: (d) => <Pan name="personal-training" duration={d} />
  },
  { frames: DASHBOARD_FRAMES, kicker: 'For the owner', text: 'Know how the month is going, wherever you are.', render: () => <DashboardScene /> },
  { frames: 100, render: (d) => <End duration={d} /> }
]

function Pan({ name, duration }: { name: string; duration: number }) {
  const frame = useCurrentFrame()
  const opacity = Math.min(ease(frame, [0, 12]), ease(frame, [duration - 12, duration], [1, 0]))
  const scale = interpolate(frame, [0, duration], [1.18, 1.04])
  const y = interpolate(frame, [0, duration], [-60, 0])
  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', background: C.page }}>
      <Img src={staticFile(`screens/${name}.png`)} style={{ width: 1440, height: 900, transform: `translateY(${y}px) scale(${scale})`, transformOrigin: '60% 20%' }} />
    </AbsoluteFill>
  )
}

export const WALKTHROUGH_FRAMES = steps.reduce((n, s) => n + s.frames, 0)

export function Walkthrough() {
  let at = 0
  return (
    <AbsoluteFill style={{ background: C.navyDeep }}>
      {steps.map((s, i) => {
        const from = at
        at += s.frames
        return (
          <Sequence key={i} from={from} durationInFrames={s.frames}>
            {s.render(s.frames)}
            {s.text && <Caption kicker={s.kicker ?? ''} text={s.text} duration={s.frames} />}
          </Sequence>
        )
      })}
    </AbsoluteFill>
  )
}

/** The link preview image (1200 x 630) for WhatsApp, Facebook and LinkedIn. */
export function OgImage() {
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 500px at 85% 10%, #234a8c 0%, ${C.navyDeep} 65%)`, fontFamily: FONT, padding: 64, boxSizing: 'border-box' }}>
      <Logo size={56} />
      <div style={{ color: C.white, fontSize: 60, fontWeight: 800, lineHeight: 1.05, marginTop: 44, letterSpacing: -1, width: 560 }}>
        Run your whole gym from the front desk.
      </div>
      <div style={{ color: '#9fb0cc', fontSize: 26, marginTop: 24, width: 520, lineHeight: 1.35 }}>Members, renewals, payments, money owed, PT, classes and the store. In your browser.</div>
      <div style={{ position: 'absolute', right: -90, top: 120, width: 700, height: 438, borderRadius: 14, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,.5)', border: '1px solid rgba(255,255,255,.15)', transform: 'rotate(-3deg)' }}>
        <Img src={staticFile('screens/dashboard.png')} style={{ width: 700, height: 438 }} />
      </div>
    </AbsoluteFill>
  )
}
