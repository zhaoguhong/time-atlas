import type { ComponentPropsWithoutRef, CSSProperties } from 'react'

type RangeProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'min' | 'max' | 'value'> & {
  min?: number
  max: number
  value: number
}

export function StoryRange({ min = 0, max, value, style, ...props }: RangeProps) {
  const progress = max > min ? ((value - min) / (max - min)) * 100 : 0
  return (
    <input
      {...props}
      type="range"
      min={min}
      max={max}
      value={value}
      style={{ ...style, '--range-progress': progress + '%' } as CSSProperties}
    />
  )
}
