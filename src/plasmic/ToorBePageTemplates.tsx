import React from 'react'

type PageSlots = {
  header?: React.ReactNode
  intro?: React.ReactNode
  filters?: React.ReactNode
  content?: React.ReactNode
  bottomNav?: React.ReactNode
  className?: string
}
const wrap: React.CSSProperties = { minHeight: '100vh', background: '#f4f4f1', color: '#080808', direction: 'rtl', fontFamily: 'Tajawal, Arial, sans-serif', display: 'flex', flexDirection: 'column' }
const section: React.CSSProperties = { width: '100%', maxWidth: 1440, margin: '0 auto', padding: '18px clamp(12px,3vw,32px)', boxSizing: 'border-box' }
const fallback = (value: React.ReactNode, label: string) => value ?? <div style={{ border: '1px dashed #c8ad66', borderRadius: 10, padding: 18, color: '#77736b', background: '#fff' }}>اسحب مكونات {label} إلى هذه المنطقة من لوحة Plasmic</div>

export function TBHomePageTemplate({ header, hero, categories, promotions, products, footer, className }: {
  header?: React.ReactNode; hero?: React.ReactNode; categories?: React.ReactNode; promotions?: React.ReactNode; products?: React.ReactNode; footer?: React.ReactNode; className?: string
}) {
  return <div className={className} style={wrap}><div>{fallback(header, 'رأس الصفحة')}</div><div style={section}>{fallback(hero, 'البانر الرئيسي')}</div><div style={section}>{fallback(categories, 'التصنيفات')}</div><div style={section}>{fallback(promotions, 'الإعلانات والكوبونات')}</div><div style={{ ...section, flex: 1 }}>{fallback(products, 'المنتجات')}</div><div>{fallback(footer, 'التذييل والتنقل')}</div></div>
}

export function TBListingPageTemplate({ header, intro, filters, content, bottomNav, className }: PageSlots) {
  return <div className={className} style={wrap}><div>{fallback(header, 'رأس الصفحة')}</div><div style={section}>{fallback(intro, 'عنوان الصفحة')}</div><div style={section}>{fallback(filters, 'أدوات البحث والتصفية')}</div><div style={{ ...section, flex: 1 }}>{fallback(content, 'محتوى الصفحة')}</div><div>{fallback(bottomNav, 'التنقل السفلي')}</div></div>
}

export function TBAccountPageTemplate({ header, intro, filters, content, bottomNav, className }: PageSlots) {
  return <div className={className} style={wrap}><div>{fallback(header, 'رأس الحساب')}</div><div style={section}>{fallback(intro, 'بيانات المستخدم')}</div><div style={section}>{fallback(filters, 'تبويبات الحساب')}</div><div style={{ ...section, flex: 1 }}>{fallback(content, 'إعدادات ووظائف الحساب')}</div><div>{fallback(bottomNav, 'التنقل السفلي')}</div></div>
}

export function TBCartPageTemplate({ header, intro, filters, content, bottomNav, className }: PageSlots) {
  return <div className={className} style={wrap}><div>{fallback(header, 'رأس السلة')}</div><div style={section}>{fallback(intro, 'ملخص السلة')}</div><div style={{ ...section, flex: 1, display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(260px,1fr)', gap: 16, alignItems: 'start' }}><div>{fallback(content, 'عناصر السلة')}</div><aside>{fallback(filters, 'ملخص الطلب والدفع')}</aside></div><div>{fallback(bottomNav, 'التنقل السفلي')}</div></div>
}

export function TBRoleDashboardTemplate({ header, intro, filters, content, bottomNav, role = 'admin', className }: PageSlots & { role?: 'admin' | 'merchant' | 'courier' }) {
  const roleTitle = role === 'admin' ? 'الإدارة' : role === 'merchant' ? 'التاجر' : 'مندوب التوصيل'
  return <div className={className} style={{ ...wrap, background: '#efeee9' }}><div>{fallback(header, 'رأس لوحة التحكم')}</div><div style={section}><h1 style={{ margin: '0 0 12px' }}>لوحة {roleTitle}</h1>{fallback(intro, 'المؤشرات والإحصائيات')}</div><div style={{ ...section, display: 'grid', gridTemplateColumns: 'minmax(150px, .7fr) minmax(0, 2fr)', gap: 16, flex: 1, alignItems: 'start' }}><aside>{fallback(filters, 'القائمة الجانبية')}</aside><main style={{ minHeight: 240, background: 'transparent' }}>{fallback(content, 'محتوى لوحة التحكم')}</main></div><div>{fallback(bottomNav, 'التنقل')}</div></div>
}
