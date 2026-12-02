"use client"

/**
 * Halftone headline for the hero — the same dot-typography engine as the
 * footer wordmark, adapted carefully for its context:
 *
 * 1. Transparent canvas: the hero's blue gradient and kinetic grid must show
 *    through, so the frame is cleared, never painted.
 * 2. No crop: the footer hangs its word off the bottom edge on purpose; the
 *    headline has to sit whole, vertically centred in its band.
 * 3. Two-axis fit: the type is sized to span the width, then reduced if the
 *    block height (one line, or the stacked mobile set) would overflow.
 * 4. Mobile stacking: below `stackBelow` the headline breaks into
 *    `stackLines`, each line fitted to the same width.
 *
 * Interaction is identical: dots part around the pointer on springs and warm
 * toward amber; a click sends a shock ring through the word. Reduced-motion
 * users get a static, settled field.
 */

import * as React from "react"
import { canAnimateAmbient } from "@/lib/ambient"

export interface HalftoneHeroTextProps {
  text: string
  /** Ink of the dots at rest. */
  ink?: string
  /** Colour a dot warms toward as it is pushed off its place. */
  warm?: string
  /** Distance between dot centres, in CSS px. */
  dotGap?: number
  /** How far the pointer pushes, in CSS px. */
  radius?: number
  /** Canvas font family string (resolved by the host — canvas can't read CSS vars). */
  fontFamily: string
  /** Lines to stack once the canvas is narrower than `stackBelow`. */
  stackLines?: string[]
  /** Canvas width in CSS px below which `stackLines` replaces `text`. */
  stackBelow?: number
  className?: string
}

/** Hex → [r, g, b] in 0–255, or null for anything that isn't #rgb / #rrggbb. */
function htHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim())
  if (!m) return null
  const h = m[1].length === 3 ? m[1].split("").map((c) => c + c).join("") : m[1]
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

/** Dot radius for a cell coverage in [0, 1]: area-true, so tone stays even. */
function htRadius(coverage: number, gap: number, factor = 0.56) {
  const c = coverage < 0 ? 0 : coverage > 1 ? 1 : coverage
  return Math.sqrt(c) * gap * factor
}

/** One spring step home, plus the push from a pointer within radius r. */
function htStep(
  x: number, y: number, vx: number, vy: number,
  hx: number, hy: number, px: number, py: number, r: number,
): [number, number, number, number] {
  const dx = x - px
  const dy = y - py
  const d2 = dx * dx + dy * dy
  if (r > 0 && d2 < r * r) {
    const d = Math.sqrt(d2) + 0.001
    const f = (1 - d / r) * 2.6
    vx += (dx / d) * f
    vy += (dy / d) * f
  }
  vx = (vx + (hx - x) * 0.05) * 0.84
  vy = (vy + (hy - y) * 0.05) * 0.84
  return [x + vx, y + vy, vx, vy]
}

/** How warm a dot is drawn: 0 at home, 1 once it is `span` px or more away. */
function htWarmth(x: number, y: number, hx: number, hy: number, span: number) {
  const d = Math.hypot(x - hx, y - hy)
  return span > 0 ? Math.min(1, d / span) : 0
}

export default function HalftoneHeroText({
  text,
  ink = "#0c1f33",
  warm = "#f2a65a",
  dotGap = 5,
  radius = 80,
  fontFamily,
  stackLines,
  stackBelow = 0,
  className = "",
}: HalftoneHeroTextProps) {
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)
  const opts = React.useRef({ ink, warm, dotGap, radius, fontFamily, text, stackLines, stackBelow })
  opts.current = { ink, warm, dotGap, radius, fontFamily, text, stackLines, stackBelow }
  const key = [text, dotGap, radius, fontFamily, ink, warm, (stackLines || []).join("/"), stackBelow].join("|")

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Touch screens never hover and mid-range phones spend the first-paint
    // budget feeding canvases, so on those the field is drawn once and left
    // alone: no pointer listeners, no loop, no shock ring.
    const reduced = !canAnimateAmbient()
    let w = 0
    let h = 0
    let dpr = 1
    let px = -1e5
    let py = -1e5
    let raf = 0
    let visible = true
    let awake = true
    let ring = { x: 0, y: 0, t: -1 }
    // Flat arrays: x, y, vx, vy, hx, hy, r per dot.
    let dots = new Float32Array(0)
    let count = 0
    const inkRgb = htHex(opts.current.ink) || [12, 31, 51]
    const warmRgb = htHex(opts.current.warm) || [242, 166, 90]

    const layout = () => {
      const o = opts.current
      const rect = canvas.getBoundingClientRect()
      w = Math.max(1, Math.round(rect.width))
      h = Math.max(1, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)

      // Rasterise the word once, at a size that fills the width and fits the
      // band's height, on a 1x mask.
      // One fitted word on wide screens; a stacked set ("Meet" / "Dr. Amit" /
      // "Aggarwal") once the band is narrower than stackBelow.
      const stacked =
        !!o.stackLines && o.stackLines.length > 1 && w < (o.stackBelow || 0)

      const mask = document.createElement("canvas")
      mask.width = w
      mask.height = h
      const m = mask.getContext("2d", { willReadFrequently: true })
      if (!m) return
      const face = "400 100px " + o.fontFamily
      m.font = face
      const lines = (stacked ? o.stackLines! : [o.text])
        .map((line) => line.trim())
        .filter(Boolean)
      if (!lines.length) return

      const measure = (size: number) => {
        m.font = "400 " + size + "px " + o.fontFamily
        return lines.map((line) => m.measureText(line))
      }

      const widest = Math.max(...measure(100).map((box) => box.width))
      if (widest <= 0) return
      let fit = (w / widest) * 100

      // Height guard: the whole block (every stacked line) has to sit inside
      // 90% of the band — descenders of the last line were reaching the edge
      // and getting shaved at 94%.
      const maxH = h * 0.9
      const blockOf = (size: number) => {
        const boxes = measure(size)
        const cap = Math.max(
          ...boxes.map((box) => box.actualBoundingBoxAscent || size * 0.72),
        )
        const desc = Math.max(
          ...boxes.map((box) => box.actualBoundingBoxDescent || size * 0.02),
        )
        // Advance from the inked glyph height (cap + descender) plus a little
        // leading, so the stacked lines read as lines without gaps.
        const step = (cap + desc) * 1.15
        return {
          boxes,
          cap,
          step,
          height: (lines.length - 1) * step + cap + desc,
        }
      }
      let block = blockOf(fit)
      if (block.height > maxH) {
        fit = fit * (maxH / block.height)
        block = blockOf(fit)
      }

      m.fillStyle = "#000"
      m.textBaseline = "alphabetic"
      // Centre the block on the band, then draw line by line.
      let baseline = h / 2 - block.height / 2 + block.cap
      lines.forEach((line, i) => {
        m.fillText(line, (w - block.boxes[i].width) / 2, baseline)
        baseline += block.step
      })
      const img = m.getImageData(0, 0, w, h).data

      // Stacked type is drawn much larger on a phone, so the same pitch reads
      // as coarse: a finer lattice with smaller dots keeps the halftone dense.
      const gap = Math.max(2, stacked ? o.dotGap - 1 : o.dotGap)
      const dotFactor = stacked ? 0.5 : 0.56
      const cols = Math.ceil(w / gap)
      const rows = Math.ceil(h / gap)
      const tmp: number[] = []
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          // Coverage: average alpha over a 3×3 sample of the cell.
          let sum = 0
          for (let sy = 0; sy < 3; sy++) {
            for (let sx = 0; sx < 3; sx++) {
              const x = Math.min(w - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3))
              const y = Math.min(h - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3))
              sum += img[(y * w + x) * 4 + 3]
            }
          }
          const cov = sum / (9 * 255)
          if (cov < 0.06) continue
          const hx = gx * gap + gap / 2
          const hy = gy * gap + gap / 2
          tmp.push(hx, hy, 0, 0, hx, hy, htRadius(cov, gap, dotFactor))
        }
      }
      dots = new Float32Array(tmp)
      count = tmp.length / 7
      awake = true
    }

    const draw = (now: number) => {
      const o = opts.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Transparent frame — the hero gradient shows through.
      ctx.clearRect(0, 0, w, h)

      const r = Math.max(0, o.radius)
      const ringAge = ring.t < 0 ? 1e9 : now - ring.t
      const ringR = ringAge * 0.9
      let moving = false
      for (let i = 0; i < count; i++) {
        const j = i * 7
        let x = dots[j]
        let y = dots[j + 1]
        let vx = dots[j + 2]
        let vy = dots[j + 3]
        const hx = dots[j + 4]
        const hy = dots[j + 5]
        if (!reduced) {
          if (ringAge < 900) {
            const dx = hx - ring.x
            const dy = hy - ring.y
            const d = Math.sqrt(dx * dx + dy * dy) + 0.001
            const band = 1 - Math.min(1, Math.abs(d - ringR) / 26)
            if (band > 0) {
              const f = band * 3.2 * (1 - ringAge / 900)
              vx += (dx / d) * f
              vy += (dy / d) * f
            }
          }
          const s = htStep(x, y, vx, vy, hx, hy, px, py, r)
          x = s[0]
          y = s[1]
          vx = s[2]
          vy = s[3]
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - hx) + Math.abs(y - hy) > 0.05) moving = true
          else {
            x = hx
            y = hy
            vx = 0
            vy = 0
          }
          dots[j] = x
          dots[j + 1] = y
          dots[j + 2] = vx
          dots[j + 3] = vy
        }
        const k = htWarmth(x, y, hx, hy, 28)
        ctx.fillStyle =
          k > 0.02
            ? "rgb(" +
              Math.round(inkRgb[0] + (warmRgb[0] - inkRgb[0]) * k) + "," +
              Math.round(inkRgb[1] + (warmRgb[1] - inkRgb[1]) * k) + "," +
              Math.round(inkRgb[2] + (warmRgb[2] - inkRgb[2]) * k) + ")"
            : o.ink
        ctx.beginPath()
        ctx.arc(x, y, dots[j + 6], 0, 6.2832)
        ctx.fill()
      }
      // Sleep once everything is home and nothing is pushing.
      awake = moving || ringAge < 900 || px > -1e4
    }

    const loop = (now: number) => {
      raf = 0
      if (!visible) return
      draw(now)
      if (awake) raf = requestAnimationFrame(loop)
    }
    const wake = () => {
      awake = true
      if (!raf && visible) raf = requestAnimationFrame(loop)
    }

    const toLocal = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect()
      return [e.clientX - b.left, e.clientY - b.top]
    }
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e)
      px = p[0]
      py = p[1]
      wake()
    }
    const onLeave = () => {
      px = -1e5
      py = -1e5
      wake()
    }
    const onDown = (e: PointerEvent) => {
      if (reduced) return
      const p = toLocal(e)
      ring = { x: p[0], y: p[1], t: performance.now() }
      wake()
    }

    layout()
    draw(performance.now())
    wake()

    // Pointer work only exists on devices that will send it a pointer.
    if (!reduced) {
      canvas.addEventListener("pointermove", onMove)
      canvas.addEventListener("pointerleave", onLeave)
      canvas.addEventListener("pointerdown", onDown)
    }
    const ro = new ResizeObserver(() => {
      layout()
      wake()
    })
    ro.observe(canvas)
    const io = new IntersectionObserver((entries) => {
      visible = entries[0] ? entries[0].isIntersecting : true
      if (visible) wake()
    })
    io.observe(canvas)
    // A hidden tab should cost nothing, not just less.
    const onVisibility = () => {
      visible = !document.hidden
      if (visible) wake()
    }
    document.addEventListener("visibilitychange", onVisibility)
    // A web font that lands late re-sets the word in its real face.
    let alive = true
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return
        layout()
        wake()
      })
    }

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
      canvas.removeEventListener("pointerdown", onDown)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [key])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
    />
  )
}
