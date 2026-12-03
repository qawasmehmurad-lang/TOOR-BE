import React from 'react'
import {ArrowLeft,Heart,Search,SlidersHorizontal,Star,Plus,ShoppingBag,Sparkles,ChevronLeft} from 'lucide-react'
import ProductImageFrame from './components/ProductImageFrame'

type ProductCardData = {
  id:number; name:string; category:string; price:number; old?:number; rating:number; reviews:number;
  badge?:string; image:string; images?:string[]; description?:string; stock?:number
}
type AdBanner = {id:string;image_url:string;title?:string;link_url?:string}
type Props = {
  page:string
  products:ProductCardData[]
  categories:string[]
  selectedCategory:string
  onCategory:(value:string)=>void
  favorites:number[]
  onOpenProduct:(product:ProductCardData)=>void
  onToggleFavorite:(product:ProductCardData)=>void
  onSearch:()=>void
  adBanners:AdBanner[]
  activeAdIndex:number
  onAdIndex:(index:number)=>void
  getPrice?:(product:ProductCardData)=>number
  onMerchantJoin:()=>void
}
const money=(n:number)=>n.toFixed(2)+' د.أ'

export default function ModernRoyalExperience(props:Props){
  const {page,products,categories,selectedCategory,onCategory,favorites,onOpenProduct,onToggleFavorite,onSearch,adBanners,activeAdIndex,onAdIndex,getPrice,onMerchantJoin}=props
  if(!['home','categories','trends','favorites'].includes(page)) return null
  const title=page==='categories'?'تسوّق حسب الفئة':page==='trends'?'الأكثر رواجاً':page==='favorites'?'قائمة المفضلة':'اكتشف أسلوبك'
  return <div className={'modern-experience modern-experience-'+page} dir="rtl">
    {page==='home'&&<section className="mr-hero">
      {adBanners.length>0?<><div className="mr-hero-track" style={{transform:'translateX(-'+(activeAdIndex*100)+'%)'}}>{adBanners.map(ad=><a className="mr-hero-slide" key={ad.id} href={ad.link_url||'#mr-products'}><img src={ad.image_url} alt={ad.title||'عرض TOOR BE'}/></a>)}</div><div className="mr-hero-shade"/><div className="mr-hero-copy"><span className="mr-eyebrow">TOOR BE · اختيارات استثنائية</span><h1>اكتشف <em>الفخامة</em><br/>بطريقتك</h1><p>منتجات مختارة من متاجر الأردن، وتجربة تسوق أقرب إليك</p><a href="#mr-products" className="mr-primary-link">ابدأ التسوق <ArrowLeft size={17}/></a></div><div className="mr-hero-dots">{adBanners.map((ad,i)=><button key={ad.id} aria-label={'الإعلان '+(i+1)} className={activeAdIndex===i?'active':''} onClick={()=>onAdIndex(i)}/>)}</div></>:<div className="mr-hero-fallback"><div className="mr-hero-orbit"/><span className="mr-eyebrow">THE NEW WAY TO SHOP</span><h1>اكتشف <em>الفخامة</em><br/>بطريقتك</h1><p>منتجات مختارة من متاجر الأردن، وتجربة تسوق أقرب إليك</p><a href="#mr-products" className="mr-primary-link">اكتشف المنتجات <ArrowLeft size={17}/></a><span className="mr-hero-watermark">TOOR BE</span></div>}
    </section>}
    <section className="mr-categories">
      <div className="mr-section-heading"><div><span className="mr-eyebrow">تصفّح مجموعاتنا</span><h2>تسوّق <em>حسب الفئة</em></h2></div><span className="mr-section-note">اختيارات تناسب كل يوم</span></div>
      <div className="mr-category-rail">
        {categories.map((category,index)=><button key={category} className={selectedCategory===category?'active':''} onClick={()=>{onCategory(category)}}><span className="mr-category-symbol">{['✦','◈','◇','⌁','◉','▱','✧','◎','✺','▦','⌂'][index%11]}</span><b>{category}</b></button>)}
      </div>
    </section>
    <section className="mr-products" id="mr-products">
      <div className="mr-section-heading mr-products-heading"><div><span className="mr-eyebrow">{page==='favorites'?'YOUR SAVED EDIT':'TOOR BE SELECTION'}</span><h2>{title}</h2><p>{page==='favorites'?'كل المنتجات التي احتفظت بها في مكان واحد':'اكتشف قطعاً ومنتجات مختارة بعناية من متاجرنا'}</p></div><button className="mr-filter-button" onClick={onSearch}><SlidersHorizontal size={17}/> بحث وتصفية</button></div>
      <div className="mr-product-grid">{products.map(product=><article className="mr-product-card" key={product.id}>
        <button className={'mr-product-image '+(favorites.includes(product.id)?'is-favorite':'')} onClick={()=>onOpenProduct(product)}><ProductImageFrame src={product.image} alt={product.name}/>{product.badge&&<span className="mr-product-badge">{product.badge}</span>}<span className="mr-view-product">عرض المنتج <ChevronLeft size={14}/></span></button>
        <button className={'mr-favorite '+(favorites.includes(product.id)?'active':'')} aria-label="إضافة للمفضلة" onClick={()=>onToggleFavorite(product)}><Heart size={17} fill={favorites.includes(product.id)?'currentColor':'none'}/></button>
        <div className="mr-product-info"><span>{product.category}</span><h3 onClick={()=>onOpenProduct(product)}>{product.name}</h3><div className="mr-product-meta"><strong>{money(getPrice?getPrice(product):product.price)}</strong><small><Star size={13} fill="currentColor"/> {product.reviews?product.rating.toFixed(1):'جديد'}{product.reviews?' · '+product.reviews+' تقييم':''}</small></div><button className="mr-add-button" onClick={()=>onOpenProduct(product)}><Plus size={16}/> التفاصيل والخيارات</button></div>
      </article>)}</div>
      {!products.length&&<div className="mr-empty"><ShoppingBag size={28}/><b>{page==='favorites'?'لم تضف منتجات للمفضلة بعد':'لا توجد منتجات متاحة في هذا القسم حالياً'}</b><span>ستظهر هنا المنتجات المنشورة في متاجر TOOR BE</span></div>}
    </section>
    {page==='home'&&<section className="mr-merchant-callout"><Sparkles size={22}/><div><span className="mr-eyebrow">لأصحاب المتاجر</span><h2>حوّل منتجاتك إلى فرص أكبر</h2><p>انضم إلى شبكة المتاجر الأردنية وابدأ عرض منتجاتك على TOOR BE</p></div><button type="button" className="mr-join-merchant" onClick={onMerchantJoin}>انضم كتاجر <ArrowLeft size={16}/></button><span className="mr-callout-mark">TOOR <b>BE</b></span></section>}
  </div>
}
