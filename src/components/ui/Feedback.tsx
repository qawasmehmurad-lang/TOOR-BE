import type { HTMLAttributes, ReactNode } from 'react'
import './ui.css'

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  width?: string | number
  height?: string | number
  radius?: 'sm' | 'md' | 'pill'
}

export function Skeleton({ width = '100%', height = 16, radius = 'md', className = '', style, ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      aria-hidden="true"
      className={['tb-skeleton', `tb-skeleton--${radius}`, className].filter(Boolean).join(' ')}
      style={{ width, height, ...style }}
    />
  )
}

type ToastProps = HTMLAttributes<HTMLDivElement> & {
  tone?: 'success' | 'error' | 'info'
  title?: string
  children: ReactNode
}

export function Toast({ tone = 'info', title, children, className = '', ...props }: ToastProps) {
  return (
    <div
      {...props}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={['tb-toast', `tb-toast--${tone}`, className].filter(Boolean).join(' ')}
    >
      <span className="tb-toast__mark" aria-hidden="true" />
      <span className="tb-toast__content">
        {title && <strong>{title}</strong>}
        <span>{children}</span>
      </span>
    </div>
  )
}
