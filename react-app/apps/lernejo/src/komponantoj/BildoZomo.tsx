'use dom'
// Image d'une section en plein écran, à agrandir avec deux doigts (remarque d'une bêta-testeuse, leçon 10 : l'annonce
// du chaton perdu était trop petite pour être lue, sauf en passant par une capture d'écran). La WebView d'Expo ne
// permet pas le zoom de la page : le pincement, le déplacement et le double appui sont faits ici, en pointer events.
import { useRef, useState, type PointerEvent } from 'react'
import type { DOMProps } from 'expo/dom'

type Props = { src: string; alt?: string; dom?: DOMProps }
type Stato = { s: number; x: number; y: number }
type Punkto = { x: number; y: number }

const MAKS = 6

export default function BildoZomo({ src, alt }: Props) {
  const [t, setT] = useState<Stato>({ s: 1, x: 0, y: 0 })
  const fingroj = useRef(new Map<number, Punkto>())
  // état au début du geste en cours : échelle et position, écart et milieu des deux doigts
  const komenco = useRef<{ t: Stato; d: number; m: Punkto } | null>(null)
  const lastaFrapo = useRef(0)

  function gestoKomenco(nuna: Stato) {
    const p = [...fingroj.current.values()]
    komenco.current = { t: nuna, d: p.length > 1 ? distanco(p[0], p[1]) : 0, m: mezo(p) }
  }

  function malsupren(e: PointerEvent<HTMLDivElement>) {
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // pointeur déjà relâché : le geste continue sans capture
    }
    fingroj.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    gestoKomenco(t)
    if (fingroj.current.size === 1) {
      const nun = Date.now()
      // double appui : agrandir autour du doigt, ou revenir à la taille de l'écran
      if (nun - lastaFrapo.current < 300) {
        setT(t.s > 1 ? { s: 1, x: 0, y: 0 } : cxirkaux(t, { x: e.clientX, y: e.clientY }, 2.5))
        lastaFrapo.current = 0
      } else {
        lastaFrapo.current = nun
      }
    }
  }

  function movo(e: PointerEvent<HTMLDivElement>) {
    if (!fingroj.current.has(e.pointerId) || !komenco.current) return
    fingroj.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const k = komenco.current
    const p = [...fingroj.current.values()]
    const m = mezo(p)
    if (p.length > 1 && k.d > 0) {
      const s = Math.min(MAKS, Math.max(1, (k.t.s * distanco(p[0], p[1])) / k.d))
      // le point de l'image qui était sous le milieu des doigts y reste
      setT({ s, x: m.x - ((k.m.x - k.t.x) * s) / k.t.s, y: m.y - ((k.m.y - k.t.y) * s) / k.t.s })
    } else if (k.t.s > 1) {
      setT({ s: k.t.s, x: k.t.x + m.x - k.m.x, y: k.t.y + m.y - k.m.y })
    }
  }

  function supren(e: PointerEvent<HTMLDivElement>) {
    fingroj.current.delete(e.pointerId)
    setT((nuna) => {
      const fina = nuna.s <= 1.02 ? { s: 1, x: 0, y: 0 } : nuna
      gestoKomenco(fina)
      return fina
    })
  }

  return (
    <div
      onPointerDown={malsupren}
      onPointerMove={movo}
      onPointerUp={supren}
      onPointerCancel={supren}
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        background: '#000',
        touchAction: 'none',
        userSelect: 'none',
      }}
    >
      <img
        src={src}
        alt={alt ?? ''}
        draggable={false}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          transformOrigin: '0 0',
          transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})`,
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}

function distanco(a: Punkto, b: Punkto) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function mezo(p: Punkto[]): Punkto {
  if (p.length === 0) return { x: 0, y: 0 }
  if (p.length === 1) return p[0]
  return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }
}

function cxirkaux(t: Stato, p: Punkto, s: number): Stato {
  return { s, x: p.x - ((p.x - t.x) * s) / t.s, y: p.y - ((p.y - t.y) * s) / t.s }
}
