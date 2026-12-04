import React from 'react'

export type PlushFlowerVariant =
  | 'mocha-cream'
  | 'gingham-mocha'
  | 'cream-gingham'
  | 'beige-gingham'

interface PlushFlowerProps {
  variant?: PlushFlowerVariant
  size?: 'sm' | 'md' | 'lg'
  className?: string
  rotate?: number
}

const SIZE_MAP = {
  sm: { container: 64, petal: 24, orbit: 17, center: 24 },
  md: { container: 92, petal: 34, orbit: 24, center: 34 },
  lg: { container: 124, petal: 46, orbit: 33, center: 44 },
} as const

const PETAL_CLASS: Record<PlushFlowerVariant, string> = {
  'mocha-cream': 'fur-mocha',
  'gingham-mocha': 'gingham-cocoa',
  'cream-gingham': 'fur-cream',
  'beige-gingham': 'gingham-beige',
}

const CENTER_CLASS: Record<PlushFlowerVariant, string> = {
  'mocha-cream': 'fur-cream',
  'gingham-mocha': 'fur-mocha',
  'cream-gingham': 'gingham-cocoa',
  'beige-gingham': 'fur-mocha',
}

const PETAL_ANGLES = [0, 60, 120, 180, 240, 300]

export function PlushFlower({
  variant = 'gingham-mocha',
  size = 'md',
  className = '',
  rotate = 0,
}: PlushFlowerProps) {
  const dims = SIZE_MAP[size]
  const petalClass = PETAL_CLASS[variant]
  const centerClass = CENTER_CLASS[variant]

  return (
    <div
      aria-hidden="true"
      className={`relative select-none pointer-events-none shrink-0 ${className}`}
      style={{
        width: dims.container,
        height: dims.container,
        transform: `rotate(${rotate}deg)`,
      }}
    >
      {PETAL_ANGLES.map((angle) => {
        const rad = (angle * Math.PI) / 180
        const x = Math.cos(rad) * dims.orbit
        const y = Math.sin(rad) * dims.orbit

        return (
          <div
            key={angle}
            className={`absolute rounded-full ${petalClass}`}
            style={{
              width: dims.petal,
              height: dims.petal,
              left: '50%',
              top: '50%',
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              boxShadow:
                '0 5px 10px rgba(68, 42, 28, 0.24), inset 0 2px 5px rgba(255, 250, 244, 0.32), inset 0 -4px 7px rgba(56, 33, 21, 0.25)',
            }}
          />
        )
      })}

      {/* Central puffy pom-pom / woven button */}
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${centerClass}`}
        style={{
          width: dims.center,
          height: dims.center,
          boxShadow:
            '0 5px 12px rgba(58, 35, 22, 0.34), inset 0 2px 5px rgba(255, 250, 244, 0.38), inset 0 -4px 8px rgba(48, 28, 18, 0.32)',
        }}
      />
    </div>
  )
}

export function PearlBead({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const px = size === 'sm' ? 12 : size === 'lg' ? 20 : 15
  return (
    <span
      aria-hidden="true"
      className={`inline-block pearl-bead pointer-events-none shrink-0 ${className}`}
      style={{ width: px, height: px }}
    />
  )
}
