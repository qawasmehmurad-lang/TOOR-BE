import type { initPlasmicLoader } from '@plasmicapp/loader-react'
import {
  TBPage, TBSection, TBHeader, TBButton, TBIconButton, TBHero, TBImage,
  TBCategoryTile, TBProductCard, TBProductGrid, TBCouponCard, TBAdBanner,
  TBStatCard, TBStatusBadge, TBOrderCard, TBDashboard, TBFormField,
  TBEmptyState, TBBottomNav, TBPanel, TBSearchBar, TBProfileCard, TBMenuItem, TBTrackingSteps, TBNoticeCard, TBDialog, TBCartSummary, TBDashboardSidebar,
} from './ToorBeDesignSystem'
import { TBHomePageTemplate, TBListingPageTemplate, TBAccountPageTemplate, TBCartPageTemplate, TBRoleDashboardTemplate } from './ToorBePageTemplates'

type Loader = ReturnType<typeof initPlasmicLoader>

const textSlot = {
  type: 'slot' as const,
  defaultValue: [{ type: 'text' as const, value: 'محتوى قابل للتحرير' }],
}

const click = {
  type: 'eventHandler' as const,
  argTypes: [],
}

export function registerToorBeComponents(loader: Loader) {
  loader.registerComponent(TBPage, {
    name: 'TOORBEPage',
    displayName: 'TOOR BE · صفحة كاملة',
    description: 'حاوية صفحة قابلة لتعديل الخلفية والمسافات والمحتوى الداخلي.',
    props: { children: textSlot, background: { type: 'color', defaultValue: '#f5f5f3' }, padding: { type: 'number', defaultValue: 24 } },
  })
  loader.registerComponent(TBSection, {
    name: 'TOORBESection',
    displayName: 'TOOR BE · قسم',
    props: { title: { type: 'string', defaultValue: 'عنوان القسم' }, subtitle: 'string', background: { type: 'color', defaultValue: 'transparent' }, gap: { type: 'number', defaultValue: 16 }, children: textSlot },
  })
  loader.registerComponent(TBHeader, {
    name: 'TOORBEHeader',
    displayName: 'TOOR BE · رأس الصفحة',
    props: { brand: { type: 'string', defaultValue: 'TOOR BE' }, background: { type: 'color', defaultValue: '#080808' }, children: textSlot },
  })
  loader.registerComponent(TBButton, {
    name: 'TOORBEButton',
    displayName: 'TOOR BE · زر',
    props: { label: { type: 'string', defaultValue: 'زر الإجراء' }, tone: { type: 'choice', options: ['gold', 'black', 'white', 'muted'], defaultValue: 'gold' }, disabled: 'boolean', onClick: click, children: textSlot },
  })
  loader.registerComponent(TBIconButton, {
    name: 'TOORBEIconButton',
    displayName: 'TOOR BE · زر أيقونة',
    props: { label: { type: 'string', defaultValue: 'إجراء' }, onClick: click, children: textSlot },
  })
  loader.registerComponent(TBHero, {
    name: 'TOORBEHeroBanner',
    displayName: 'TOOR BE · واجهة إعلانية رئيسية',
    props: { title: { type: 'string', defaultValue: 'اكتشف تجربة تسوق مختلفة' }, subtitle: { type: 'string', defaultValue: 'كل ما تحتاجه في مكان واحد' }, imageUrl: 'imageUrl', buttonLabel: { type: 'string', defaultValue: 'تسوق الآن' }, onAction: click, children: textSlot },
  })
  loader.registerComponent(TBImage, {
    name: 'TOORBEImage',
    displayName: 'TOOR BE · صورة',
    props: { imageUrl: 'imageUrl', alt: { type: 'string', defaultValue: 'صورة' }, title: 'string', subtitle: 'string' },
  })
  loader.registerComponent(TBCategoryTile, {
    name: 'TOORBECategoryTile',
    displayName: 'TOOR BE · بطاقة تصنيف',
    props: { imageUrl: 'imageUrl', title: { type: 'string', defaultValue: 'اسم التصنيف' }, subtitle: 'string', onClick: click },
  })
  loader.registerComponent(TBProductCard, {
    name: 'TOORBEProductCard',
    displayName: 'TOOR BE · بطاقة منتج',
    props: { imageUrl: 'imageUrl', title: { type: 'string', defaultValue: 'اسم المنتج' }, subtitle: 'string', price: { type: 'string', defaultValue: '0.00 د.أ' }, oldPrice: 'string', badge: 'string', buttonLabel: { type: 'string', defaultValue: 'أضف إلى السلة' }, onAction: click },
  })
  loader.registerComponent(TBProductGrid, {
    name: 'TOORBEProductGrid',
    displayName: 'TOOR BE · شبكة المنتجات',
    props: { columns: { type: 'number', defaultValue: 4 }, gap: { type: 'number', defaultValue: 14 }, children: { type: 'slot', allowedComponents: ['TOORBEProductCard'], defaultValue: [{ type: 'component', name: 'TOORBEProductCard' }] } },
  })
  loader.registerComponent(TBCouponCard, {
    name: 'TOORBECouponCard',
    displayName: 'TOOR BE · بطاقة كوبون',
    props: { title: { type: 'string', defaultValue: 'خصم خاص' }, code: { type: 'string', defaultValue: 'TOOR20' }, description: 'string', discount: { type: 'string', defaultValue: '20%' }, onAction: click },
  })
  loader.registerComponent(TBAdBanner, {
    name: 'TOORBEAdBanner',
    displayName: 'TOOR BE · إعلان',
    props: { imageUrl: 'imageUrl', title: { type: 'string', defaultValue: 'مساحة إعلانية' }, subtitle: 'string', href: { type: 'href', defaultValue: '#' } },
  })
  loader.registerComponent(TBStatCard, {
    name: 'TOORBEStatCard',
    displayName: 'TOOR BE · بطاقة إحصائية',
    props: { label: { type: 'string', defaultValue: 'المؤشر' }, value: { type: 'string', defaultValue: '0' }, detail: 'string', trend: 'string' },
  })
  loader.registerComponent(TBStatusBadge, {
    name: 'TOORBEStatusBadge',
    displayName: 'TOOR BE · حالة الطلب',
    props: { label: { type: 'string', defaultValue: 'قيد المعالجة' }, status: { type: 'choice', options: ['pending', 'success', 'danger', 'info'], defaultValue: 'pending' }, children: textSlot },
  })
  loader.registerComponent(TBOrderCard, {
    name: 'TOORBEOrderCard',
    displayName: 'TOOR BE · بطاقة طلب',
    props: { title: { type: 'string', defaultValue: 'طلب جديد' }, subtitle: 'string', price: 'string', status: 'string', buttonLabel: 'string', onAction: click },
  })
  loader.registerComponent(TBDashboard, {
    name: 'TOORBEDashboard',
    displayName: 'TOOR BE · لوحة تحكم',
    props: { title: { type: 'string', defaultValue: 'لوحة التحكم' }, subtitle: 'string', children: textSlot },
  })
  loader.registerComponent(TBFormField, {
    name: 'TOORBEFormField',
    displayName: 'TOOR BE · حقل نموذج',
    props: { label: { type: 'string', defaultValue: 'اسم الحقل' }, placeholder: 'string', type: { type: 'choice', options: ['text', 'email', 'number', 'tel', 'password'], defaultValue: 'text' }, required: 'boolean' },
  })
  loader.registerComponent(TBEmptyState, {
    name: 'TOORBEEmptyState',
    displayName: 'TOOR BE · حالة فارغة',
    props: { title: { type: 'string', defaultValue: 'لا توجد بيانات بعد' }, subtitle: 'string', children: textSlot },
  })
  loader.registerComponent(TBBottomNav, {
    name: 'TOORBEBottomNavigation',
    displayName: 'TOOR BE · شريط التنقل السفلي',
    props: { children: textSlot },
  })
  loader.registerComponent(TBPanel, {
    name: 'TOORBEPanel',
    displayName: 'TOOR BE · لوحة محتوى',
    props: { title: { type: 'string', defaultValue: 'عنوان اللوحة' }, background: { type: 'color', defaultValue: '#ffffff' }, children: textSlot },
  })

  const pageSlot = { type: 'slot' as const }
  loader.registerComponent(TBHomePageTemplate, {
    name: 'TOORBEHomePageTemplate',
    props: {
      header: pageSlot, hero: pageSlot, categories: pageSlot, promotions: pageSlot, products: pageSlot, footer: pageSlot,
    },
  })
  loader.registerComponent(TBListingPageTemplate, {
    name: 'TOORBEListingPageTemplate',
    props: { header: pageSlot, intro: pageSlot, filters: pageSlot, content: pageSlot, bottomNav: pageSlot },
  })
  loader.registerComponent(TBAccountPageTemplate, {
    name: 'TOORBEAccountPageTemplate',
    props: { header: pageSlot, intro: pageSlot, filters: pageSlot, content: pageSlot, bottomNav: pageSlot },
  })
  loader.registerComponent(TBCartPageTemplate, {
    name: 'TOORBECartPageTemplate',
    props: { header: pageSlot, intro: pageSlot, filters: pageSlot, content: pageSlot, bottomNav: pageSlot },
  })
  loader.registerComponent(TBRoleDashboardTemplate, {
    name: 'TOORBERoleDashboardTemplate',
    props: { header: pageSlot, intro: pageSlot, filters: pageSlot, content: pageSlot, bottomNav: pageSlot, role: { type: 'choice', options: ['admin', 'merchant', 'courier'], defaultValue: 'admin' } },
  })


  loader.registerComponent(TBSearchBar, {
    name: 'TOORBESearchBar',
    props: { placeholder: { type: 'string', defaultValue: 'ابحث عن منتج أو متجر' }, buttonLabel: { type: 'string', defaultValue: 'بحث' }, onSearch: { type: 'eventHandler', argTypes: [{ name: 'value', type: 'string' }] } },
  })
  loader.registerComponent(TBProfileCard, {
    name: 'TOORBEProfileCard',
    props: { imageUrl: 'imageUrl', title: { type: 'string', defaultValue: 'اسم المستخدم' }, subtitle: 'string', detail: 'string', actionLabel: 'string', onAction: click },
  })
  loader.registerComponent(TBMenuItem, {
    name: 'TOORBEMenuItem',
    props: { title: { type: 'string', defaultValue: 'عنصر القائمة' }, subtitle: 'string', badge: 'string', onClick: click },
  })
  loader.registerComponent(TBTrackingSteps, {
    name: 'TOORBETrackingSteps',
    props: { steps: { type: 'array', defaultValue: ['تم استلام الطلب', 'قيد التجهيز', 'خرج للتوصيل', 'تم التسليم'] }, activeStep: { type: 'number', defaultValue: 1 } },
  })
  loader.registerComponent(TBNoticeCard, {
    name: 'TOORBENoticeCard',
    props: { title: { type: 'string', defaultValue: 'تنبيه' }, message: 'string', tone: { type: 'choice', options: ['info', 'success', 'warning', 'danger'], defaultValue: 'info' } },
  })
  loader.registerComponent(TBDialog, {
    name: 'TOORBEDialog',
    props: { title: { type: 'string', defaultValue: 'عنوان النافذة' }, description: 'string', actionLabel: 'string', onAction: click, children: textSlot },
  })
  loader.registerComponent(TBCartSummary, {
    name: 'TOORBECartSummary',
    props: { subtotal: 'string', delivery: 'string', total: 'string', buttonLabel: 'string', onCheckout: click },
  })
  loader.registerComponent(TBDashboardSidebar, {
    name: 'TOORBEDashboardSidebar',
    props: { items: { type: 'array', defaultValue: ['الرئيسية', 'الطلبات', 'المنتجات', 'التقارير', 'الإعدادات'] } },
  })

}
