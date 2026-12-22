import type { CSSProperties, ReactNode } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { C, FONT } from './theme'

/** A screenshot of the real app, captured at 2x, filling a 1440 x 900 scene. Overlay coordinates are half the screenshot's pixels. */
export function Screen({ name }: { name: string }) {
  return <Img src={staticFile(`screens/${name}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 900 }} />
}

/** Clamped interpolation with an ease, the one most animations here need. */
export function ease(frame: number, range: [number, number], out: [number, number] = [0, 1]): number {
  return interpolate(frame, range, out, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.33, 0, 0.2, 1)
  })
}

/** A patch of plain colour, used to hide a number in the screenshot before drawing a changing one over it. */
export function Patch({ x, y, w, h, color = C.white, children, style }: { x: number; y: number; w: number; h: number; color?: string; children?: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, fontFamily: FONT, ...style }}>{children}</div>
}

/** Counts from one value to another, formatted like the app (Rs. 1,234). */
export function Count({ from, to, start, end, prefix = '', format = true }: { from: number; to: number; start: number; end: number; prefix?: string; format?: boolean }) {
  const frame = useCurrentFrame()
  const value = Math.round(ease(frame, [start, end], [from, to]))
  return <>{prefix}{format ? value.toLocaleString('en-US') : value}</>
}

type Point = { f: number; x: number; y: number }

/** A mouse pointer that glides between points and shows a ripple on each click frame. */
export function Cursor({ path, clicks = [] }: { path: Point[]; clicks?: number[] }) {
  const frame = useCurrentFrame()
  let x = path[0].x
  let y = path[0].y
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i]
    const b = path[i + 1]
    if (frame >= a.f && frame <= b.f) {
      x = ease(frame, [a.f, b.f], [a.x, b.x])
      y = ease(frame, [a.f, b.f], [a.y, b.y])
    } else if (frame > b.f) {
      x = b.x
      y = b.y
    }
  }
  const visible = ease(frame, [path[0].f - 8, path[0].f], [0, 1])
  const pressed = clicks.some((c) => frame >= c && frame < c + 5)
  return (
    <>
      {clicks.map((c) => {
        const t = frame - c
        if (t < 0 || t > 18) return null
        const r = interpolate(t, [0, 18], [6, 34])
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              border: `3px solid ${C.orange}`,
              opacity: interpolate(t, [0, 18], [0.9, 0])
            }}
          />
        )
      })}
      <svg
        width="30"
        height="30"
        viewBox="0 0 24 24"
        style={{ position: 'absolute', left: x - 4, top: y - 3, opacity: visible, transform: `scale(${pressed ? 0.85 : 1})`, transformOrigin: '4px 3px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.35))' }}
      >
        <path d="M4 2.5 L4 19 L8.6 14.8 L11.6 21.4 L14.4 20.2 L11.5 13.7 L17.6 13.4 Z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </>
  )
}

/** A finger tap for touch screens: a soft dot that presses and fades. */
export function Tap({ x, y, at, size = 56 }: { x: number; y: number; at: number; size?: number }) {
  const frame = useCurrentFrame()
  const t = frame - at
  if (t < -6 || t > 16) return null
  const s = interpolate(t, [-6, 0, 16], [1.2, 0.8, 1.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  const o = interpolate(t, [-6, 0, 16], [0, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'rgba(36, 81, 166, 0.55)',
        boxShadow: '0 0 0 6px rgba(36,81,166,0.18)',
        transform: `scale(${s})`,
        opacity: o
      }}
    />
  )
}

/** The app's notification: a card with a coloured bar that slides in, stays, and slides out. */
export function Toast({ text, from, until, x = 1440 - 24 - 420, y = 900 - 24 - 74, color = C.teal, width = 420 }: { text: string; from: number; until: number; x?: number; y?: number; color?: string; width?: number }) {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const enter = spring({ frame: frame - from, fps, config: { damping: 18, stiffness: 160 } })
  const leave = ease(frame, [until - 8, until], [0, 1])
  if (frame < from || frame > until) return null
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        padding: '16px 18px 16px 22px',
        background: C.white,
        borderRadius: 10,
        boxShadow: '0 10px 30px rgba(15,35,71,.22), 0 2px 6px rgba(15,35,71,.12)',
        fontFamily: FONT,
        fontSize: 16,
        color: C.text,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        transform: `translateY(${(1 - enter) * 30 + leave * 20}px)`,
        opacity: Math.min(enter, 1 - leave),
        overflow: 'hidden'
      }}
    >
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, background: color }} />
      <div style={{ width: 26, height: 26, borderRadius: 13, background: color, color: C.white, display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 700, flex: 'none' }}>✓</div>
      <div style={{ lineHeight: 1.35 }}>{text}</div>
    </div>
  )
}

/** Fades a scene in and out at its edges, with a slow push-in so screenshots never feel static. */
export function SceneShell({ children, duration, fadeIn = 12, fadeOut = 12, zoom = 0.03, origin = '50% 40%' }: { children: ReactNode; duration: number; fadeIn?: number; fadeOut?: number; zoom?: number; origin?: string }) {
  const frame = useCurrentFrame()
  const opacity = Math.min(fadeIn ? ease(frame, [0, fadeIn]) : 1, fadeOut ? ease(frame, [duration - fadeOut, duration], [1, 0]) : 1)
  const scale = interpolate(frame, [0, duration], [1, 1 + zoom])
  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: origin }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  )
}
