import React from 'react'

type SlotProps = { children?: React.ReactNode; className?: string }
type ActionProps = SlotProps & { label?: string; onClick?: () => void; disabled?: boolean }
type ImageProps = SlotProps & { imageUrl?: string; alt?: string; title?: string; subtitle?: string; href?: string }
type ProductProps = ImageProps & { price?: string; oldPrice?: string; badge?: string; buttonLabel?: string; onAction?: () => void }
type StatProps = SlotProps & { label?: string; value?: string; detail?: string; trend?: string }
type Tone = 'gold' | 'black' | 'white' | 'muted'

const gold = '#D4AF37'
const ink = '#080808'
const muted = '#77736B'
const card: React.CSSProperties = { background: '#fff', border: '1px solid #e9e5da', borderRadius: 12, padding: 16, color: ink, boxSizing: 'border-box' }
const buttonBase: React.CSSProperties = { border: 0, borderRadius: 8, padding: '12px 18px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }
const slotFallback = (children?: React.ReactNode) => children ?? <span>أضف المحتوى من لوحة الطبقات</span>

export function TBPage({ children, className, background = '#f5f5f3', padding = 24 }: SlotProps & { background?: string; padding?: number }) {
  return <main className={className} style={{ minHeight: 240, background, padding, color: ink, direction: 'rtl', fontFamily: 'Tajawal, Arial, sans-serif', boxSizing: 'border-box' }}>{slotFallback(children)}</main>
}

export function TBSection({ children, className, title = 'عنوان القسم', subtitle = '', background = 'transparent', gap = 16 }: SlotProps & { title?: string; subtitle?: string; background?: string; gap?: number }) {
  return <section className={className} style={{ ...card, background, display: 'flex', flexDirection: 'column', gap }}><header><h2 style={{ margin: 0, fontSize: 22 }}>{title}</h2>{subtitle && <p style={{ margin: '6px 0 0', color: muted }}>{subtitle}</p>}</header>{slotFallback(children)}</section>
}

export function TBHeader({ children, className, brand = 'TOOR BE', background = ink }: SlotProps & { brand?: string; background?: string }) {
  return <header className={className} style={{ background, color: '#fff', padding: '16px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderBottom: `2px solid ${gold}` }}><strong style={{ fontSize: 22, letterSpacing: 1 }}>{brand}</strong><nav style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>{slotFallback(children)}</nav></header>
}

export function TBButton({ children, className, label = 'زر الإجراء', tone = 'gold', onClick, disabled = false }: ActionProps & { tone?: Tone }) {
  const style = tone === 'black' ? { background: ink, color: '#fff' } : tone === 'white' ? { background: '#fff', color: ink, border: '1px solid #ddd' } : tone === 'muted' ? { background: '#eee', color: ink } : { background: `linear-gradient(110deg,#a98224,${gold},#f5df91)`, color: ink }
  return <button className={className} type="button" disabled={disabled} onClick={onClick} style={{ ...buttonBase, ...style, opacity: disabled ? .55 : 1 }}>{slotFallback(children ?? label)}</button>
}

export function TBIconButton({ children, className, label = 'إجراء', onClick }: ActionProps) {
  return <button className={className} type="button" aria-label={label} title={label} onClick={onClick} style={{ ...buttonBase, width: 42, height: 42, padding: 8, borderRadius: 50, background: ink, color: gold, display: 'inline-grid', placeItems: 'center' }}>{slotFallback(children ?? '＋')}</button>
}

export function TBHero({ children, className, title = 'اكتشف تجربة تسوق مختلفة', subtitle = 'كل ما تحتاجه في مكان واحد', imageUrl = '', buttonLabel = 'تسوق الآن', onAction }: SlotProps & { title?: string; subtitle?: string; imageUrl?: string; buttonLabel?: string; onAction?: () => void }) {
  return <section className={className} style={{ minHeight: 280, padding: 28, borderRadius: 14, color: '#fff', background: imageUrl ? `linear-gradient(90deg,#080808cc,#08080855),url(${imageUrl}) center/cover` : 'linear-gradient(115deg,#080808,#393020)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 12 }}><h1 style={{ margin: 0, fontSize: 'clamp(28px,5vw,52px)' }}>{title}</h1><p style={{ margin: 0, color: '#eee' }}>{subtitle}</p>{slotFallback(children)}<TBButton label={buttonLabel} onClick={onAction}/></section>
}

export function TBImage({ className, imageUrl = '', alt = 'صورة', title, subtitle }: ImageProps) {
  return <figure className={className} style={{ margin: 0, overflow: 'hidden', borderRadius: 10, background: '#f1f1f1' }}>{imageUrl ? <img src={imageUrl} alt={alt} style={{ display: 'block', width: '100%', height: '100%', minHeight: 100, objectFit: 'cover' }}/> : <div style={{ minHeight: 140, display: 'grid', placeItems: 'center', color: muted }}>اختر صورة من مكتبة Plasmic</div>}{(title || subtitle) && <figcaption style={{ padding: 10 }}>{title && <strong>{title}</strong>}{subtitle && <p style={{ margin: '4px 0 0', color: muted }}>{subtitle}</p>}</figcaption>}</figure>
}

export function TBCategoryTile({ className, imageUrl = '', title = 'اسم التصنيف', subtitle = '', onClick }: ImageProps & { onClick?: () => void }) {
  return <button className={className} type="button" onClick={onClick} style={{ border: '1px solid #eee', borderRadius: 12, overflow: 'hidden', padding: 0, background: '#fff', color: ink, textAlign: 'right', cursor: 'pointer', minWidth: 120 }}><TBImage imageUrl={imageUrl} alt={title}/><span style={{ display: 'block', padding: 10, fontWeight: 800 }}>{title}</span>{subtitle && <small style={{ display: 'block', padding: '0 10px 10px', color: muted }}>{subtitle}</small>}</button>
}

export function TBProductCard({ className, imageUrl = '', title = 'اسم المنتج', subtitle = 'وصف مختصر للمنتج', price = '0.00 د.أ', oldPrice = '', badge = '', buttonLabel = 'أضف إلى السلة', onAction }: ProductProps) {
  return <article className={className} style={{ ...card, padding: 0, overflow: 'hidden', position: 'relative', minWidth: 0 }}><div style={{ position: 'relative' }}><TBImage imageUrl={imageUrl} alt={title}/>{badge && <span style={{ position: 'absolute', top: 10, right: 10, background: gold, color: ink, borderRadius: 5, padding: '5px 8px', fontSize: 12, fontWeight: 800 }}>{badge}</span>}</div><div style={{ padding: 12 }}><strong>{title}</strong><p style={{ color: muted, margin: '6px 0', fontSize: 13 }}>{subtitle}</p><div style={{ display: 'flex', gap: 8, alignItems: 'center', margin: '10px 0' }}><b>{price}</b>{oldPrice && <del style={{ color: muted }}>{oldPrice}</del>}</div><TBButton label={buttonLabel} onClick={onAction}/></div></article>
}

export function TBProductGrid({ children, className, columns = 4, gap = 14 }: SlotProps & { columns?: number; gap?: number }) {
  return <div className={className} style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.max(1, Math.min(6, columns))},minmax(0,1fr))`, gap }}>{slotFallback(children)}</div>
}

export function TBCouponCard({ className, title = 'خصم خاص', code = 'TOOR20', description = 'استخدم الرمز عند إتمام الطلب', discount = '20%', onAction }: SlotProps & { title?: string; code?: string; description?: string; discount?: string; onAction?: () => void }) {
  return <article className={className} style={{ border: `1px solid ${gold}`, borderRadius: 14, padding: 18, background: 'linear-gradient(120deg,#fff,#fff9e8)', color: ink, boxShadow: 'inset 0 0 18px #d4af371c' }}><small>{title}</small><div style={{ fontSize: 34, fontWeight: 900, color: '#9b741c' }}>{discount}</div><p style={{ margin: '4px 0 12px' }}>{description}</p><div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}><code style={{ fontSize: 18, fontWeight: 900 }}>{code}</code><TBButton label="استخدام" onClick={onAction}/></div></article>
}

export function TBAdBanner({ className, imageUrl = '', title = 'مساحة إعلانية', href = '#', subtitle = 'أضف صورة الإعلان ورابط الوجهة' }: ImageProps) {
  return <a className={className} href={href} style={{ display: 'block', minHeight: 120, borderRadius: 12, overflow: 'hidden', textDecoration: 'none', color: '#fff', background: imageUrl ? `linear-gradient(90deg,#0008,#0001),url(${imageUrl}) center/cover` : 'linear-gradient(110deg,#111,#51401b)', padding: 22 }}><strong style={{ fontSize: 22 }}>{title}</strong><p style={{ margin: '8px 0 0' }}>{subtitle}</p></a>
}

export function TBStatCard({ className, label = 'المؤشر', value = '0', detail = '', trend = '' }: StatProps) {
  return <article className={className} style={card}><small style={{ color: muted }}>{label}</small><div style={{ fontSize: 30, fontWeight: 900, margin: '8px 0' }}>{value}</div><div style={{ display: 'flex', justifyContent: 'space-between', color: muted, fontSize: 12 }}><span>{detail}</span><b style={{ color: '#8c6b20' }}>{trend}</b></div></article>
}

export function TBStatusBadge({ className, children, label = 'قيد المعالجة', status = 'pending' }: SlotProps & { label?: string; status?: 'pending' | 'success' | 'danger' | 'info' }) {
  const colors = { pending: '#f4e7bd', success: '#d9f1df', danger: '#f7dada', info: '#dce9f7' }
  return <span className={className} style={{ display: 'inline-flex', padding: '6px 10px', borderRadius: 30, background: colors[status], color: ink, fontSize: 12, fontWeight: 800 }}>{slotFallback(children ?? label)}</span>
}

export function TBOrderCard({ className, title = 'طلب جديد', subtitle = 'رقم الطلب: 00001', price = '0.00 د.أ', status = 'قيد التجهيز', onAction, buttonLabel = 'عرض الطلب' }: SlotProps & { title?: string; subtitle?: string; price?: string; status?: string; buttonLabel?: string; onAction?: () => void }) {
  return <article className={className} style={{ ...card, display: 'grid', gap: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><strong>{title}</strong><TBStatusBadge label={status}/></div><span style={{ color: muted }}>{subtitle}</span><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b>{price}</b><TBButton label={buttonLabel} onClick={onAction}/></div></article>
}

export function TBDashboard({ children, className, title = 'لوحة التحكم', subtitle = 'نظرة عامة على أداء المنصة' }: SlotProps & { title?: string; subtitle?: string }) {
  return <div className={className} style={{ background: '#f4f3ef', padding: 20, borderRadius: 14, direction: 'rtl', color: ink }}><header style={{ marginBottom: 18 }}><h2 style={{ margin: 0 }}>{title}</h2><p style={{ margin: '5px 0 0', color: muted }}>{subtitle}</p></header>{slotFallback(children)}</div>
}

export function TBFormField({ className, label = 'اسم الحقل', placeholder = 'اكتب هنا', type = 'text', required = false }: SlotProps & { label?: string; placeholder?: string; type?: 'text' | 'email' | 'number' | 'tel' | 'password'; required?: boolean }) {
  return <label className={className} style={{ display: 'grid', gap: 7, color: ink, fontWeight: 700 }}>{label}<input type={type} placeholder={placeholder} required={required} style={{ width: '100%', border: '1px solid #ddd8ca', borderRadius: 8, padding: 12, background: '#fff', boxSizing: 'border-box' }}/></label>
}

export function TBEmptyState({ className, title = 'لا توجد بيانات بعد', subtitle = 'ستظهر المعلومات هنا عند توفرها', children }: SlotProps & { title?: string; subtitle?: string }) {
  return <div className={className} style={{ ...card, textAlign: 'center', padding: 32, color: muted }}><div style={{ fontSize: 36, color: gold }}>◇</div><h3 style={{ color: ink, margin: '8px 0' }}>{title}</h3><p>{subtitle}</p>{children}</div>
}

export function TBBottomNav({ className, children }: SlotProps) {
  return <nav className={className} style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', gap: 8, background: ink, color: '#fff', padding: 12, borderTop: `2px solid ${gold}`, borderRadius: '12px 12px 0 0' }}>{slotFallback(children)}</nav>
}

export function TBPanel({ children, className, title = 'عنوان اللوحة', background = '#fff' }: SlotProps & { title?: string; background?: string }) {
  return <section className={className} style={{ ...card, background }}><h3 style={{ margin: '0 0 14px' }}>{title}</h3>{slotFallback(children)}</section>
}
