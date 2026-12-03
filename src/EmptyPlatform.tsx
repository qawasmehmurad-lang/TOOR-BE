import { useCallback, useEffect, useRef, useState } from 'react'
import { Bell, Heart, Home, Search, ShoppingBag, Store, UserRound, Video, Megaphone, Flame, LoaderCircle, X } from 'lucide-react'
import { supabase } from './lib/supabase'
import './home-rebuild.css'

type Product = { id:string; name:string; price_jod:number; compare_at_price_jod:number|null; description:string|null; stock_quantity:number; store_id:string; image_url?:string|null; product_images?:Array<{image_url:string;sort_order:number}> }
type Banner = { id:string; image_url:string; title:string; subtitle:string; link_url:string; display_seconds:number }
type TextAd = { title:string; body:string; color?:string; kind?:string }

export default function EmptyPlatform() {
  const [banners,setBanners]=useState<Banner[]>([])
  const [videoUrl,setVideoUrl]=useState('')
  const [textAds,setTextAds]=useState<TextAd[]>([])
  const [products,setProducts]=useState<Product[]>([])
  const [page,setPage]=useState(0)
  const [hasMore,setHasMore]=useState(true)
  const [loading,setLoading]=useState(false)
  const [bannerIndex,setBannerIndex]=useState(0)
  const [scrolled,setScrolled]=useState(false)
  const [search,setSearch]=useState('')
  const [searchOpen,setSearchOpen]=useState(false)
  const [demoProductOpen,setDemoProductOpen]=useState(false)
  const [detailProduct,setDetailProduct]=useState<Product|null>(null)
  const [detailOpen,setDetailOpen]=useState(false)
  const [detailImageIndex,setDetailImageIndex]=useState(0)
  const [selectedRating,setSelectedRating]=useState(0)
  const [favoriteIds,setFavoriteIds]=useState<string[]>([])
  const [actionNotice,setActionNotice]=useState('')
  const [searchDraft,setSearchDraft]=useState('')
  const [authOpen,setAuthOpen]=useState(false)
  const [authMode,setAuthMode]=useState<'signin'|'signup'>('signin')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [fullName,setFullName]=useState('')
  const [authBusy,setAuthBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [role,setRole]=useState('buyer')
  const [adminAdsDraft,setAdminAdsDraft]=useState<Array<{body:string;color:string}>>([{body:'',color:'#e8e2d9'}])
  const [isAdmin,setIsAdmin]=useState(false)
  const sentinel=useRef<HTMLDivElement|null>(null)
  const pageSize=24

  const loadProducts=useCallback(async(reset=false)=>{
    if(!supabase||loading)return
    setLoading(true)
    const next=reset?0:page
    let query=supabase.from('products').select('id,name,price_jod,compare_at_price_jod,description,stock_quantity,store_id,product_images(image_url,sort_order)').eq('status','active').gt('stock_quantity',0).order('created_at',{ascending:false}).range(next*pageSize,(next+1)*pageSize-1)
    if(search.trim()) query=query.ilike('name',`%${search.trim()}%`)
    const {data,error}=await query
    if(!error){
      const rows=(data||[]) as unknown as Product[]
      setProducts(old=>reset?rows:[...old,...rows])
      setPage(next+1);setHasMore(rows.length===pageSize)
    }else setMessage('تعذر تحميل المنتجات حالياً.')
    setLoading(false)
  },[page,loading,search])

  useEffect(()=>{
    if(!supabase)return
    let alive=true
    void Promise.all([
      supabase.from('ad_banners').select('id,image_url,title,subtitle,link_url,display_seconds').eq('is_active',true).order('sort_order').then(({data})=>{if(alive)setBanners((data||[]) as Banner[])}),
      supabase.from('ad_video_settings').select('video_url,is_active').eq('id',true).maybeSingle().then(({data})=>{if(alive&&data?.is_active&&data.video_url)setVideoUrl(data.video_url)}),
      supabase.from('platform_settings').select('value').eq('key','home_text_ads').maybeSingle().then(({data})=>{if(alive&&Array.isArray(data?.value)){const ads=data.value as TextAd[];setTextAds(ads);setAdminAdsDraft(ads.length?ads.map(ad=>({body:ad.body,color:ad.color||'#e8e2d9'})):[{body:'',color:'#e8e2d9'}])}}),
      supabase.auth.getUser().then(async({data})=>{if(!alive||!data.user)return;const {data:profile}=await supabase!.from('profiles').select('role').eq('id',data.user.id).maybeSingle();if(alive)setIsAdmin(profile?.role==='admin')})
    ])
    return()=>{alive=false}
  },[])

  useEffect(()=>{void loadProducts(true)},[search])
  useEffect(()=>{
    const onScroll=()=>setScrolled(window.scrollY>48)
    window.addEventListener('scroll',onScroll,{passive:true})
    return()=>window.removeEventListener('scroll',onScroll)
  },[])
  useEffect(()=>{
    if(banners.length<2)return
    const seconds=Math.max(3,Math.min(12,banners[bannerIndex]?.display_seconds||4))
    const timer=window.setTimeout(()=>setBannerIndex(i=>(i+1)%banners.length),seconds*1000)
    return()=>window.clearTimeout(timer)
  },[banners,bannerIndex])
  useEffect(()=>{
    const node=sentinel.current
    if(!node||!hasMore)return
    const observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting&&!loading)void loadProducts()},{rootMargin:'500px'})
    observer.observe(node)
    return()=>observer.disconnect()
  },[hasMore,loading,loadProducts])

  const openProduct=(product:Product)=>{setDetailProduct(product);setDetailImageIndex(0);setSelectedRating(0);setDetailOpen(true)}
  const closeProduct=()=>{setDetailOpen(false);setDetailProduct(null);setDetailImageIndex(0)}
  const toggleFavorite=(id:string)=>setFavoriteIds(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])
  const addToCart=(name:string)=>{setActionNotice('تمت إضافة «'+name+'» إلى السلة');window.setTimeout(()=>setActionNotice(''),2400)}
  const detailImages=detailProduct?.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order).map(image=>image.image_url).filter(Boolean)||[]
  const detailImageList=detailImages.length?detailImages:(detailProduct?.image_url?[detailProduct.image_url]:[])
  useEffect(()=>{if(!detailOpen||detailImageList.length<2)return;const timer=window.setInterval(()=>setDetailImageIndex(index=>(index+1)%detailImageList.length),4000);return()=>window.clearInterval(timer)},[detailOpen,detailProduct?.id,detailImageList.length])

  const submitAuth=async()=>{
    if(!supabase){setMessage('إعدادات الاتصال بقاعدة البيانات غير مكتملة.');return}
    setAuthBusy(true);setMessage('')
    try{
      if(authMode==='signup'){
        const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:fullName,requested_account_type:role}}})
        if(error)throw error
        setMessage('تم إنشاء الحساب. تحقق من بريدك الإلكتروني إذا طُلب منك ذلك.')
      }else{
        const {error}=await supabase.auth.signInWithPassword({email,password})
        if(error)throw error
        setAuthOpen(false)
      }
    }catch(e){setMessage(e instanceof Error?e.message:'تعذر إكمال العملية')}
    finally{setAuthBusy(false)}
  }

  const saveTextAds=async()=>{
    if(!supabase)return
    const entries=adminAdsDraft.filter(ad=>ad.body.trim()).map(ad=>({title:'إعلان من TOOR BE',body:ad.body.trim(),color:ad.color}))
    const {error}=await supabase.from('platform_settings').upsert({key:'home_text_ads',value:entries,updated_at:new Date().toISOString()})
    if(error)setMessage('تعذر حفظ الإعلانات. تحقق من صلاحيات الإدارة وسياسات قاعدة البيانات.')
    else{setTextAds(entries);setMessage('تم تحديث الإعلانات الكتابية.')}
  }

  return <main className="tb-app" dir="rtl">
    <header className={`tb-top ${scrolled?'scrolled':''}`}>
      <div className="tb-header-actions">
        <button className="tb-icon" aria-label="الإشعارات"><Bell size={19}/></button>
        <button className="tb-icon" aria-label="المفضلة"><Heart size={19}/></button>
        <button className="tb-icon" aria-label="البحث" onClick={()=>{setSearchDraft(search);setSearchOpen(true)}}><Search size={20}/></button>
      </div>
      <strong className="tb-brand">TOOR BE</strong>
      <button className="tb-icon" aria-label="الحساب" onClick={()=>setAuthOpen(true)}><UserRound size={20}/></button>
    </header>

    <div className="tb-content">
      <section className="tb-section tb-media-section">
        <div className="tb-banner">
          {banners[bannerIndex]?.image_url&&<a href={banners[bannerIndex].link_url||'#'}><img src={banners[bannerIndex].image_url} alt={banners[bannerIndex].title||'إعلان'}/></a>}
          {!banners.length&&<div className="tb-video-empty"><Megaphone size={30}/><span>مساحة إعلانات الصور</span><small>تظهر هنا الحملات التي تضيفها الإدارة</small></div>}
          {banners.length>1&&<div className="tb-dots">{banners.map((item,i)=><button key={item.id} className={`tb-dot ${i===bannerIndex?'active':''}`} onClick={()=>setBannerIndex(i)} aria-label={`الإعلان ${i+1}`}/>)}</div>}
        </div>
      </section>

      <section className="tb-section tb-media-section">
        <div className="tb-video">
          {videoUrl?<video src={videoUrl} autoPlay muted loop playsInline preload="auto"/>:<div className="tb-video-empty"><Video size={32}/><span>مساحة الإعلان المرئي</span><small>يظهر الفيديو المنشور من لوحة الإدارة هنا</small></div>}
        </div>
      </section>
      {textAds.length>0&&<section className="tb-section tb-text-ad" aria-label="الإعلانات الكتابية">
        <div className="tb-text-ad-track">{[...textAds,...textAds].map((ad,i)=><article className="tb-text-ad-item" key={i}><strong style={{color:ad.color||'#e8e2d9'}}>{ad.title}</strong><span style={{color:ad.color||'#bdb5aa'}}>{ad.body}</span></article>)}</div>
      </section>}

      {isAdmin&&<section className="tb-admin-text"><strong>إدارة الإعلانات الكتابية</strong><p className="tb-muted">اكتب نص كل إعلان واختر لونه بشكل مستقل.</p>{adminAdsDraft.map((ad,index)=><div className="tb-admin-ad-row" key={index}><input className="tb-field" value={ad.body} onChange={e=>setAdminAdsDraft(rows=>rows.map((row,i)=>i===index?{...row,body:e.target.value}:row))} placeholder="نص الإعلان"/><label className="tb-admin-color"><span>لون النص</span><input type="color" value={ad.color} onChange={e=>setAdminAdsDraft(rows=>rows.map((row,i)=>i===index?{...row,color:e.target.value}:row))}/></label><button type="button" className="tb-admin-remove" onClick={()=>setAdminAdsDraft(rows=>rows.length>1?rows.filter((_,i)=>i!==index):[{body:'',color:'#e8e2d9'}])}>حذف</button></div>)}<div className="tb-admin-actions"><button type="button" className="tb-link" onClick={()=>setAdminAdsDraft(rows=>[...rows,{body:'',color:'#e8e2d9'}])}>إضافة إعلان</button><button className="tb-primary" onClick={()=>void saveTextAds()}>حفظ الإعلانات</button></div></section>}

      <section className="tb-section">
        <div className="tb-grid">
          <article className="tb-product tb-demo-product" role="button" tabIndex={0} onClick={()=>{setDetailProduct(null);setDemoProductOpen(true)}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setDemoProductOpen(true)}}}>
            <div className="tb-demo-product-art"><span className="tb-demo-product-mark">TOOR BE</span><span className="tb-demo-product-object">✦</span><small>معاينة منتج تجريبي</small></div>
            <div className="tb-product-info"><div className="tb-product-name">حقيبة يومية أنيقة</div><div className="tb-product-price">18.00 د.أ</div><div className="tb-muted">اضغط لعرض التفاصيل</div></div>
          </article>
          {products.map(product=>{const sale=Number(product.compare_at_price_jod)>Number(product.price_jod);const image=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';return <article className="tb-product" key={product.id} onClick={()=>openProduct(product)}><div className="tb-product-visual">{image?<img className="tb-product-image" src={image} alt={product.name} loading="lazy"/>:<div className="tb-product-no-image">TOOR BE</div>}{sale&&<span className="tb-sale-badge">خصم</span>}<div className="tb-product-card-actions"><button className={'tb-card-action tb-favorite-action '+(favoriteIds.includes(product.id)?'is-favorite':'')} aria-label="إضافة للمفضلة" onClick={e=>{e.stopPropagation();toggleFavorite(product.id)}}><Heart size={17} fill={favoriteIds.includes(product.id)?'currentColor':'none'}/></button><button className="tb-card-action tb-add-action" aria-label="إضافة للسلة" onClick={e=>{e.stopPropagation();addToCart(product.name)}}><span>+</span></button></div></div><div className="tb-product-info"><div className="tb-product-name">{product.name}</div><div className={'tb-product-price '+(sale?'tb-sale-price':'')}>{Number(product.price_jod).toFixed(2)} د.أ</div>{sale&&<div className="tb-old-price"><s>{Number(product.compare_at_price_jod).toFixed(2)} د.أ</s></div>}</div></article>})}
        </div>
        {loading&&<div className="tb-load"><LoaderCircle className="tb-spin"/> جارٍ تحميل المزيد...</div>}
        {!loading&&products.length===0&&<div className="tb-empty">لا توجد منتجات منشورة حالياً.</div>}
        {!hasMore&&products.length>0&&<div className="tb-empty">وصلت إلى نهاية المنتجات المتاحة حالياً.</div>}
        <div ref={sentinel} style={{height:2}}/>
      </section>
      {message&&!authOpen&&<p className="tb-muted">{message}</p>}
    </div>

    <nav className="tb-bottom" aria-label="التنقل الرئيسي">
      <button className="active"><Home/><span>الرئيسية</span></button>
      <button><Store/><span>المتجر</span></button>
      <button><Flame className="tb-trends-flame"/><span>TRENDS</span></button>
      <button><ShoppingBag/><span>السلة</span></button>
      <button onClick={()=>setAuthOpen(true)}><UserRound/><span>أنا</span></button>
    </nav>

    {searchOpen&&<div className="tb-search-page" dir="rtl">
      <header className="tb-search-header"><button className="tb-icon tb-search-back" onClick={()=>setSearchOpen(false)} aria-label="رجوع"><X/></button><form className="tb-search-form" onSubmit={e=>{e.preventDefault();setSearch(searchDraft.trim());setSearchOpen(false);window.scrollTo({top:0,behavior:'smooth'})}}><input autoFocus className="tb-search-input" value={searchDraft} onChange={e=>setSearchDraft(e.target.value)} placeholder="ابحث عن المنتجات..."/><button className="tb-search-submit" type="submit" aria-label="بحث"><Search size={19}/></button></form></header>
      <div className="tb-search-suggestions"><strong>اقتراحات البحث</strong>{products.filter(p=>searchDraft.trim()&&p.name.toLowerCase().includes(searchDraft.trim().toLowerCase())).slice(0,8).map(p=><button className="tb-search-suggestion" key={p.id} onClick={()=>{setSearchDraft(p.name);setSearch(p.name);setSearchOpen(false);window.scrollTo({top:0,behavior:'smooth'})}}><Search size={16}/>{p.name}</button>)}{!searchDraft.trim()&&<p className="tb-muted">ابدأ بكتابة اسم المنتج لعرض الاقتراحات.</p>}</div>
    </div>}
    
    {(detailOpen||demoProductOpen)&&<div className="tb-product-page" dir="rtl">
<header className="tb-product-page-header"><button className="tb-icon" onClick={()=>{closeProduct();setDemoProductOpen(false)}} aria-label="العودة"><X/></button><strong>تفاصيل المنتج</strong><span/></header>
<div className="tb-product-page-content"><div className="tb-detail-gallery">{detailProduct&&detailImageList.length>0?<img className="tb-detail-image" src={detailImageList[Math.min(detailImageIndex,detailImageList.length-1)]} alt={detailProduct.name}/>:<div className="tb-demo-product-art tb-demo-product-art-large"><span className="tb-demo-product-mark">TOOR BE</span><span className="tb-demo-product-object">✦</span><small>صورة المنتج التجريبي</small></div>}
{detailProduct&&detailImageList.length>1&&<><button className="tb-gallery-arrow tb-gallery-prev" onClick={()=>setDetailImageIndex(i=>(i-1+detailImageList.length)%detailImageList.length)}>‹</button><button className="tb-gallery-arrow tb-gallery-next" onClick={()=>setDetailImageIndex(i=>(i+1)%detailImageList.length)}>›</button><div className="tb-gallery-dots">{detailImageList.map((_,i)=><button key={i} className={i===detailImageIndex?'active':''} onClick={()=>setDetailImageIndex(i)}/>)}</div></>}</div>
<div className="tb-detail-heading"><div><h1>{detailProduct?.name||'حقيبة يومية أنيقة'}</h1><div className="tb-detail-rating"><span>★★★★★</span><small>تقييمات المشترين</small></div></div><div className="tb-detail-price">{detailProduct?Number(detailProduct.price_jod).toFixed(2):'18.00'} د.أ{detailProduct&&Number(detailProduct.compare_at_price_jod)>Number(detailProduct.price_jod)&&<s>{Number(detailProduct.compare_at_price_jod).toFixed(2)} د.أ</s>}</div></div>
<p className="tb-detail-description">{detailProduct?.description||'تصميم عملي وأنيق للاستخدام اليومي.'}</p><div className="tb-detail-stock"><span>التوفر</span><strong>{detailProduct?(detailProduct.stock_quantity>0?'متوفر':'غير متوفر'):'متوفر'}</strong></div>
<section className="tb-reviews-section"><div className="tb-reviews-title"><h2>تقييمات وتعليقات المستخدمين</h2><span>★★★★★</span></div><div className="tb-review-empty">لا توجد تعليقات منشورة لهذا المنتج حتى الآن.</div><div className="tb-rate-product"><strong>قيّم هذا المنتج</strong><div className="tb-rate-stars">{[1,2,3,4,5].map(n=><button key={n} className={n<=selectedRating?'selected':''} onClick={()=>setSelectedRating(n)}>★</button>)}</div><small>{selectedRating?'اخترت '+selectedRating+' من 5 نجوم':'اختر عدد النجوم لتقييم المنتج'}</small></div></section></div>
<footer className="tb-product-page-footer"><button className="tb-rate-button" onClick={()=>setActionNotice(selectedRating?'تم تسجيل اختيار التقييم لهذه الجلسة':'اختر عدد النجوم أولاً')}>تقييم</button><button className="tb-primary tb-add-cart-detail" onClick={()=>addToCart(detailProduct?.name||'حقيبة يومية أنيقة')}>أضف للسلة</button></footer>{actionNotice&&<div className="tb-action-toast">{actionNotice}</div>}</div>}
    {authOpen&&<div className="tb-modal-backdrop" onClick={()=>setAuthOpen(false)}><section className="tb-modal" onClick={e=>e.stopPropagation()}>
      <button className="tb-icon" onClick={()=>setAuthOpen(false)} aria-label="إغلاق"><X/></button>
      <h2>{authMode==='signin'?'تسجيل الدخول':'إنشاء حساب جديد'}</h2>
      {authMode==='signup'&&<><input className="tb-field" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="الاسم الكامل"/><select className="tb-field" value={role} onChange={e=>setRole(e.target.value)}><option value="buyer">مشتري</option><option value="merchant">تاجر</option><option value="courier">مندوب</option></select></>}
      <input className="tb-field" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="البريد الإلكتروني"/>
      <input className="tb-field" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="كلمة المرور"/>
      {message&&<p className="tb-muted">{message}</p>}
      <div className="tb-modal-actions"><button className="tb-primary" disabled={authBusy} onClick={()=>void submitAuth()}>{authBusy?'جارٍ التنفيذ...':authMode==='signin'?'دخول':'إنشاء الحساب'}</button><button className="tb-link" onClick={()=>{setAuthMode(authMode==='signin'?'signup':'signin');setMessage('')}}>{authMode==='signin'?'إنشاء حساب':'لديك حساب؟ دخول'}</button></div>
    </section></div>}
  </main>
}
