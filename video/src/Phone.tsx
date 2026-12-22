// The instructors' phone page: sell a drink in two taps, stock goes down.
// Over a real 3x screenshot of the page (1170 x 2532), shown at 600 px wide.
// The sale sheet uses the app's own labels (src/renderer/staff/StaffApp.tsx).
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Patch, Tap, ease } from './parts'
import { C, FONT } from './theme'

export const PHONE_W = 600
export const PHONE_H = 1298
export const PHONE_FRAMES = 240
const S = PHONE_W / 1170
const TAP_CARD = 30
const TAP_RECORD = 100

function Button({ children, active, height = 65, dark, style }: { children: React.ReactNode; active?: boolean; height?: number; dark?: boolean; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        height,
        borderRadius: 8,
        border: dark || active ? 'none' : `1.5px solid ${C.border}`,
        background: dark ? C.navyButton : active ? '#e7f0ff' : C.white,
        color: dark ? C.white : active ? '#1c4ba0' : C.text,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 23,
        fontWeight: 600,
        ...style
      }}
    >
      {children}
    </div>
  )
}

export function PhoneClip() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const open = spring({ frame: frame - (TAP_CARD + 4), fps, config: { damping: 22, stiffness: 170 } })
  const close = ease(frame, [TAP_RECORD + 4, TAP_RECORD + 16])
  const sheetUp = frame < TAP_RECORD + 4 ? open : 1 - close
  const sheetH = 660
  const sold = frame >= TAP_RECORD + 10
  const notice = spring({ frame: frame - (TAP_RECORD + 12), fps, config: { damping: 18, stiffness: 160 } })
  const noticeOut = ease(frame, [205, 215])
  const fade = Math.min(ease(frame, [0, 8]), ease(frame, [PHONE_FRAMES - 14, PHONE_FRAMES], [1, 0]))

  return (
    <AbsoluteFill style={{ background: C.page, fontFamily: FONT, opacity: fade }}>
      <Img src={staticFile('screens/phone-staff.png')} style={{ position: 'absolute', left: 0, top: 0, width: PHONE_W, height: 2532 * S }} />
      {sold && (
        <Patch x={420} y={641} w={134} h={34} style={{ fontSize: 21.5, color: C.dimmed, textAlign: 'right', lineHeight: '34px' }}>
          <span style={{ color: frame < TAP_RECORD + 40 ? C.teal : C.dimmed, fontWeight: frame < TAP_RECORD + 40 ? 700 : 400 }}>70 in stock</span>
        </Patch>
      )}
      {/* The card flashes on tap; drawn over the patch so the tint covers both */}
      <div style={{ position: 'absolute', left: 50 * S, top: 1166 * S, width: 1070 * S, height: 232 * S, borderRadius: 12, background: '#1c4ba0', opacity: frame >= TAP_CARD && frame < TAP_CARD + 10 ? 0.1 : sold ? 0.08 * (1 - ease(frame, [TAP_RECORD + 10, TAP_RECORD + 50])) : 0 }} />

      {/* The sale sheet */}
      {sheetUp > 0.001 && (
        <>
          <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * sheetUp})` }} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              width: PHONE_W,
              top: PHONE_H - sheetH * sheetUp,
              height: sheetH,
              background: C.white,
              borderRadius: '24px 24px 0 0',
              padding: '30px 28px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: 18
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>Isotonic Drink</div>
              <div style={{ fontSize: 28, color: C.dimmed }}>✕</div>
            </div>
            <div style={{ fontSize: 23, color: C.dimmed }}>Rs. 350 each · 71 in stock</div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <Button style={{ width: 65 }}>−</Button>
              <div style={{ flex: 1, height: 65, borderRadius: 8, border: `1.5px solid ${C.border}`, display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 700 }}>1</div>
              <Button style={{ width: 65 }}>+</Button>
            </div>
            <Button style={{ justifyContent: 'flex-start', paddingLeft: 20, color: C.dimmed, fontWeight: 500 }}>👤&nbsp;&nbsp;Who’s buying? (optional)</Button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Button active>Cash</Button>
              <Button>Card</Button>
              <Button>Bank transfer</Button>
              <Button>On credit</Button>
            </div>
            <Button dark height={77} style={{ fontSize: 25, filter: frame >= TAP_RECORD && frame < TAP_RECORD + 5 ? 'brightness(1.35)' : 'none' }}>
              Record sale · Rs. 350
            </Button>
          </div>
        </>
      )}

      {/* The notice after a sale */}
      {sold && (
        <div
          style={{
            position: 'absolute',
            left: 22,
            right: 22,
            top: 82,
            padding: '20px 22px',
            borderRadius: 12,
            background: '#e6fcf5',
            border: `1.5px solid #96f2d7`,
            color: '#087f5b',
            fontSize: 22,
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 12px 30px rgba(0,0,0,.12)',
            transform: `translateY(${(1 - notice) * -40}px)`,
            opacity: Math.min(notice, 1 - noticeOut)
          }}
        >
          <span>Sold 1 × Isotonic Drink · Rs. 350 cash</span>
          <span style={{ color: '#c92a2a', fontSize: 20 }}>Undo</span>
        </div>
      )}

      <Tap x={300} y={1282 * S} at={TAP_CARD} size={70} />
      <Tap x={300} y={PHONE_H - 30 - 38} at={TAP_RECORD} size={70} />
    </AbsoluteFill>
  )
}
