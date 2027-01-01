import { useEffect, useRef } from 'react'

// x: position in the side gap (0-1), y: % of the screen height, size: px
const GAP_BUBBLES = [
  { x: 0.55, y: 14, size: 46 },
  { x: 0.15, y: 27, size: 30 },
  { x: 0.6, y: 38, size: 64 },
  { x: 0.1, y: 51, size: 52 },
  { x: 0.65, y: 62, size: 28 },
  { x: 0.3, y: 72, size: 72 },
  { x: 0.7, y: 86, size: 40 },
]
const BUBBLES = ['left', 'right'].flatMap((side) =>
  GAP_BUBBLES.map((bubble) => ({
    ...bubble,
    side,
    y: side === 'left' ? bubble.y : bubble.y - 5,
  })),
)

const MOUSE_DISTANCE = 140
const PUSH = 2.2
const PULL_BACK = 0.008
const SLOW_DOWN = 0.93

function Bubbles() {
  const layerRef = useRef(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const floatHeight = reduceMotion ? 0 : 8

    const layer = layerRef.current
    const bubbles = [...layer.children].map((element) => ({
      element,
      x: 0,
      y: 0,
      speedX: 0,
      speedY: 0,
    }))
    let mouse = null
    let lastTime = performance.now()
    let frame

    const handleMove = (event) => {
      mouse = { x: event.clientX, y: event.clientY }
    }
    const handleLeave = () => {
      mouse = null
    }

    const animate = (time) => {
      const step = Math.min((time - lastTime) / 16, 2)
      lastTime = time
      const area = layer.getBoundingClientRect()

      bubbles.forEach((bubble, index) => {
        const { element } = bubble
        const radius = element.offsetWidth / 2

        if (mouse) {
          const dx = area.left + element.offsetLeft + radius + bubble.x - mouse.x
          const dy = area.top + element.offsetTop + radius + bubble.y - mouse.y
          const distance = Math.hypot(dx, dy) || 1
          const push = Math.max(0, 1 - distance / MOUSE_DISTANCE) * PUSH * step
          bubble.speedX += (dx / distance) * push
          bubble.speedY += (dy / distance) * push
        }

        bubble.speedX = (bubble.speedX - bubble.x * PULL_BACK * step) * SLOW_DOWN ** step
        bubble.speedY = (bubble.speedY - bubble.y * PULL_BACK * step) * SLOW_DOWN ** step
        bubble.x += bubble.speedX * step
        bubble.y += bubble.speedY * step

        const float = Math.sin(time / 1500 + index * 2) * floatHeight
        element.style.transform = `translate(${bubble.x}px, ${bubble.y + float}px)`
      })
      frame = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', handleMove)
    document.documentElement.addEventListener('mouseleave', handleLeave)
    frame = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      document.documentElement.removeEventListener('mouseleave', handleLeave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="bubbles" ref={layerRef} aria-hidden="true">
      {BUBBLES.map(({ side, x, y, size }) => (
        <span
          key={`${side}-${y}`}
          style={{
            [side]: `calc((100% - 1100px) / 2 * ${x})`,
            top: `${y}vh`,
            width: size,
            height: size,
          }}
        />
      ))}
    </div>
  )
}

export default Bubbles
