import type { HTMLAttributes, ReactNode } from 'react'
import './ui.css'

type SurfaceProps = HTMLAttributes<HTMLDivElement> & {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
  children: ReactNode
}

export function Surface({
  children,
  className = '',
  padding = 'md',
  interactive = false,
  ...props
}: SurfaceProps) {
  return (
    <div
      {...props}
      className={[
        'tb-surface',
        `tb-surface--${padding}`,
        interactive ? 'tb-surface--interactive' : '',
        className,
      ].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  )
}

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: 'gold' | 'neutral' | 'success' | 'danger' | 'warning'
  children: ReactNode
}

export function Badge({ children, className = '', tone = 'gold', ...props }: BadgeProps) {
  return (
    <span {...props} className={['tb-badge', `tb-badge--${tone}`, className].filter(Boolean).join(' ')}>
      {children}
    </span>
  )
}
