// The door tablet: a member types their number, taps their name, and is welcomed.
// Rebuilt from the app's door screen (src/renderer/door/DoorApp.tsx) so the
// typing is crisp; the words are the app's own. 1180 x 820, a landscape tablet.
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { Tap, ease } from './parts'
import { C, FONT } from './theme'

export const DOOR_FRAMES = 270
const NUMBER = '0700001062'
const TYPE_START = 22
const PER_KEY = 10
const CONTINUE_AT = TYPE_START + NUMBER.length * PER_KEY + 12 // 134
const NAME_AT = CONTINUE_AT + 40 // 174
const WELCOME_AT = NAME_AT + 10

const CARD = { left: 310, width: 560 }
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫']

function keyCentre(key: string): { x: number; y: number } {
  const i = KEYS.indexOf(key)
  const col = i % 3
  const row = Math.floor(i / 3)
  const w = (CARD.width - 64 - 24) / 3
  return { x: CARD.left + 32 + col * (w + 12) + w / 2, y: 318 + row * 92 + 40 }
}

function spaced(digits: string): string {
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)].filter(Boolean).join(' ')
}

export function DoorClip() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const typedCount = Math.max(0, Math.min(NUMBER.length, Math.floor((frame - TYPE_START) / PER_KEY) + 1))
  const typed = frame < TYPE_START ? '' : NUMBER.slice(0, typedCount)
  const stage = frame < CONTINUE_AT + 6 ? 'keypad' : frame < WELCOME_AT ? 'name' : 'welcome'
  const lastKeyFrame = TYPE_START + (typedCount - 1) * PER_KEY
  const pressedKey = frame >= TYPE_START && frame - lastKeyFrame < 5 && stage === 'keypad' ? typed.at(-1) : undefined
  const enterName = spring({ frame: frame - (CONTINUE_AT + 6), fps, config: { damping: 20, stiffness: 170 } })
  const enterWelcome = spring({ frame: frame - WELCOME_AT, fps, config: { damping: 14, stiffness: 140 } })
  const fadeOut = ease(frame, [DOOR_FRAMES - 14, DOOR_FRAMES], [1, 0])
  const fadeIn = ease(frame, [0, 8])

  return (
    <AbsoluteFill style={{ background: C.navy, fontFamily: FONT, color: C.text }}>
      <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
        <div style={{ position: 'absolute', left: CARD.left, top: 24, color: C.white, fontSize: 21, fontWeight: 600 }}>Demo Fitness</div>
        <div style={{ position: 'absolute', left: CARD.left + CARD.width - 120, width: 120, textAlign: 'right', top: 16, color: C.white, fontSize: 30, fontWeight: 700 }}>06:42</div>

        {stage === 'keypad' && (
          <div style={{ position: 'absolute', left: CARD.left, top: 74, width: CARD.width, height: 726, background: C.white, borderRadius: 18, padding: 32, boxSizing: 'border-box' }}>
            <div style={{ fontSize: 25, fontWeight: 700 }}>Check in</div>
            <div style={{ fontSize: 17, color: C.dimmed, marginTop: 14 }}>Type your mobile number</div>
            <div style={{ marginTop: 18, height: 92, borderRadius: 10, background: C.page, border: `1px solid ${C.border}`, display: 'grid', placeItems: 'center', fontSize: 37, fontWeight: 700, letterSpacing: 1.5, boxShadow: '0 6px 18px rgba(0,0,0,.06)' }}>
              {typed ? spaced(typed) : <span style={{ color: '#ced4da' }}>• • • • • • • • • •</span>}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
              {KEYS.map((k) => {
                const special = k === 'Clear' || k === '⌫'
                const down = pressedKey === k
                return (
                  <div
                    key={k}
                    style={{
                      height: 80,
                      borderRadius: 8,
                      border: special ? 'none' : `1px solid ${C.border}`,
                      background: down ? '#e7f0ff' : special ? '#f1f3f5' : C.white,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: special ? 19 : 31,
                      fontWeight: special ? 400 : 600,
                      transform: down ? 'scale(0.96)' : 'none'
                    }}
                  >
                    {k}
                  </div>
                )
              })}
            </div>
            <div style={{ marginTop: 16, height: 70, borderRadius: 8, background: typed.length === NUMBER.length ? C.navyButton : '#ced4da', color: C.white, display: 'grid', placeItems: 'center', fontSize: 25, fontWeight: 600, transform: frame >= CONTINUE_AT && frame < CONTINUE_AT + 5 ? 'scale(0.98)' : 'none' }}>
              Continue
            </div>
          </div>
        )}

        {stage === 'name' && (
          <div style={{ position: 'absolute', left: CARD.left, top: 300, width: CARD.width, background: C.white, borderRadius: 18, padding: 32, boxSizing: 'border-box', transform: `scale(${0.96 + 0.04 * enterName})`, opacity: enterName }}>
            <div style={{ fontSize: 25, fontWeight: 700 }}>Tap your name</div>
            <div style={{ marginTop: 20, height: 80, borderRadius: 8, border: `1px solid ${C.border}`, display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 600, background: frame >= NAME_AT && frame < NAME_AT + 6 ? '#e7f0ff' : C.white }}>
              Kasun H.
            </div>
            <div style={{ marginTop: 22, textAlign: 'center', fontSize: 17, fontWeight: 600, color: '#343a40' }}>Not me – start again</div>
          </div>
        )}

        {stage === 'welcome' && (
          <div style={{ position: 'absolute', left: CARD.left - 40, top: 190, width: CARD.width + 80, background: C.white, borderRadius: 18, padding: '44px 32px', boxSizing: 'border-box', textAlign: 'center', transform: `translateY(${(1 - enterWelcome) * 24}px)`, opacity: Math.min(1, enterWelcome * 1.4) }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: C.tealLight, margin: '0 auto', display: 'grid', placeItems: 'center', transform: `scale(${enterWelcome})` }}>
              <svg width="84" height="84" viewBox="0 0 24 24" fill="none" stroke={C.teal} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M9 12l2 2l4 -4" strokeDasharray="10" strokeDashoffset={10 * (1 - ease(frame, [WELCOME_AT + 6, WELCOME_AT + 20]))} />
              </svg>
            </div>
            <div style={{ fontSize: 40, fontWeight: 700, marginTop: 26 }}>Welcome, Kasun!</div>
            <div style={{ fontSize: 22, color: C.dimmed, marginTop: 14 }}>Active until 11 Jun 2027</div>
            <div style={{ margin: '30px auto 0', width: 140, height: 58, borderRadius: 8, background: '#e7f5ff', color: '#1c7ed6', display: 'grid', placeItems: 'center', fontSize: 21, fontWeight: 600 }}>Done</div>
          </div>
        )}

        {NUMBER.split('').map((d, i) => {
          const c = keyCentre(d)
          return <Tap key={i} x={c.x} y={c.y} at={TYPE_START + i * PER_KEY} />
        })}
        <Tap x={CARD.left + CARD.width / 2} y={74 + 726 - 32 - 35} at={CONTINUE_AT} size={64} />
        <Tap x={CARD.left + CARD.width / 2} y={300 + 32 + 30 + 20 + 40} at={NAME_AT} size={64} />
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
