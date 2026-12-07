import { useEffect, useRef } from 'react'
import { journey } from '@/animation/journey'
import { useIsDesktop, useReducedMotion } from '@/hooks/useMediaQuery'

export function CustomCursor() {
  const isDesktop = useIsDesktop()
  const reducedMotion = useReducedMotion()
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const enabled = isDesktop && !reducedMotion

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor')
      return
    }
    document.documentElement.classList.add('has-custom-cursor')

    let frame = 0
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let ringX = x
    let ringY = y
    let scale = 1
    let targetScale = 1

    const handleMove = (event: PointerEvent) => {
      x = event.clientX
      y = event.clientY
      const target = event.target as HTMLElement | null
      targetScale = target?.closest('[data-cursor="interactive"]') ? 1.9 : 1
    }
    const handleDown = () => {
      targetScale = 0.7
    }
    const handleUp = () => {
      targetScale = 1
    }

    const loop = () => {
      ringX += (x - ringX) * 0.16
      ringY += (y - ringY) * 0.16
      scale += (targetScale - scale) * 0.16
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
      }
      frame = window.requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleDown)
    window.addEventListener('pointerup', handleUp)
    frame = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUp)
      document.documentElement.classList.remove('has-custom-cursor')
      journey.pointerActive = 0
    }
  }, [enabled])

  if (!enabled) return null

  return (
    <div className="cursor" aria-hidden="true">
      <div className="cursor__dot" ref={dotRef} />
      <div className="cursor__ring" ref={ringRef} />
    </div>
  )
}