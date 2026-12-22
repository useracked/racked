// The front desk scenes, animated over real screenshots of the synthetic
// "Demo Fitness" gym (made-up members). Coordinates are in the 1440 x 900
// scene, which is the 2x screenshot at half size.
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Count, Cursor, Patch, SceneShell, Screen, Toast, ease } from './parts'
import { C, FONT } from './theme'

const LINK = '#1d4ea3'

/** A slice of a screenshot, moved by dy: used to push table rows down or up. */
function Slice({ name, x, y, w, h, dy }: { name: string; x: number; y: number; w: number; h: number; dy: number }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden' }}>
      <Img src={staticFile(`screens/${name}.png`)} style={{ position: 'absolute', left: -x, top: -y + dy, width: 1440, height: 900 }} />
    </div>
  )
}

function Badge({ children, bg = '#c3fae8', color = '#0ca678' }: { children: string; bg?: string; color?: string }) {
  return (
    <span style={{ background: bg, color, fontSize: 11.5, fontWeight: 700, letterSpacing: 0.6, padding: '3px 10px', borderRadius: 12 }}>{children}</span>
  )
}

export const CHECK_IN_FRAMES = 150

/** A member is checked in at the desk: search, pick, and the list and count update. */
export function CheckInScene() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const typed = 'Kasun H'.slice(0, Math.max(0, Math.floor((frame - 42) / 4)))
  const showList = frame >= 66 && frame < 94
  const added = frame >= 94
  const push = spring({ frame: frame - 94, fps, config: { damping: 20, stiffness: 140 } })
  const rowH = 53
  return (
    <SceneShell duration={CHECK_IN_FRAMES} fadeIn={0} origin="25% 30%">
      <Screen name="check-ins" />
      {/* The search box, typing */}
      {frame >= 38 && frame < 96 && (
        <Patch x={282} y={166} w={320} h={26} style={{ fontSize: 15, color: C.text, display: 'flex', alignItems: 'center' }}>
          {typed}
          <span style={{ width: 1.5, height: 18, background: C.text, marginLeft: 1, opacity: Math.floor(frame / 8) % 2 ? 1 : 0 }} />
        </Patch>
      )}
      {/* The table makes room for the new row */}
      {added && (
        <>
          <Slice name="check-ins" x={253} y={361} w={1166} h={539} dy={push * rowH} />
          <div
            style={{
              position: 'absolute',
              left: 253,
              top: 361,
              width: 1166,
              height: rowH * push,
              overflow: 'hidden',
              background: interpolate(frame, [94, 140], [0, 1], { extrapolateRight: 'clamp' }) < 1 ? '#fff9db' : C.white,
              borderBottom: `1px solid ${C.border}`,
              fontFamily: FONT,
              fontSize: 14.5,
              color: C.text
            }}
          >
            <div style={{ position: 'absolute', top: 16, left: 10 }}>10:04 AM</div>
            <div style={{ position: 'absolute', top: 16, left: 169, color: LINK }}>Kasun Herath</div>
            <div style={{ position: 'absolute', top: 15, left: 505 }}>
              <Badge>ACTIVE</Badge>
            </div>
            <div style={{ position: 'absolute', top: 16, left: 684, color: C.dimmed }}>Gym</div>
            <div style={{ position: 'absolute', top: 16, left: 921 }}>Front desk</div>
            <svg style={{ position: 'absolute', top: 17, left: 1150 }} width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={C.red} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
            </svg>
          </div>
          {/* The count goes up */}
          <Patch x={266} y={246} w={70} h={36} style={{ fontSize: 23, fontWeight: 700, display: 'flex', alignItems: 'center', color: C.text }}>
            <span style={{ display: 'inline-block', transform: `scale(${1 + 0.25 * Math.max(0, 1 - (frame - 94) / 12)})`, transformOrigin: 'left center' }}>26</span>
          </Patch>
        </>
      )}
      {/* Search results */}
      {showList && (
        <div
          style={{
            position: 'absolute',
            left: 252,
            top: 202,
            width: 360,
            background: C.white,
            borderRadius: 8,
            boxShadow: '0 10px 30px rgba(15,35,71,.18)',
            border: `1px solid ${C.border}`,
            fontFamily: FONT,
            padding: 6,
            opacity: ease(frame, [66, 72]),
            transform: `translateY(${ease(frame, [66, 72], [-6, 0])}px)`
          }}
        >
          <div style={{ padding: '10px 12px', borderRadius: 6, background: frame >= 80 ? '#edf2ff' : 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Kasun Herath</div>
              <div style={{ fontSize: 13, color: C.dimmed }}>070 000 1062 · Annual</div>
            </div>
            <Badge>ACTIVE</Badge>
          </div>
          <div style={{ padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Kasun Herath</div>
              <div style={{ fontSize: 13, color: C.dimmed }}>070 000 1126 · Six Months</div>
            </div>
            <Badge bg="#ffe8cc" color="#e8590c">ENDS SOON</Badge>
          </div>
        </div>
      )}
      <Cursor
        path={[
          { f: 10, x: 760, y: 560 },
          { f: 34, x: 430, y: 180 },
          { f: 74, x: 430, y: 182 },
          { f: 88, x: 470, y: 232 },
          { f: 120, x: 470, y: 232 },
          { f: 146, x: 640, y: 300 }
        ]}
        clicks={[36, 90]}
      />
      <Toast text="Kasun Herath checked in · active until 11 Jun 2027" from={98} until={148} width={440} x={1440 - 72 - 440} y={900 - 60 - 60} />
    </SceneShell>
  )
}

export const OWED_FRAMES = 170

/** Money owed: remind on WhatsApp, then take the payment, and the total falls. */
export function OwedScene() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const messaged = frame >= 34
  const bubble = spring({ frame: frame - 36, fps, config: { damping: 16, stiffness: 150 } })
  const bubbleOut = ease(frame, [78, 88])
  const modalIn = spring({ frame: frame - 100, fps, config: { damping: 20, stiffness: 180 } })
  const modalOut = ease(frame, [130, 138])
  const showModal = frame >= 100 && frame < 138
  const paid = frame >= 136
  return (
    <SceneShell duration={OWED_FRAMES} origin="70% 30%">
      <Screen name="owed" />
      {/* WhatsApp → Messaged, as the app shows after a reminder */}
      {messaged && (
        <Patch x={1174} y={322} w={114} h={36} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 108, height: 30, borderRadius: 6, background: '#f1f3f5', color: '#495057', fontSize: 13.5, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            ✓ Messaged
          </div>
        </Patch>
      )}
      {/* The WhatsApp message it opens, as an illustration */}
      {frame >= 36 && frame < 90 && (
        <div
          style={{
            position: 'absolute',
            right: 40,
            top: 410,
            width: 400,
            borderRadius: 18,
            background: '#0b141a',
            padding: 16,
            fontFamily: FONT,
            boxShadow: '0 20px 50px rgba(0,0,0,.35)',
            transform: `translateY(${(1 - bubble) * 40}px) scale(${0.95 + 0.05 * bubble})`,
            opacity: Math.min(bubble, 1 - bubbleOut)
          }}
        >
          <div style={{ color: '#e9edef', fontSize: 14, fontWeight: 600, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 28, height: 28, borderRadius: 14, background: '#25d366', display: 'grid', placeItems: 'center', color: '#fff', fontSize: 14 }}>S</span>
            Sanduni Wijesinghe
          </div>
          <div style={{ background: '#005c4b', color: '#e9edef', fontSize: 15, lineHeight: 1.45, padding: '10px 12px', borderRadius: '10px 10px 2px 10px', marginLeft: 40 }}>
            Hi Sanduni, a friendly reminder from Demo Fitness: Rs. 28,500 is still due for your Annual membership. Thank you!
            <div style={{ textAlign: 'right', fontSize: 11.5, color: '#8fb3aa', marginTop: 4 }}>10:12 ✓✓</div>
          </div>
        </div>
      )}
      {/* The row once paid */}
      {paid && (
        <div
          style={{
            position: 'absolute',
            left: 254,
            top: 302,
            width: 1164,
            height: 77,
            background: C.greenLight,
            opacity: ease(frame, [136, 144]),
            fontFamily: FONT,
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 10,
            gap: 18,
            color: '#2b8a3e',
            fontSize: 16,
            fontWeight: 600
          }}
        >
          <span style={{ width: 30, height: 30, borderRadius: 15, background: C.green, color: C.white, display: 'grid', placeItems: 'center' }}>✓</span>
          Sanduni Wijesinghe paid Rs. 28,500 in full · Receipt R-00341
        </div>
      )}
      {/* The total falls */}
      {paid && (
        <Patch x={249} y={208} w={320} h={34} color={C.page} style={{ fontSize: 16.5, fontWeight: 600, color: C.text, display: 'flex', alignItems: 'center', paddingLeft: 3 }}>
          13 members owe Rs.&nbsp;<Count from={226500} to={198000} start={138} end={160} />
        </Patch>
      )}
      {/* Take payment */}
      {showModal && (
        <AbsoluteFill style={{ background: `rgba(10,24,48,${0.4 * Math.min(modalIn, 1 - modalOut)})` }}>
          <div
            style={{
              position: 'absolute',
              left: 520,
              top: 230,
              width: 400,
              background: C.white,
              borderRadius: 12,
              padding: 24,
              fontFamily: FONT,
              boxShadow: '0 30px 60px rgba(0,0,0,.25)',
              transform: `translateY(${(1 - modalIn) * 30}px)`,
              opacity: Math.min(modalIn, 1 - modalOut)
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 700 }}>Take payment</div>
            <div style={{ fontSize: 14, color: C.dimmed, marginTop: 4 }}>Sanduni Wijesinghe · Annual membership</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 18 }}>Amount</div>
            <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, padding: '9px 12px', fontSize: 16, marginTop: 6 }}>Rs. 28,500</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 14, background: '#f1f3f5', borderRadius: 8, padding: 4 }}>
              {['Cash', 'Card', 'Bank transfer'].map((m, i) => (
                <div key={m} style={{ flex: 1, textAlign: 'center', padding: '7px 0', borderRadius: 6, fontSize: 14, fontWeight: 600, background: i === 0 ? C.white : 'transparent', boxShadow: i === 0 ? '0 1px 3px rgba(0,0,0,.12)' : 'none' }}>
                  {m}
                </div>
              ))}
            </div>
            <div style={{ marginTop: 20, background: C.navyButton, color: C.white, borderRadius: 6, padding: '11px 0', textAlign: 'center', fontSize: 15, fontWeight: 600, filter: frame >= 124 && frame < 130 ? 'brightness(1.3)' : 'none' }}>
              Save and print receipt
            </div>
          </div>
        </AbsoluteFill>
      )}
      <Cursor
        path={[
          { f: 6, x: 900, y: 600 },
          { f: 30, x: 1228, y: 341 },
          { f: 70, x: 1228, y: 341 },
          { f: 94, x: 1350, y: 341 },
          { f: 104, x: 1350, y: 341 },
          { f: 122, x: 740, y: 440 },
          { f: 150, x: 760, y: 470 }
        ]}
        clicks={[32, 96, 125]}
      />
      <Toast text="Payment saved · Receipt R-00341 printed" from={138} until={168} width={400} x={1440 - 72 - 400} y={900 - 60 - 60} />
    </SceneShell>
  )
}

export const DASHBOARD_FRAMES = 150

/** The owner's month: figures count up and the charts draw themselves. */
export function DashboardScene() {
  const frame = useCurrentFrame()
  const bars = ease(frame, [14, 62])
  const line = ease(frame, [24, 80])
  const tip = ease(frame, [86, 96])
  return (
    <SceneShell duration={DASHBOARD_FRAMES} origin="30% 45%">
      <Screen name="dashboard" />
      <Patch x={266} y={196} w={255} h={35} style={{ display: "flex", alignItems: "baseline", gap: 6, color: C.text, paddingTop: 1 }}>
        <span style={{ fontSize: 14, color: '#495057', fontWeight: 600 }}>Rs.</span>
        <span style={{ fontSize: 27, fontWeight: 700 }}>
          <Count from={0} to={881700} start={6} end={56} />
        </span>
      </Patch>
      <Patch x={563} y={196} w={110} h={35} style={{ display: 'flex', alignItems: 'center', fontSize: 27, fontWeight: 700, color: C.text }}>
        <Count from={0} to={103} start={6} end={56} />
      </Patch>
      {/* Income bars rise */}
      <Patch x={300} y={470} w={510} h={176 * (1 - bars)} style={{ top: 470 }} />
      {/* Active members line draws left to right */}
      <Patch x={900 + 505 * line} y={470} w={505 * (1 - line)} h={180} />
      {/* A tooltip on this month's bar */}
      {frame >= 86 && (
        <div
          style={{
            position: 'absolute',
            left: 640,
            top: 520,
            padding: '10px 14px',
            background: C.white,
            borderRadius: 8,
            border: `1px solid ${C.border}`,
            boxShadow: '0 8px 24px rgba(15,35,71,.18)',
            fontFamily: FONT,
            opacity: tip,
            transform: `translateY(${(1 - tip) * 8}px)`
          }}
        >
          <div style={{ fontSize: 13, color: C.dimmed }}>December, so far</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>Rs. 881,700</div>
          <div style={{ fontSize: 13, color: C.teal, fontWeight: 600 }}>↗ 26% on last month</div>
        </div>
      )}
      <Cursor
        path={[
          { f: 70, x: 600, y: 700 },
          { f: 90, x: 787, y: 540 },
          { f: 150, x: 792, y: 548 }
        ]}
      />
    </SceneShell>
  )
}

/** The 15-second loop at the top of the page. It ends on its own first frame, so it loops without a jump. */
export const HERO_FRAMES = 450
export function HeroLoop() {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: C.page }}>
      {frame >= HERO_FRAMES - 20 && <Screen name="check-ins" />}
      <Sequence durationInFrames={CHECK_IN_FRAMES}>
        <CheckInScene />
      </Sequence>
      <Sequence from={CHECK_IN_FRAMES - 12} durationInFrames={OWED_FRAMES}>
        <OwedScene />
      </Sequence>
      <Sequence from={CHECK_IN_FRAMES + OWED_FRAMES - 24} durationInFrames={HERO_FRAMES - (CHECK_IN_FRAMES + OWED_FRAMES - 24)}>
        <DashboardScene />
      </Sequence>
    </AbsoluteFill>
  )
}
