import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Bell, Heart, Home, Search, ShoppingBag, Store, UserRound, Megaphone, Flame, LoaderCircle, X, Gift, Eye, EyeOff, MapPin } from 'lucide-react'
import { supabase } from './lib/supabase'
import './home-rebuild.css'
const RoleDashboard = lazy(() => import('./RoleDashboard'))
const PlatformServices = lazy(() => import('./PlatformServices'))
import type { Json } from './lib/database.types'

type Product = { id:string; name:string; sku:string|null; price_jod:number; compare_at_price_jod:number|null; description:string|null; stock_quantity:number; store_id:string; category_id?:string|null; target_gender?:'male'|'female'|'unisex'; merchant_metadata?:Record<string,any>|null; image_url?:string|null; product_images?:Array<{image_url:string;sort_order:number}> }
type ProductReview = { id:string; product_id?:string; rating:number; review_text:string|null; created_at:string; profiles?:{full_name:string}|null }
type ProductVariant = {id:string;product_id:string;option_name:string;option_value:string;color:string|null;size:string|null;stock_quantity:number;image_url:string|null;color_hex?:string|null;barcode?:string|null;price_override_jod?:number|null}
type Banner = { id:string; image_url:string; title:string; subtitle:string; link_url:string; display_seconds:number }
type Coupon = { id:string; code:string; title:string; description:string|null; discount_type:string; discount_value:number; scope:string; minimum_cart_jod:number|null; max_discount_jod:number|null; expires_at:string }
type CartAddress = {id:string;label:string;recipient_name:string;phone:string;city:string;area:string;street:string;building:string|null;notes:string|null;latitude:number|null;longitude:number|null;is_default:boolean}
type CartLine = {id:string;product_id:string;quantity:number;variant_id:string|null;variant:ProductVariant|null;product:Product|null}
type OrderConfirmation = {order_number:string;delivery_otp:string;total_jod:number;delivery_fee_jod:number;otp_saved:boolean}
type AccountOrder = {id:string;order_number:string;status:string;subtotal_jod:number;delivery_fee_jod:number;discount_jod:number;total_jod:number;placed_at:string|null;created_at:string;delivery_speed:string|null;order_items?:Array<{product_name:string;product_image_url:string|null;quantity:number;unit_price_jod:number;line_total_jod:number}>}
type AccountNotification = {id:string;title:string;body:string;kind:string|null;data:Json|null;read_at:string|null;created_at:string}
type OrderEvent = {id:string;event_type:string;description:string|null;created_at:string;profiles?:{full_name:string}|null}
type OrderShipment = {id:string;status:string;courier_id:string|null;hub_received_at:string|null;picked_up_at:string|null;delivered_at:string|null;courier?:{full_name:string;phone:string|null;avatar_url?:string|null}|null}
type MerchantStoreProfile = {id:string;name:string;description:string|null;logo_url:string|null;contact_phone:string|null;alternate_phone:string|null;city:string|null;address:string|null;latitude:number|null;longitude:number|null;status:string}
type CourierApplicationProfile = {alternate_phone:string|null;vehicle_type:string;vehicle_plate:string;city:string;status:string}
type MerchantApplicationProfile = {proposed_store_name:string;contact_phone:string;alternate_phone:string|null;city:string;business_description:string|null;street_address:string|null;status:string}

const responsiveProductImage=(url:string,_width:number)=>url

function ToorGarmentMark(){
  return <svg className="tb-garment-mark" viewBox="0 0 420 300" role="img" aria-label="مجسم ثلاثي الأبعاد لعلاقة ملابس وأزياء معلقة">
    <defs>
      <linearGradient id="tb-rail" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f3e5c4"/><stop offset=".32" stopColor="#b99a55"/><stop offset=".7" stopColor="#72572d"/><stop offset="1" stopColor="#d9bd7c"/></linearGradient>
      <linearGradient id="tb-hanger" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f8e8bd"/><stop offset=".45" stopColor="#b99a55"/><stop offset="1" stopColor="#5e4728"/></linearGradient>
      <linearGradient id="tb-coat" x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#080909"/><stop offset=".22" stopColor="#333536"/><stop offset=".48" stopColor="#111314"/><stop offset=".76" stopColor="#292b2c"/><stop offset="1" stopColor="#080909"/></linearGradient>
      <linearGradient id="tb-shirt" x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#eee9df"/><stop offset=".28" stopColor="#c9c2b5"/><stop offset=".52" stopColor="#f8f4eb"/><stop offset=".8" stopColor="#b5ad9e"/><stop offset="1" stopColor="#777064"/></linearGradient>
      <linearGradient id="tb-dress" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#30291f"/><stop offset=".22" stopColor="#776448"/><stop offset=".5" stopColor="#b59a6a"/><stop offset=".78" stopColor="#6c5739"/><stop offset="1" stopColor="#211b14"/></linearGradient>
      <linearGradient id="tb-fold" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff" stopOpacity=".02"/><stop offset=".48" stopColor="#fff" stopOpacity=".24"/><stop offset="1" stopColor="#000" stopOpacity=".24"/></linearGradient>
      <filter id="tb-shadow" x="-40%" y="-30%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="210" cy="272" rx="145" ry="11" fill="#000" opacity=".62" filter="url(#tb-shadow)"/>
    <path d="M210 15c-2-12 18-15 23-4 4 9-7 13-13 20l-8 10" fill="none" stroke="url(#tb-rail)" strokeWidth="6" strokeLinecap="round"/>
    <path d="M45 43Q210 31 375 43" fill="none" stroke="#000" strokeOpacity=".65" strokeWidth="12" strokeLinecap="round" transform="translate(0 4)"/>
    <path d="M45 40Q210 28 375 40" fill="none" stroke="url(#tb-rail)" strokeWidth="8" strokeLinecap="round"/>
    <g className="tb-garment tb-garment-back" transform="translate(68 0)">
      <path d="M42 48Q42 35 56 35Q70 35 70 48L70 53" fill="none" stroke="url(#tb-hanger)" strokeWidth="4" strokeLinecap="round"/>
      <path d="M56 51L8 78L25 91L33 84L29 235Q56 250 84 235L80 84L88 91L105 78Z" fill="none" stroke="#090909" strokeOpacity=".7" strokeWidth="8" strokeLinejoin="round"/>
      <path d="M56 51L8 78L25 91L33 84L29 235Q56 250 84 235L80 84L88 91L105 78Z" fill="url(#tb-dress)" stroke="#c0a16b" strokeOpacity=".7" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M56 58L48 91L56 235M56 58L65 91L57 235M34 88L43 113M79 88L69 113" fill="none" stroke="url(#tb-fold)" strokeWidth="5"/>
      <path d="M34 91Q56 101 79 91" fill="none" stroke="#e1c18a" strokeOpacity=".45" strokeWidth="1.5"/>
    </g>
    <g className="tb-garment tb-garment-front" transform="translate(164 0)">
      <path d="M42 48Q42 35 56 35Q70 35 70 48L70 53" fill="none" stroke="url(#tb-hanger)" strokeWidth="4" strokeLinecap="round"/>
      <path d="M56 51L10 78L24 94L33 86L30 225L82 225L79 86L88 94L102 78Z" fill="url(#tb-coat)" stroke="#050606" strokeWidth="4" strokeLinejoin="round"/>
      <path d="M56 55L43 91L56 111L69 91Z" fill="#080909" stroke="#9b8b6b" strokeOpacity=".65" strokeWidth="1.5"/>
      <path d="M43 91L56 111L49 225M69 91L56 111L63 225" fill="none" stroke="#8d7957" strokeOpacity=".72" strokeWidth="2"/>
      <path d="M20 87L34 111L31 210M91 87L78 111L81 210" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="5"/>
      <path d="M56 113L56 220" stroke="#d0b17a" strokeOpacity=".42" strokeWidth="1.4" strokeDasharray="2 9"/>
      <circle cx="60" cy="146" r="2.5" fill="#c5a66b"/><circle cx="60" cy="174" r="2.5" fill="#c5a66b"/>
      <path d="M37 177Q56 185 75 177" fill="none" stroke="#d1b37d" strokeOpacity=".42" strokeWidth="1.5"/>
    </g>
    <g className="tb-garment tb-garment-side" transform="translate(260 0)">
      <path d="M42 48Q42 35 56 35Q70 35 70 48L70 53" fill="none" stroke="url(#tb-hanger)" strokeWidth="4" strokeLinecap="round"/>
      <path d="M56 51L13 78L27 93L35 86L31 226Q56 235 81 226L77 86L85 93L99 78Z" fill="url(#tb-shirt)" stroke="#80796e" strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M56 55L44 89L56 106L68 89Z" fill="#a39b8e" stroke="#6e675c" strokeWidth="1.2"/>
      <path d="M44 89L56 106L51 226M68 89L56 106L61 226" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3"/>
      <path d="M35 92L42 124M77 92L70 124" fill="none" stroke="#777064" strokeOpacity=".55" strokeWidth="2"/>
      <path d="M36 190Q56 198 76 190" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2"/>
    </g>
    <path d="M47 257Q210 267 373 257" fill="none" stroke="#b99a55" strokeOpacity=".35" strokeWidth="1"/>
  </svg>
}

export default function EmptyPlatform() {
  const [banners,setBanners]=useState<Banner[]>([])
  const [saleFirst,setSaleFirst]=useState(false)
  const [products,setProducts]=useState<Product[]>([])
  const [trendGroups,setTrendGroups]=useState<Array<{id:string;name:string;products:Array<Product & {sales:number;reviewCount:number;ratingPercent:number;comments:ProductReview[]}>}>>([])
  const [trendsLoading,setTrendsLoading]=useState(false)
  const [storeCategories,setStoreCategories]=useState<Array<{id:string;parent_id:string|null;name_ar:string;name_en:string|null;image_url:string|null;sort_order:number}>>([])
  const [selectedStoreRoot,setSelectedStoreRoot]=useState<string|null>('all')
  const [selectedStoreSubcategory,setSelectedStoreSubcategory]=useState<string|null>(null)
  const [storeCategoriesLoading,setStoreCategoriesLoading]=useState(false)
  const [categoryRanking,setCategoryRanking]=useState<Record<string,number>>({})
  const [page,setPage]=useState(0)
  const [hasMore,setHasMore]=useState(true)
  const [loading,setLoading]=useState(false)
  const loadingRef=useRef(false)
  const pageRef=useRef(page)
  useEffect(()=>{pageRef.current=page},[page])
  const [bannerIndex,setBannerIndex]=useState(0)
  const [scrolled,setScrolled]=useState(false)
  const [headerHidden,setHeaderHidden]=useState(false)
  const lastScrollY=useRef(0)
  const [cartFlyImage,setCartFlyImage]=useState('')
  const [search,setSearch]=useState('')
  const [searchOpen,setSearchOpen]=useState(false)
  const [filterMinPrice]=useState('')
  const [filterMaxPrice]=useState('')
  const [filterColor]=useState('')
  const [filterSize]=useState('')
  const [compareIds,setCompareIds]=useState<string[]>([])
  const [compareSnapshots,setCompareSnapshots]=useState<Product[]>([])
  const [compareOpen,setCompareOpen]=useState(false)
  const [compareVariantDetails,setCompareVariantDetails]=useState<Record<string,string[]>>({})
  const [productAlertIds,setProductAlertIds]=useState<string[]>([])
  const [favoriteGroups,setFavoriteGroups]=useState<Array<{id:string;name:string}>>([])
  const [favoriteGroupItems,setFavoriteGroupItems]=useState<Array<{group_id:string;product_id:string}>>([])
  const [favoriteGroupName,setFavoriteGroupName]=useState('')
  const [favoriteGroupFilter,setFavoriteGroupFilter]=useState('all')
  const [detailProduct,setDetailProduct]=useState<Product|null>(null)
  const [detailOpen,setDetailOpen]=useState(false)
  const [detailImageIndex,setDetailImageIndex]=useState(0)
  const [selectedRating,setSelectedRating]=useState(0)
  const [ratingOpen,setRatingOpen]=useState(false)
  const [reviewText,setReviewText]=useState('')
  const [reviews,setReviews]=useState<ProductReview[]>([])
  const [cardReviews,setCardReviews]=useState<Record<string,ProductReview[]>>({})
  const [cardReviewCounts,setCardReviewCounts]=useState<Record<string,number>>({})
  const [cardReviewsProduct,setCardReviewsProduct]=useState<Product|null>(null)
  const [cardReviewsOpen,setCardReviewsOpen]=useState(false)
  const [currentUserId,setCurrentUserId]=useState<string|null>(null)
  const [favoriteIds,setFavoriteIds]=useState<string[]>([])
  const [productVariants,setProductVariants]=useState<ProductVariant[]>([])
  const [selectedColor,setSelectedColor]=useState('')
  const [selectedSize,setSelectedSize]=useState('')
  const [selectedOptionValue,setSelectedOptionValue]=useState('')
  const [cartCount,setCartCount]=useState(0)
  const [activeView,setActiveView]=useState<'home'|'store'|'trends'|'cart'|'account'|'account-settings'|'terms'|'orders'|'addresses'|'address-edit'|'favorites'|'notifications'|'order-detail'|'dashboard'>('home')
  const [cartLines,setCartLines]=useState<CartLine[]>([])
  const [cartLoading,setCartLoading]=useState(false)
  const [checkoutOpen,setCheckoutOpen]=useState(false)
  const [addresses,setAddresses]=useState<CartAddress[]>([])
  const [addressesLoading,setAddressesLoading]=useState(false)
  const [selectedAddressId,setSelectedAddressId]=useState('')
  const [newAddressOpen,setNewAddressOpen]=useState(false)
  const [addressDraft,setAddressDraft]=useState({label:'المنزل',recipient_name:'',phone:'',city:'',area:'',street:'',building:'',notes:'',latitude:null as number|null,longitude:null as number|null})
  const [savingAddress,setSavingAddress]=useState(false)
  const [locatingAddress,setLocatingAddress]=useState(false)
  const [deliverySpeed,setDeliverySpeed]=useState<'standard'|'express'>('standard')
  const [deliveryPricing,setDeliveryPricing]=useState({standard_fee_jod:3,express_fee_jod:6,standard_business_days:3,express_business_days:1})
  const [couponCode,setCouponCode]=useState('')
  const [couponDiscount,setCouponDiscount]=useState(0)
  const [couponMessage,setCouponMessage]=useState('')
  const [couponBusy,setCouponBusy]=useState(false)
  const [buyerNote,setBuyerNote]=useState('')
  const [placingOrder,setPlacingOrder]=useState(false)
  const [orderConfirmation,setOrderConfirmation]=useState<OrderConfirmation|null>(null)
  const [firstOrderAccount,setFirstOrderAccount]=useState(false)
  const [hasPreviousOrders,setHasPreviousOrders]=useState(false)
  const [activeCoupons,setActiveCoupons]=useState<Coupon[]>([])
  const [couponCardOpen,setCouponCardOpen]=useState(false)
  const [servicesOpen,setServicesOpen]=useState(false)
  const [appliedCoupon,setAppliedCoupon]=useState<Coupon|null>(null)
  const productsSectionRef=useRef<HTMLElement|null>(null)
  const giftLongPressTimer=useRef<number|undefined>(undefined)
  const suppressGiftClick=useRef(false)
  const [giftDismissed,setGiftDismissed]=useState(()=>{try{return window.localStorage.getItem('toorbe-gift-dismissed')==='1'}catch{return false}})
  const [giftHintVisible,setGiftHintVisible]=useState(false)
  const [actionNotice,setActionNotice]=useState('')
  const [searchDraft,setSearchDraft]=useState('')
  const [authOpen,setAuthOpen]=useState(false)
  const [welcomeVisible,setWelcomeVisible]=useState(true)
  useEffect(()=>{const timer=window.setTimeout(()=>setWelcomeVisible(false),4500);return()=>window.clearTimeout(timer)},[])
  const [authMode,setAuthMode]=useState<'signin'|'signup'>('signin')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const [showPassword,setShowPassword]=useState(false)
  const [addressStep,setAddressStep]=useState(false)
  const [fullName,setFullName]=useState('')
  const [authBusy,setAuthBusy]=useState(false)
  const [message,setMessage]=useState('')
  const [role,setRole]=useState('buyer')
  const [signupGender,setSignupGender]=useState<'male'|'female'|''>('')
  const [buyerGender,setBuyerGender]=useState<'male'|'female'|null>(null)
  const [accountLoading,setAccountLoading]=useState(false)
  const [accountProfile,setAccountProfile]=useState<{full_name:string|null;phone:string|null;role:string;avatar_url:string|null;country:string;city:string|null;gender?:'male'|'female'|null}|null>(null)
  const [accountEmail,setAccountEmail]=useState('')
  const [profileDraft,setProfileDraft]=useState({full_name:'',phone:'',country:'الأردن',city:'',avatar_url:'',email:''})
  const [avatarFile,setAvatarFile]=useState<File|null>(null)
  const [merchantLogoFile,setMerchantLogoFile]=useState<File|null>(null)
  const [authStep,setAuthStep]=useState<'choice'|'role'|'form'>('choice')
  const [accountStore,setAccountStore]=useState<MerchantStoreProfile|null>(null)
  const [courierApplication,setCourierApplication]=useState<CourierApplicationProfile|null>(null)
  const [merchantApplication,setMerchantApplication]=useState<MerchantApplicationProfile|null>(null)
  const [merchantDraft,setMerchantDraft]=useState({name:'',description:'',logo_url:'',contact_phone:'',alternate_phone:'',city:'',address:''})
  const [courierDraft,setCourierDraft]=useState({alternate_phone:'',vehicle_type:'',vehicle_plate:'',city:''})
  const [profileSaving,setProfileSaving]=useState(false)
  const [accountOrders,setAccountOrders]=useState<AccountOrder[]>([])
  const [accountFavorites,setAccountFavorites]=useState<Product[]>([])
  const [accountAddresses,setAccountAddresses]=useState<CartAddress[]>([])
  const [editingAddressId,setEditingAddressId]=useState<string|null>(null)
  const [addressDeleteId,setAddressDeleteId]=useState<string|null>(null)
  const [accountDeleteConfirm,setAccountDeleteConfirm]=useState(false)
  const [accountDeleteBusy,setAccountDeleteBusy]=useState(false)
  const [accountDeleteError,setAccountDeleteError]=useState('')
  const [accountNotifications,setAccountNotifications]=useState<AccountNotification[]>([])
  const [selectedOrder,setSelectedOrder]=useState<AccountOrder|null>(null)
  const [orderEvents,setOrderEvents]=useState<OrderEvent[]>([])
  const [orderShipment,setOrderShipment]=useState<OrderShipment|null>(null)
  const [orderCourierLocation,setOrderCourierLocation]=useState<{latitude:number;longitude:number;updated_at:string}|null>(null)
  const [orderDeliveryOtp,setOrderDeliveryOtp]=useState<string|null>(null)
  const [otpRegenerating,setOtpRegenerating]=useState(false)
  const [otpNotice,setOtpNotice]=useState('')
  const [orderDetailLoading,setOrderDetailLoading]=useState(false)
  const sentinel=useRef<HTMLDivElement|null>(null)
  const detailScrollPosition=useRef(0)
  const accountReturnView=useRef<'home'|'store'|'trends'>('home')
  const accountSubReturnView=useRef<'account'|'orders'|'addresses'|'home'|'store'|'trends'>('account')
  const pageSize=24

  const loadProducts=useCallback(async(reset=false)=>{
    if(!supabase||loadingRef.current)return
    loadingRef.current=true
    setLoading(true)
    const next=reset?0:pageRef.current
    const useStoreFilters=activeView==='store'
    const useCategoryFilters=activeView==='store'||activeView==='home'
    const categoryId=useCategoryFilters?(selectedStoreSubcategory||(selectedStoreRoot&&selectedStoreRoot!=='all'?selectedStoreRoot:null)):null
    const {data:ids,error:idError}=await supabase.rpc('get_filtered_product_ids' as any,{
      p_gender:buyerGender||'unisex',p_search:search.trim()||null,p_category_id:categoryId,
      p_min_price:useStoreFilters&&filterMinPrice.trim()?Number(filterMinPrice):null,
      p_max_price:useStoreFilters&&filterMaxPrice.trim()?Number(filterMaxPrice):null,
      p_color:useStoreFilters?filterColor||null:null,p_size:useStoreFilters?filterSize||null:null,p_offset:next*pageSize,p_limit:pageSize
    } as any)
    let rows:Product[]=[]
    if(!idError&&Array.isArray(ids)&&ids.length){
      const {data}=await supabase.from('products').select('id,name,sku,price_jod,compare_at_price_jod,description,stock_quantity,store_id,category_id,target_gender,merchant_metadata,product_images(image_url,sort_order)').in('id',ids as string[])
      const mapped=(data||[]) as unknown as Product[]
      rows=(ids as string[]).map(id=>mapped.find(product=>product.id===id)).filter((item):item is Product=>Boolean(item))
    }else if(idError){
      let query=supabase.from('products').select('id,name,sku,price_jod,compare_at_price_jod,description,stock_quantity,store_id,category_id,target_gender,merchant_metadata,product_images(image_url,sort_order)').eq('status','active').gt('stock_quantity',0).order('created_at',{ascending:false}).range(next*pageSize,(next+1)*pageSize-1)
      if(search.trim())query=query.ilike('name',`%${search.trim()}%`)
      if(categoryId)query=query.eq('category_id',categoryId)
      if(useStoreFilters&&filterMinPrice.trim())query=query.gte('price_jod',Number(filterMinPrice))
      if(useStoreFilters&&filterMaxPrice.trim())query=query.lte('price_jod',Number(filterMaxPrice))
      const {data}=await query;rows=(data||[]) as unknown as Product[]
      if(buyerGender)rows.sort((a,b)=>Number(b.target_gender===buyerGender)-Number(a.target_gender===buyerGender))
    }
    const uniqueRows=Array.from(new Map(rows.map(product=>[product.id,product])).values())
    setProducts(old=>reset?uniqueRows:Array.from(new Map([...old,...uniqueRows].map(product=>[product.id,product])).values()))
    setPage(next+1);setHasMore(rows.length===pageSize)
    loadingRef.current=false
    setLoading(false)
  },[search,buyerGender,activeView,selectedStoreRoot,selectedStoreSubcategory,filterMinPrice,filterMaxPrice,filterColor,filterSize])

    useEffect(()=>{if(!authOpen)return;const timer=window.setTimeout(()=>setAuthStep('choice'),0);return()=>window.clearTimeout(timer)},[authOpen])

  useEffect(()=>{
    if(!supabase)return
    let alive=true
    void Promise.all([
      supabase.from('ad_banners').select('id,image_url,title,subtitle,link_url,display_seconds').eq('is_active',true).order('sort_order').then(({data})=>{if(alive)setBanners((data||[]) as Banner[])}),
      supabase.auth.getUser().then(async({data})=>{if(!alive||!data.user)return;setCurrentUserId(data.user.id);const [{data:favorites},{data:cart},{data:profile}]=await Promise.all([supabase!.from('favorites').select('product_id').eq('user_id',data.user.id),supabase!.from('cart_items').select('quantity').eq('user_id',data.user.id),supabase!.from('profiles').select('gender').eq('id',data.user.id).maybeSingle()]);if(alive){setBuyerGender(profile?.gender==='male'||profile?.gender==='female'?profile.gender:null);setFavoriteIds((favorites||[]).map(row=>row.product_id));setCartCount((cart||[]).reduce((sum,row)=>sum+row.quantity,0))}})
    ])
    return()=>{alive=false}
  },[])

  useEffect(()=>{
    if(!supabase)return
    let alive=true
    void supabase.rpc('get_available_coupon_ids' as any).then(async({data,error})=>{
      if(!alive)return
      if(error){setActiveCoupons([]);return}
      const ids=Array.isArray(data)?data.map((row:any)=>row.coupon_id):[]
      if(!ids.length){setActiveCoupons([]);return}
      const {data:rows}=await supabase!.from('coupons').select('id,code,title,description,discount_type,discount_value,scope,minimum_cart_jod,max_discount_jod,expires_at').in('id',ids).eq('is_active',true).lte('starts_at',new Date().toISOString()).gt('expires_at',new Date().toISOString())
      if(alive)setActiveCoupons((rows||[]) as Coupon[])
    })
    return()=>{alive=false}
  },[currentUserId])

  useEffect(()=>{
    if(!supabase)return
    let alive=true
    void supabase.from('platform_settings').select('value').eq('key','delivery_options').maybeSingle().then(({data})=>{
      if(!alive||!data?.value||typeof data.value!=='object'||Array.isArray(data.value))return
      const value=data.value as Record<string,unknown>
      setDeliveryPricing(old=>({...old,standard_fee_jod:Number(value.standard_fee_jod??old.standard_fee_jod),express_fee_jod:Number(value.express_fee_jod??old.express_fee_jod),standard_business_days:Number(value.standard_business_days??old.standard_business_days),express_business_days:Number(value.express_business_days??old.express_business_days)}))
    })
    return()=>{alive=false}
  },[])

  useEffect(()=>{
    if((activeView!=='store'&&activeView!=='home')||!supabase)return
    let alive=true
    const loadingTimer=window.setTimeout(()=>{if(alive)setStoreCategoriesLoading(true)},0)
    void Promise.all([
      supabase.from('categories').select('id,parent_id,name_ar,name_en,image_url,sort_order').eq('is_active',true).order('sort_order'),
      supabase.rpc('get_store_category_rankings' as any)
    ]).then(([categoryResult,rankingResult])=>{
      if(!alive)return
      if(!categoryResult.error)setStoreCategories((categoryResult.data||[]) as typeof storeCategories)
      const ranks:Record<string,number>={}
      if(!rankingResult.error&&Array.isArray(rankingResult.data)){
        for(const row of rankingResult.data as Array<{category_id:string;ranking_score:number}>){
          ranks[row.category_id]=Number(row.ranking_score||0)
        }
      }
      setCategoryRanking(ranks)
      setStoreCategoriesLoading(false)
    })
    return()=>{alive=false;window.clearTimeout(loadingTimer)}
  },[activeView])

  useEffect(()=>{
    if(activeView!=='trends'||!supabase)return
    let alive=true
    const loadTrends=async()=>{
      setTrendsLoading(true)
      const statsResult=await supabase!.rpc('get_trending_product_stats' as any,{p_limit:600} as any)
      if(!alive)return
      if(statsResult.error||!Array.isArray(statsResult.data)){
        setTrendGroups([])
        setTrendsLoading(false)
        return
      }
      const stats=statsResult.data as Array<{product_id:string;sales:number;review_count:number;average_rating:number}>
      const ids=Array.from(new Set(stats.map(row=>row.product_id)))
      if(!ids.length){setTrendGroups([]);setTrendsLoading(false);return}
      const [productResult,categoryResult,reviewResult]=await Promise.all([
        supabase!.from('products').select('id,name,sku,price_jod,compare_at_price_jod,description,stock_quantity,store_id,category_id,product_images(image_url,sort_order)').in('id',ids),
        supabase!.from('categories').select('id,parent_id,name_ar,name_en,sort_order').eq('is_active',true).order('sort_order'),
        supabase!.from('product_reviews').select('id,product_id,rating,review_text,created_at,profiles!product_reviews_user_id_fkey(full_name)').in('product_id',ids).eq('is_approved',true).order('created_at',{ascending:false}).limit(1800)
      ])
      if(!alive)return
      if(productResult.error){setTrendGroups([]);setTrendsLoading(false);return}
      const statsByProduct=new Map(stats.map(row=>[row.product_id,row]))
      const reviews=new Map<string,ProductReview[]>()
      for(const row of (reviewResult.data||[]) as unknown as ProductReview[]){
        if(!row.product_id)continue
        const list=reviews.get(row.product_id)||[]
        list.push(row)
        reviews.set(row.product_id,list)
      }
      const categories=new Map((categoryResult.data||[]).map(row=>[row.id,row]))
      const groups=new Map<string,{name:string;products:Array<Product & {sales:number;reviewCount:number;ratingPercent:number;comments:ProductReview[]}>}>()
      for(const raw of productResult.data||[]){
        const product=raw as unknown as Product & {category_id:string|null}
        const category=categories.get(product.category_id||'')
        const groupId=product.category_id||'uncategorized'
        const realComments=reviews.get(product.id)||[]
        const aggregate=statsByProduct.get(product.id)
        const comments=realComments
        const average=Number(aggregate?.average_rating||0)
        const item={...product,sales:Number(aggregate?.sales||0),reviewCount:Number(aggregate?.review_count||0),ratingPercent:Math.round(average/5*100),comments}
        const group=groups.get(groupId)||{name:category?.name_ar||category?.name_en||'منتجات متنوعة',products:[]}
        group.products.push(item)
        groups.set(groupId,group)
      }
      const result=Array.from(groups.entries()).map(([id,group])=>({id,name:group.name,products:group.products.sort((a,b)=>b.sales-a.sales||b.ratingPercent-a.ratingPercent||b.reviewCount-a.reviewCount)})).sort((a,b)=>Math.max(...b.products.map(item=>item.sales))-Math.max(...a.products.map(item=>item.sales)))
      setTrendGroups(result)
      setTrendsLoading(false)
    }
    void loadTrends()
    return()=>{alive=false}
  },[activeView])
  useEffect(()=>{if(['home','store','trends'].includes(activeView))void loadProducts(true)},[search,buyerGender,activeView,selectedStoreRoot,selectedStoreSubcategory,filterMinPrice,filterMaxPrice,filterColor,filterSize,loadProducts])
  useEffect(()=>{
    const onScroll=()=>{const current=window.scrollY;setScrolled(current>48);if(current<24){setHeaderHidden(false)}else if(current>lastScrollY.current+3){setHeaderHidden(true)}else if(current<lastScrollY.current-3){setHeaderHidden(false)}lastScrollY.current=current}
    lastScrollY.current=window.scrollY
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
    if(activeView!=='home'||!activeCoupons.length||giftDismissed){const timer=window.setTimeout(()=>setGiftHintVisible(false),0);return()=>window.clearTimeout(timer)}
    const interval=window.setInterval(()=>{
      setGiftHintVisible(true)
      window.setTimeout(()=>setGiftHintVisible(false),4200)
    },30000)
    return()=>window.clearInterval(interval)
  },[activeView,activeCoupons.length,giftDismissed])
  useEffect(()=>{
    const node=sentinel.current
    if(!node||!hasMore)return
    const observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting&&!loading)void loadProducts()},{rootMargin:'500px'})
    observer.observe(node)
    return()=>observer.disconnect()
  },[hasMore,loading,loadProducts,activeView])

  const loadReviews=async(productId:string)=>{if(!supabase)return;const {data,error}=await supabase.from('product_reviews').select('id,rating,review_text,created_at,profiles!product_reviews_user_id_fkey(full_name)').eq('product_id',productId).eq('is_approved',true).order('created_at',{ascending:false});if(error){setActionNotice('تعذر تحميل تقييمات المنتج');return}setReviews((data||[]) as unknown as ProductReview[])}
  useEffect(()=>{
    if(!supabase||!products.length)return
    let alive=true
    const ids=products.map(product=>product.id)
    void supabase.rpc('get_product_review_summaries' as any,{p_product_ids:ids} as any).then(({data,error})=>{
      if(!alive||error||!Array.isArray(data))return
      const grouped:Record<string,ProductReview[]>={}
      const counts:Record<string,number>={}
      for(const row of data as Array<{product_id:string;review_count:number;latest_review_id:string|null;latest_rating:number|null;latest_review_text:string|null;latest_created_at:string|null;latest_reviewer_name:string|null}>){
        counts[row.product_id]=Number(row.review_count||0)
        if(row.latest_review_id){
          grouped[row.product_id]=[{
            id:row.latest_review_id,
            product_id:row.product_id,
            rating:Number(row.latest_rating||0),
            review_text:row.latest_review_text,
            created_at:row.latest_created_at||'',
            profiles:{full_name:row.latest_reviewer_name||'مشتري TOOR BE'}
          }]
        }
      }
      setCardReviews(old=>({...old,...grouped}))
      setCardReviewCounts(old=>({...old,...counts}))
    })
    return()=>{alive=false}
  },[products])
  const toggleCompare=(product:Product)=>{
    if(compareIds.includes(product.id)){setCompareIds(compareIds.filter(id=>id!==product.id));setCompareSnapshots(compareSnapshots.filter(item=>item.id!==product.id));return}
    if(compareIds.length>=3){setActionNotice('يمكنك مقارنة 3 منتجات كحد أقصى');return}
    setCompareIds([...compareIds,product.id]);setCompareSnapshots([...compareSnapshots,product])
  }
  const openCardReviews=async(product:Product)=>{setCardReviewsProduct(product);setCardReviewsOpen(true);if(!supabase)return;const {data,error}=await supabase.from('product_reviews').select('id,product_id,rating,review_text,created_at,profiles!product_reviews_user_id_fkey(full_name)').eq('product_id',product.id).eq('is_approved',true).order('created_at',{ascending:false});if(!error)setCardReviews(old=>({...old,[product.id]:(data||[]) as unknown as ProductReview[]}))}
  const openProduct=(product:Product)=>{if(supabase&&currentUserId){void supabase.from('product_alert_subscriptions' as any).select('product_id').eq('user_id',currentUserId).eq('product_id',product.id).maybeSingle().then(({data})=>setProductAlertIds(old=>data?[...new Set([...old,product.id])]:old.filter(id=>id!==product.id)))}detailScrollPosition.current=window.scrollY;setDetailProduct(product);setDetailImageIndex(0);setSelectedRating(0);setReviewText('');setReviews([]);setProductVariants([]);setSelectedColor('');setSelectedSize('');setSelectedOptionValue('');setDetailOpen(true);void loadReviews(product.id);if(supabase){void supabase.from('product_variants').select('id,product_id,option_name,option_value,color,size,stock_quantity,image_url,color_hex,barcode,price_override_jod').eq('product_id',product.id).order('option_name').order('option_value').then(({data,error})=>{if(error){setActionNotice('تعذر تحميل خيارات المنتج');return}const rows=(data||[]) as ProductVariant[];const firstColor=rows.find(row=>row.color)?.color||'';setProductVariants(rows);setSelectedColor(firstColor);setSelectedSize(rows.find(row=>row.size&&(!row.color||row.color===firstColor)&&row.stock_quantity>0)?.size||'');setSelectedOptionValue(rows.find(row=>!row.color&&!row.size&&row.stock_quantity>0)?.option_value||'')})}}
  const closeProduct=()=>{setDetailOpen(false);setDetailProduct(null);setDetailImageIndex(0);window.setTimeout(()=>window.scrollTo({top:detailScrollPosition.current,behavior:'instant'}),0)}
  const toggleFavorite=async(id:string)=>{if(!supabase)return;if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لإضافة المنتج إلى المفضلة.');return}const exists=favoriteIds.includes(id);setFavoriteIds(old=>exists?old.filter(x=>x!==id):[...old,id]);const result=exists?await supabase.from('favorites').delete().eq('user_id',currentUserId).eq('product_id',id):await supabase.from('favorites').insert({user_id:currentUserId,product_id:id});if(result.error){setFavoriteIds(old=>exists?[...old,id]:old.filter(x=>x!==id));setMessage('تعذر تحديث المفضلة. حاول مجدداً.')}else if(exists){setFavoriteGroupItems(old=>old.filter(item=>item.product_id!==id));void supabase.from('favorite_group_items' as any).delete().eq('user_id',currentUserId).eq('product_id',id)}}

  const toggleProductAlert=async(product:Product)=>{
    if(!supabase)return
    if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لتفعيل تنبيهات المنتج.');return}
    const exists=productAlertIds.includes(product.id)
    const result=exists
      ?await supabase.from('product_alert_subscriptions' as any).delete().eq('user_id',currentUserId).eq('product_id',product.id)
      :await supabase.from('product_alert_subscriptions' as any).upsert({user_id:currentUserId,product_id:product.id,notify_price_drop:true,notify_back_in_stock:true},{onConflict:'user_id,product_id'})
    if(result.error){setActionNotice('تعذر تحديث التنبيه: '+result.error.message);return}
    setProductAlertIds(old=>exists?old.filter(id=>id!==product.id):[...old,product.id])
    setActionNotice(exists?'تم إيقاف تنبيهات المنتج':'ستصلك تنبيهات عند انخفاض السعر أو عودة المخزون')
  }
  const createFavoriteGroup=async()=>{
    const name=favoriteGroupName.trim()
    if(!supabase||!currentUserId||!name)return
    const {data,error}=await supabase.from('favorite_groups' as any).insert({user_id:currentUserId,name}).select('id,name').single()
    if(error){setActionNotice(error.code==='23505'?'يوجد مجموعة بهذا الاسم بالفعل':'تعذر إنشاء المجموعة: '+error.message);return}
    setFavoriteGroups(old=>[...old,data as unknown as {id:string;name:string}]);setFavoriteGroupName('');setFavoriteGroupFilter((data as any).id)
  }
  const addFavoriteToGroup=async(productId:string,groupId:string)=>{
    if(!supabase||!currentUserId||!groupId)return
    const {error}=await supabase.from('favorite_group_items' as any).upsert({group_id:groupId,user_id:currentUserId,product_id:productId},{onConflict:'group_id,product_id',ignoreDuplicates:true})
    if(error){setActionNotice('تعذر إضافة المنتج إلى المجموعة');return}
    setFavoriteGroupItems(old=>old.some(item=>item.group_id===groupId&&item.product_id===productId)?old:[...old,{group_id:groupId,product_id:productId}])
    setActionNotice('تمت إضافة المنتج إلى المجموعة')
  }
  const reorderOrder=async(orderId:string)=>{
    if(!supabase||!currentUserId)return
    const {data:items,error}=await supabase.from('order_items').select('product_id,variant_id,quantity').eq('order_id',orderId)
    if(error||!items?.length){setActionNotice('تعذر قراءة منتجات الطلب السابق');return}
    let added=0
    for(const item of items){
      const {data:product}=await supabase.from('products').select('id,stock_quantity,status').eq('id',item.product_id).maybeSingle()
      if(!product||product.status!=='active'||product.stock_quantity<1)continue
      let maxStock=product.stock_quantity
      if(item.variant_id){
        const {data:variant}=await supabase.from('product_variants').select('stock_quantity').eq('id',item.variant_id).maybeSingle()
        if(!variant||variant.stock_quantity<1)continue
        maxStock=Math.min(maxStock,variant.stock_quantity)
      }
      const quantity=Math.min(item.quantity,maxStock)
      let query=supabase.from('cart_items').select('id,quantity').eq('user_id',currentUserId).eq('product_id',item.product_id)
      query=item.variant_id?query.eq('variant_id',item.variant_id):query.is('variant_id',null)
      const {data:existing}=await query.maybeSingle()
      const result=existing
        ?await supabase.from('cart_items').update({quantity:Math.min(existing.quantity+quantity,maxStock),updated_at:new Date().toISOString()}).eq('id',existing.id)
        :await supabase.from('cart_items').insert({user_id:currentUserId,product_id:item.product_id,variant_id:item.variant_id,quantity})
      if(!result.error)added+=1
    }
    await loadCart()
    setActionNotice(added?'أُعيدت إضافة '+added+' من منتجات الطلب إلى السلة':'لا توجد منتجات متاحة لإعادة الطلب')
  }

  const submitReview=async()=>{if(!supabase||!detailProduct)return;if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لتقييم المنتج.');return}if(selectedRating<1){setActionNotice('اختر عدد النجوم أولاً');return}const [{data:reviewedRows,error:reviewedError},{data:eligibleItems,error:orderLookupError}]=await Promise.all([supabase.from('product_reviews').select('order_item_id').eq('user_id',currentUserId).eq('product_id',detailProduct.id),supabase.from('order_items').select('id,orders!inner(buyer_id,status)').eq('product_id',detailProduct.id).eq('orders.buyer_id',currentUserId).eq('orders.status','delivered').order('id',{ascending:false}).limit(50)]);if(reviewedError||orderLookupError){setActionNotice('تعذر التحقق من أهلية التقييم. حاول مجدداً.');return}const reviewed=new Set((reviewedRows||[]).map(row=>row.order_item_id));const orderItem=(eligibleItems||[]).find(item=>!reviewed.has(item.id));if(!orderItem){setActionNotice((eligibleItems||[]).length?'سبق أن قيّمت جميع مشترياتك من هذا المنتج':'يمكنك التقييم بعد اكتمال تسليم المنتج إليك');return}const {error}=await supabase.from('product_reviews').insert({product_id:detailProduct.id,user_id:currentUserId,order_item_id:orderItem.id,rating:selectedRating,review_text:reviewText.trim()||null,is_approved:true});if(error){setActionNotice(error.code==='23505'?'سبق أن قيّمت هذا الطلب':'تعذر حفظ التقييم: '+error.message);return}setActionNotice('تم حفظ تقييمك بنجاح');setReviewText('');setRatingOpen(false);void loadReviews(detailProduct.id)}
  const selectedVariant=productVariants.find(variant=>(!variant.color||variant.color===selectedColor)&&(!variant.size||variant.size===selectedSize)&&(!variant.option_name||variant.color||variant.size||variant.option_value===selectedOptionValue))||null
  const variantColors=Array.from(new Set(productVariants.map(variant=>variant.color).filter((value):value is string=>Boolean(value))))
  const variantSizes=Array.from(new Set(productVariants.filter(variant=>!variant.color||!selectedColor||variant.color===selectedColor).map(variant=>variant.size).filter((value):value is string=>Boolean(value))))
  const simpleVariants=productVariants.filter(variant=>!variant.color&&!variant.size)
  const addToCart=async(product:Product)=>{if(!supabase)return;if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لإضافة المنتجات إلى سلتك.');return}const needsVariant=productVariants.length>0;const variant=detailProduct?.id===product.id?selectedVariant:null;if(needsVariant&&!variant){setActionNotice('اختر اللون والمقاس أو الخيار المطلوب أولاً');return}if((variant?.stock_quantity??product.stock_quantity)<1){setActionNotice('هذا الخيار غير متوفر حالياً');return}let query=supabase.from('cart_items').select('id,quantity').eq('user_id',currentUserId).eq('product_id',product.id);query=variant?query.eq('variant_id',variant.id):query.is('variant_id',null);const {data:existing,error:readError}=await query.maybeSingle();if(readError){setActionNotice('تعذر الوصول إلى السلة حالياً');return}if(existing&&existing.quantity+1>(variant?.stock_quantity??product.stock_quantity)){setActionNotice('لا توجد كمية إضافية متاحة لهذا الخيار');return}const result=existing?await supabase.from('cart_items').update({quantity:existing.quantity+1,updated_at:new Date().toISOString()}).eq('id',existing.id):await supabase.from('cart_items').insert({user_id:currentUserId,product_id:product.id,variant_id:variant?.id||null,quantity:1});if(result.error){setActionNotice('تعذرت إضافة المنتج إلى السلة');return}setCartCount(count=>count+1);const flyImage=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';if(flyImage){setCartFlyImage(flyImage);window.setTimeout(()=>setCartFlyImage(''),900)}closeProduct();setActionNotice('تمت إضافة «'+product.name+'» إلى السلة');window.setTimeout(()=>setActionNotice(''),2400)}
  const loadCart=useCallback(async()=>{if(!supabase||!currentUserId){setCartLines([]);return}setCartLoading(true);const {data:items,error}=await supabase.from('cart_items').select('id,product_id,quantity,variant_id').eq('user_id',currentUserId).order('created_at',{ascending:false});if(error){setActionNotice('تعذر تحميل السلة حالياً');setCartLoading(false);return}const ids=Array.from(new Set((items||[]).map(item=>item.product_id)));const variantIds=Array.from(new Set((items||[]).map(item=>item.variant_id).filter((id):id is string=>Boolean(id))));let productRows:Product[]=[];let variants:ProductVariant[]=[];if(ids.length){const {data}=await supabase.from('products').select('id,name,sku,price_jod,compare_at_price_jod,description,stock_quantity,store_id,merchant_metadata,product_images(image_url,sort_order)').in('id',ids);productRows=(data||[]) as unknown as Product[]}if(variantIds.length){const {data}=await supabase.from('product_variants').select('id,product_id,option_name,option_value,color,size,stock_quantity,image_url,color_hex,barcode,price_override_jod').in('id',variantIds);variants=(data||[]) as ProductVariant[]}const mapped=(items||[]).map(item=>({id:item.id,product_id:item.product_id,quantity:item.quantity,variant_id:item.variant_id,variant:variants.find(variant=>variant.id===item.variant_id)||null,product:productRows.find(product=>product.id===item.product_id)||null}));setCartLines(mapped);setCartCount(mapped.reduce((sum,line)=>sum+line.quantity,0));setCartLoading(false)},[currentUserId])
  const changeCartQuantity=async(line:CartLine,delta:number)=>{if(!supabase)return;const next=line.quantity+delta;if(next<1)return;const available=line.variant?.stock_quantity??line.product?.stock_quantity??0;if(next>available){setActionNotice('الكمية المطلوبة تتجاوز المخزون المتاح');return}setCartLines(old=>old.map(item=>item.id===line.id?{...item,quantity:next}:item));const {error}=await supabase.from('cart_items').update({quantity:next,updated_at:new Date().toISOString()}).eq('id',line.id).eq('user_id',currentUserId);if(error){setActionNotice('تعذر تحديث الكمية');void loadCart();return}setCartCount(count=>count+delta)}
  const removeCartLine=async(line:CartLine)=>{if(!supabase)return;setCartLines(old=>old.filter(item=>item.id!==line.id));const {error}=await supabase.from('cart_items').delete().eq('id',line.id).eq('user_id',currentUserId);if(error){setActionNotice('تعذر حذف المنتج من السلة');void loadCart();return}setCartCount(count=>Math.max(0,count-line.quantity))}
  useEffect(()=>{if(activeView==='cart')void loadCart()},[activeView,loadCart])

  const cartSubtotal=cartLines.reduce((sum,line)=>sum+(line.product?Number(line.variant?.price_override_jod??line.product.price_jod)*line.quantity:0),0)
  const freeShippingEligible=(firstOrderAccount&&!hasPreviousOrders&&cartSubtotal>=20)||(hasPreviousOrders&&cartSubtotal>=50)
  const currentDeliveryFee=freeShippingEligible?0:(deliverySpeed==='express'?deliveryPricing.express_fee_jod:deliveryPricing.standard_fee_jod)
  const cartTotal=Math.max(0,cartSubtotal-couponDiscount+currentDeliveryFee)
  const checkoutItems=cartLines.map(line=>({product_id:line.product_id,quantity:line.quantity,variant_id:line.variant_id}))
  const openCheckout=async()=>{if(!currentUserId){setAuthOpen(true);setActionNotice('سجّل الدخول لإتمام الطلب');return}setCheckoutOpen(true);setAddressStep(false);setCouponCode(appliedCoupon?.code||'');setCouponDiscount(0);setCouponMessage('');setDeliverySpeed('standard');setAddressesLoading(true);const [{data:addressRows},{data:userData}]=await Promise.all([supabase!.from('addresses').select('id,label,recipient_name,phone,city,area,street,building,notes,latitude,longitude,is_default').eq('user_id',currentUserId).order('is_default',{ascending:false}),supabase!.auth.getUser()]);const rows=(addressRows||[]) as CartAddress[];setAddresses(rows);setSelectedAddressId(rows[0]?.id||'');setNewAddressOpen(rows.length===0);setAddressStep(rows.length===0);if(rows.length===0)setAddressDraft({label:'المنزل',recipient_name:'',phone:'',city:'',area:'',street:'',building:'',notes:'',latitude:null,longitude:null});const createdAt=userData.user?.created_at?new Date(userData.user.created_at).getTime():0;setFirstOrderAccount(createdAt>0&&Date.now()-createdAt<=7*24*60*60*1000);const {data:previous}=await supabase!.from('orders').select('id').eq('buyer_id',currentUserId).not('status','in','("cancelled","returned")').limit(1);setHasPreviousOrders(Boolean(previous?.length));setAddressesLoading(false)}
  const locateAddress=()=>{if(!navigator.geolocation){setActionNotice('متصفح الهاتف لا يدعم تحديد الموقع');return}setLocatingAddress(true);navigator.geolocation.getCurrentPosition(position=>{setAddressDraft(value=>({...value,latitude:position.coords.latitude,longitude:position.coords.longitude}));setLocatingAddress(false);setActionNotice('تم تحديد موقعك بدقة وحفظه مع نموذج العنوان')},error=>{setLocatingAddress(false);setActionNotice(error.code===1?'يرجى السماح للمتصفح بالوصول إلى موقع الهاتف':error.code===2?'تعذر تحديد موقعك حالياً':'انتهت مهلة تحديد الموقع، حاول مجدداً')},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}
  const saveNewAddress=async()=>{if(!supabase||!currentUserId)return;const required=['recipient_name','phone','city','area','street'] as const;if(required.some(key=>!addressDraft[key].trim())){setActionNotice('أكمل الاسم ورقم الهاتف والمدينة والمنطقة والشارع');return}setSavingAddress(true);const payload={label:addressDraft.label.trim()||'المنزل',recipient_name:addressDraft.recipient_name.trim(),phone:addressDraft.phone.trim(),city:addressDraft.city.trim(),area:addressDraft.area.trim(),street:addressDraft.street.trim(),building:addressDraft.building.trim()||null,notes:addressDraft.notes.trim()||null,latitude:addressDraft.latitude,longitude:addressDraft.longitude};const result=editingAddressId?await supabase.from('addresses').update(payload).eq('id',editingAddressId).eq('user_id',currentUserId).select('id,label,recipient_name,phone,city,area,street,building,notes,latitude,longitude,is_default').single():await supabase.from('addresses').insert({...payload,user_id:currentUserId,is_default:accountAddresses.length===0}).select('id,label,recipient_name,phone,city,area,street,building,notes,latitude,longitude,is_default').single();if(result.error){setActionNotice('تعذر حفظ العنوان. تحقق من البيانات وحاول مجدداً');setSavingAddress(false);return}const saved=result.data as CartAddress;setAccountAddresses(old=>editingAddressId?old.map(item=>item.id===saved.id?saved:item):[saved,...old]);setAddresses(old=>editingAddressId?old.map(item=>item.id===saved.id?saved:item):[saved,...old]);setSelectedAddressId(saved.id);setNewAddressOpen(false);setEditingAddressId(null);setSavingAddress(false);setAddressDraft({label:'المنزل',recipient_name:'',phone:'',city:'',area:'',street:'',building:'',notes:'',latitude:null,longitude:null});setActiveView(activeView==='cart'?'cart':'addresses')}
  const editSavedAddress=(address:CartAddress)=>{setEditingAddressId(address.id);setAddressDraft({label:address.label||'المنزل',recipient_name:address.recipient_name,phone:address.phone,city:address.city,area:address.area,street:address.street,building:address.building||'',notes:address.notes||'',latitude:address.latitude,longitude:address.longitude});setActiveView('address-edit')}
  const deleteSavedAddress=async()=>{if(!supabase||!currentUserId||!addressDeleteId)return;const id=addressDeleteId;const {error}=await supabase.from('addresses').delete().eq('id',id).eq('user_id',currentUserId);if(error){setActionNotice('تعذر حذف العنوان');setAddressDeleteId(null);return}setAccountAddresses(old=>old.filter(item=>item.id!==id));setAddresses(old=>old.filter(item=>item.id!==id));if(selectedAddressId===id)setSelectedAddressId('');setAddressDeleteId(null);setActionNotice('تم حذف العنوان')}
  const previewCartCoupon=async()=>{if(!supabase||!couponCode.trim())return;setCouponBusy(true);setCouponMessage('');const {data,error}=await supabase.rpc('preview_coupon',{p_code:couponCode.trim(),p_items:checkoutItems as Json});if(error){setCouponDiscount(0);setCouponMessage(error.message||'الكوبون غير صالح لهذا الطلب')}else{setCouponDiscount(Number(data)||0);setCouponMessage('تم التحقق من الكوبون بنجاح')}setCouponBusy(false)}
  const placeCartOrder=async()=>{if(!supabase||!currentUserId)return;if(!selectedAddressId){setActionNotice('اختر عنوان التوصيل أولاً');return}if(!cartLines.length||cartLines.some(line=>!line.product)){setActionNotice('تأكد من توفر جميع المنتجات في السلة');return}setPlacingOrder(true);const {data,error}=await supabase.rpc('place_order',{p_address_id:selectedAddressId,p_items:checkoutItems as Json,p_buyer_note:buyerNote.trim()||undefined,p_coupon_code:couponCode.trim()||undefined});if(error){setActionNotice(error.message||'تعذر إنشاء الطلب');setPlacingOrder(false);return}const order=Array.isArray(data)?data[0]:null;if(!order){setActionNotice('لم يصل تأكيد الطلب من الخادم');setPlacingOrder(false);return}let finalFee=Number(order.delivery_fee_jod);let finalTotal=Number(order.total_jod);const {data:speedData,error:speedError}=await supabase.rpc('buyer_set_order_delivery_speed',{p_order_id:order.order_id,p_delivery_speed:deliverySpeed});if(!speedError&&Array.isArray(speedData)&&speedData[0]){finalFee=Number(speedData[0].delivery_fee_jod);finalTotal=Number(speedData[0].total_jod)}else setActionNotice('تم إنشاء الطلب، لكن تعذر تحديث رسوم التوصيل المختارة؛ تحقق من تفاصيل الطلب قبل التسليم.');await supabase.from('cart_items').delete().eq('user_id',currentUserId);setCartLines([]);setCartCount(0);const {error:otpSaveError}=await supabase.from('buyer_order_delivery_codes').insert({order_id:order.order_id,buyer_id:currentUserId,delivery_otp:order.delivery_otp});setOrderConfirmation({order_number:order.order_number,delivery_otp:order.delivery_otp,total_jod:finalTotal,delivery_fee_jod:finalFee,otp_saved:!otpSaveError});setCheckoutOpen(false);setPlacingOrder(false);setCouponDiscount(0);setAppliedCoupon(null)}
  const detailImages=detailProduct?.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order).map(image=>image.image_url).filter(Boolean)||[]
  const baseDetailImageList=detailImages.length?detailImages:(detailProduct?.image_url?[detailProduct.image_url]:[])
  const selectedColorImage=selectedVariant?.image_url||null
  const detailImageList=selectedColorImage?[selectedColorImage,...baseDetailImageList.filter(url=>url!==selectedColorImage)]:baseDetailImageList
  useEffect(()=>{if(!detailOpen||detailImageList.length<2)return;const timer=window.setInterval(()=>setDetailImageIndex(index=>(index+1)%detailImageList.length),4000);return()=>window.clearInterval(timer)},[detailOpen,detailProduct?.id,detailImageList.length])

  const loadAccount=async()=>{
    if(!supabase||!currentUserId){setActiveView('home');setAuthOpen(true);setMessage('سجّل الدخول لعرض حسابك.');return}
    setAccountLoading(true)
    const [{data:userData},{data:profile},{data:orders},{data:favorites},{data:addressesData},{data:notifications},{data:groupRows},{data:groupItemRows},{data:alertRows},{data:store},{data:courierApp},{data:merchantApp}]=await Promise.all([
      supabase.auth.getUser(),
      supabase.from('profiles').select('full_name,phone,role,avatar_url,country,city,gender').eq('id',currentUserId).maybeSingle(),
      supabase.from('orders').select('id,order_number,status,subtotal_jod,delivery_fee_jod,discount_jod,total_jod,placed_at,created_at,delivery_speed,order_items(product_name,product_image_url,quantity,unit_price_jod,line_total_jod)').eq('buyer_id',currentUserId).order('created_at',{ascending:false}).limit(30),
      supabase.from('favorites').select('product_id').eq('user_id',currentUserId),
      supabase.from('addresses').select('id,label,recipient_name,phone,city,area,street,building,notes,latitude,longitude,is_default').eq('user_id',currentUserId).order('is_default',{ascending:false}),
      supabase.from('notifications').select('id,title,body,kind,data,read_at,created_at').eq('user_id',currentUserId).order('created_at',{ascending:false}).limit(30),
      supabase.from('favorite_groups' as any).select('id,name').eq('user_id',currentUserId).order('created_at'),
      supabase.from('favorite_group_items' as any).select('group_id,product_id').eq('user_id',currentUserId),
      supabase.from('product_alert_subscriptions' as any).select('product_id').eq('user_id',currentUserId),
      supabase.from('stores').select('id,name,description,logo_url,contact_phone,alternate_phone,city,address,latitude,longitude,status').eq('owner_id',currentUserId).maybeSingle(),
      supabase.from('courier_applications').select('alternate_phone,vehicle_type,vehicle_plate,city,status').eq('user_id',currentUserId).maybeSingle(),
      supabase.from('merchant_applications').select('proposed_store_name,contact_phone,alternate_phone,city,business_description,street_address,status').eq('user_id',currentUserId).maybeSingle()
    ])
    setAccountEmail(userData.user?.email||'')
    setAccountProfile(profile as typeof accountProfile)
    setBuyerGender(profile?.gender==='male'||profile?.gender==='female'?profile.gender:null)
    setProfileDraft({full_name:profile?.full_name||'',phone:profile?.phone||'',country:profile?.country||'الأردن',city:profile?.city||'',avatar_url:profile?.avatar_url||'',email:userData.user?.email||''})
    setAvatarFile(null)
    setAccountStore((store||null) as MerchantStoreProfile|null)
    setCourierApplication((courierApp||null) as CourierApplicationProfile|null)
    setMerchantApplication((merchantApp||null) as MerchantApplicationProfile|null)
    setMerchantDraft({name:store?.name||merchantApp?.proposed_store_name||'',description:store?.description||merchantApp?.business_description||'',logo_url:store?.logo_url||'',contact_phone:store?.contact_phone||merchantApp?.contact_phone||'',alternate_phone:store?.alternate_phone||merchantApp?.alternate_phone||'',city:store?.city||merchantApp?.city||'',address:store?.address||merchantApp?.street_address||''})
    setCourierDraft({alternate_phone:courierApp?.alternate_phone||'',vehicle_type:courierApp?.vehicle_type||'',vehicle_plate:courierApp?.vehicle_plate||'',city:courierApp?.city||''})
    setRole(profile?.role||'buyer')
    setAccountOrders((orders||[]) as AccountOrder[])
    setAccountAddresses((addressesData||[]) as CartAddress[])
    setAccountNotifications((notifications||[]) as AccountNotification[])
    setFavoriteGroups((groupRows||[]) as unknown as Array<{id:string;name:string}>);setFavoriteGroupItems((groupItemRows||[]) as unknown as Array<{group_id:string;product_id:string}>);setProductAlertIds((alertRows||[]).map((row:any)=>row.product_id))
    const favoriteIds=(favorites||[]).map(row=>row.product_id)
    if(favoriteIds.length){const {data:favoriteProducts}=await supabase.from('products').select('id,name,sku,price_jod,compare_at_price_jod,description,stock_quantity,store_id,merchant_metadata,product_images(image_url,sort_order)').in('id',favoriteIds);setAccountFavorites((favoriteProducts||[]) as unknown as Product[])}else setAccountFavorites([])
    setAccountLoading(false)
  }
  const saveAccountProfile=async()=>{
    if(!supabase||!currentUserId)return
    if(!profileDraft.full_name.trim()){setActionNotice('يرجى إدخال الاسم الكامل');return}
    setProfileSaving(true)
    let avatarUrl=profileDraft.avatar_url.trim()||null
    if(avatarFile){
      if(!avatarFile.type.startsWith('image/')){setProfileSaving(false);setActionNotice('اختر ملف صورة صالحاً');return}
      if(avatarFile.size>5*1024*1024){setProfileSaving(false);setActionNotice('حجم الصورة يجب ألا يتجاوز 5 ميجابايت');return}
      const extension=(avatarFile.name.split('.').pop()||'jpg').replace(/[^a-zA-Z0-9]/g,'')||'jpg'
      const path=`${currentUserId}/${Date.now()}.${extension}`
      const {error:uploadError}=await supabase.storage.from('profile-avatars').upload(path,avatarFile,{contentType:avatarFile.type,upsert:true})
      if(uploadError){setProfileSaving(false);setActionNotice('تعذر رفع الصورة من الهاتف: '+uploadError.message);return}
      avatarUrl=supabase.storage.from('profile-avatars').getPublicUrl(path).data.publicUrl
    }
    let merchantLogoUrl=merchantDraft.logo_url.trim()||null
    if(accountProfile?.role==='merchant'&&accountStore&&merchantLogoFile){
      if(!['image/jpeg','image/png','image/webp'].includes(merchantLogoFile.type)){setProfileSaving(false);setActionNotice('اختر شعاراً بصيغة JPG أو PNG أو WEBP');return}
      if(merchantLogoFile.size>5*1024*1024){setProfileSaving(false);setActionNotice('حجم شعار المتجر يجب ألا يتجاوز 5 ميجابايت');return}
      const extension=merchantLogoFile.type==='image/png'?'png':merchantLogoFile.type==='image/webp'?'webp':'jpg'
      const path=`${currentUserId}/${accountStore.id}/${Date.now()}.${extension}`
      const {error:logoUploadError}=await supabase.storage.from('merchant-logos').upload(path,merchantLogoFile,{contentType:merchantLogoFile.type,upsert:false})
      if(logoUploadError){setProfileSaving(false);setActionNotice('تعذر رفع شعار المتجر: '+logoUploadError.message);return}
      merchantLogoUrl=supabase.storage.from('merchant-logos').getPublicUrl(path).data.publicUrl
    }
    const {error:profileError}=await supabase.from('profiles').update({full_name:profileDraft.full_name.trim(),phone:profileDraft.phone.trim()||null,country:profileDraft.country.trim()||'الأردن',city:profileDraft.city.trim()||null,avatar_url:avatarUrl,gender:signupGender||accountProfile?.gender||null,updated_at:new Date().toISOString()} as any).eq('id',currentUserId)
    if(profileError){setProfileSaving(false);setActionNotice('تعذر حفظ البيانات الشخصية');return}
    if(accountProfile?.role==='merchant'){
      if(accountStore){
        const {error}=await supabase.from('stores').update({name:merchantDraft.name.trim(),description:merchantDraft.description.trim()||null,logo_url:merchantLogoUrl,contact_phone:merchantDraft.contact_phone.trim()||null,alternate_phone:merchantDraft.alternate_phone.trim()||null,city:merchantDraft.city.trim()||null,address:merchantDraft.address.trim()||null}).eq('id',accountStore.id).eq('owner_id',currentUserId)
        if(error){setProfileSaving(false);setActionNotice('تم حفظ الملف الشخصي لكن تعذر تحديث بيانات المتجر');return}
        setAccountStore(current=>current?{...current,logo_url:merchantLogoUrl}:current)
        setMerchantDraft(current=>({...current,logo_url:merchantLogoUrl||''}))
        setMerchantLogoFile(null)
      }else if(merchantApplication){
        const {error}=await supabase.rpc('update_merchant_application_personal_details',{p_proposed_store_name:merchantDraft.name,p_contact_phone:merchantDraft.contact_phone,p_alternate_phone:merchantDraft.alternate_phone,p_city:merchantDraft.city,p_business_description:merchantDraft.description,p_street_address:merchantDraft.address})
        if(error){setProfileSaving(false);setActionNotice('تم حفظ الملف الشخصي لكن تعذر تحديث طلب التاجر');return}
      }
    }
    if(accountProfile?.role==='courier'&&courierApplication){
      const {error}=await supabase.rpc('update_courier_personal_details',{p_alternate_phone:courierDraft.alternate_phone,p_vehicle_type:courierDraft.vehicle_type,p_vehicle_plate:courierDraft.vehicle_plate,p_city:courierDraft.city})
      if(error){setProfileSaving(false);setActionNotice('تم حفظ الملف الشخصي لكن تعذر تحديث بيانات المندوب');return}
    }
    let emailNotice=''
    if(profileDraft.email.trim()&&profileDraft.email.trim()!==accountEmail){
      const {error}=await supabase.auth.updateUser({email:profileDraft.email.trim()})
      if(error){setProfileSaving(false);setActionNotice('تم حفظ البيانات، لكن تعذر تحديث البريد الإلكتروني: '+error.message);return}
      emailNotice=' قد يطلب منك تأكيد البريد الجديد عبر رسالة تصل إليه.'
      setAccountEmail(profileDraft.email.trim())
    }
    setAccountProfile(old=>old?{...old,full_name:profileDraft.full_name.trim(),phone:profileDraft.phone.trim()||null,country:profileDraft.country.trim()||'الأردن',city:profileDraft.city.trim()||null,avatar_url:avatarUrl,gender:signupGender||old.gender||null}:old)
    setProfileDraft(old=>({...old,avatar_url:avatarUrl||''}));setAvatarFile(null)
    if(signupGender)setBuyerGender(signupGender)
    setProfileSaving(false)
    setActionNotice('تم حفظ بيانات الحساب بنجاح.'+emailNotice)
    setActiveView('account')
    void loadAccount()
  }
  const openDashboard=()=>{if(!currentUserId||!accountProfile||!['admin','merchant','courier'].includes(accountProfile.role)){setAuthOpen(true);setMessage('سجّل الدخول بالحساب الإداري أو التشغيلي لفتح لوحة التحكم.');return}setActiveView('dashboard')}
  const openStoreFromAd=()=>{setSaleFirst(false);setSelectedStoreRoot(null);setSelectedStoreSubcategory(null);setActiveView('store');window.scrollTo({top:0,behavior:'instant'})}
  const openAccount=()=>{if(activeView==='home'||activeView==='store'||activeView==='trends')accountReturnView.current=activeView;setActiveView('account');if(currentUserId)void loadAccount()}
  const openFavoritesPage=()=>{if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لعرض المفضلة.');return}if(activeView==='home'||activeView==='store'||activeView==='trends')accountReturnView.current=activeView;accountSubReturnView.current=activeView==='account'?'account':activeView as 'home'|'store'|'trends';setActiveView('favorites');void loadAccount()}
  const openOrdersPage=()=>{if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لعرض الطلبات.');return}accountSubReturnView.current='account';setActiveView('orders');void loadAccount()}
  const openAddressesPage=()=>{if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لإدارة العناوين.');return}accountSubReturnView.current='account';window.scrollTo({top:0,behavior:'instant'});setActiveView('addresses');setNewAddressOpen(false);setEditingAddressId(null);void loadAccount()}
  const openNotificationsPage=()=>{if(!currentUserId){setAuthOpen(true);setMessage('سجّل الدخول لعرض الإشعارات.');return}if(activeView==='home'||activeView==='store'||activeView==='trends')accountReturnView.current=activeView;setActiveView('notifications');void loadAccount()}
  const openOrderDetails=async(order:AccountOrder)=>{if(!supabase)return;setSelectedOrder(order);setOrderEvents([]);setOrderShipment(null);setOrderCourierLocation(null);setOrderDeliveryOtp(null);setOrderDetailLoading(true);accountSubReturnView.current='orders';setActiveView('order-detail');const [{data:events},{data:shipment},{data:otpRow}]=await Promise.all([supabase.from('order_events').select('id,event_type,description,created_at,profiles:profiles!order_events_actor_id_fkey(full_name)').eq('order_id',order.id).order('created_at',{ascending:true}),supabase.from('shipments').select('id,status,courier_id,hub_received_at,picked_up_at,delivered_at,courier:profiles!shipments_courier_id_fkey(full_name,phone,avatar_url)').eq('order_id',order.id).maybeSingle(),supabase.from('buyer_order_delivery_codes').select('delivery_otp').eq('order_id',order.id).eq('buyer_id',currentUserId).maybeSingle()]);setOrderEvents((events||[]) as unknown as OrderEvent[]);setOrderShipment((shipment||null) as unknown as OrderShipment|null);setOrderDeliveryOtp(otpRow?.delivery_otp||null);setOrderDetailLoading(false)}
  useEffect(()=>{
    if(activeView!=='order-detail'||!orderShipment?.id||orderShipment.status!=='out_for_delivery'||!supabase)return
    let cancelled=false
    const refreshCourierLocation=async()=>{
      const {data}=await supabase.from('courier_live_locations' as any).select('latitude,longitude,updated_at').eq('shipment_id',orderShipment.id).eq('is_active',true).maybeSingle()
      if(!cancelled)setOrderCourierLocation(data as unknown as {latitude:number;longitude:number;updated_at:string}|null)
    }
    void refreshCourierLocation()
    const timer=window.setInterval(()=>void refreshCourierLocation(),15000)
    return()=>{cancelled=true;window.clearInterval(timer)}
  },[activeView,orderShipment?.id,orderShipment?.status])
  const regenerateOrderOtp=async()=>{
    if(!supabase||!selectedOrder||!orderShipment||['delivered','cancelled','returned'].includes(selectedOrder.status))return
    setOtpRegenerating(true);setOtpNotice('')
    const {data,error}=await supabase.rpc('regenerate_delivery_otp' as any,{p_order_id:selectedOrder.id} as any)
    setOtpRegenerating(false)
    if(error){setOtpNotice('تعذر إصدار رمز جديد: '+error.message);return}
    if(typeof data!=='string'||!/^\d{6}$/.test(data)){setOtpNotice('تم تنفيذ الطلب لكن لم يصل رمز صالح. حدّث تفاصيل الطلب.');return}
    setOrderDeliveryOtp(data);setOtpNotice('تم إصدار رمز جديد. الرمز السابق لم يعد صالحاً.')
  }
  const markNotificationRead=async(id:string)=>{if(!supabase)return;const now=new Date().toISOString();const {error}=await supabase.from('notifications').update({read_at:now}).eq('id',id).eq('user_id',currentUserId);if(!error)setAccountNotifications(rows=>rows.map(row=>row.id===id?{...row,read_at:now}:row))}
  const handleNotificationClick=async(item:AccountNotification)=>{await markNotificationRead(item.id);const payload=item.data&&typeof item.data==='object'&&!Array.isArray(item.data)?item.data as Record<string,unknown>:{};if(item.kind==='text_ad'||payload.destination==='store')openStoreFromAd();else if(typeof payload.product_id==='string'&&supabase){const {data}=await supabase.from('products').select('id,name,sku,price_jod,compare_at_price_jod,description,stock_quantity,store_id,category_id,target_gender,merchant_metadata,product_images(image_url,sort_order)').eq('id',payload.product_id).maybeSingle();if(data){setActiveView('home');openProduct(data as unknown as Product)}}}
  const signOut=async()=>{if(!supabase)return;const {error}=await supabase.auth.signOut();if(error){setMessage('تعذر تسجيل الخروج حالياً');return}setCurrentUserId(null);setBuyerGender(null);setAccountProfile(null);setFavoriteIds([]);setCartCount(0);setAccountOrders([]);setAccountFavorites([]);setActiveView('home');setPage(0);void loadProducts(true)}
  const deleteAccount=async()=>{if(!supabase||!currentUserId)return;setAccountDeleteBusy(true);setAccountDeleteError('');const {data,error}=await supabase.functions.invoke('delete-account');setAccountDeleteBusy(false);if(error||!data?.success){setAccountDeleteError(data?.error||'تعذر حذف الحساب حالياً. قد تكون هناك طلبات أو التزامات مرتبطة به؛ تواصل مع الدعم.');return}await supabase.auth.signOut({scope:'local'});setCurrentUserId(null);setAccountProfile(null);setAccountEmail('');setFavoriteIds([]);setCartCount(0);setAccountOrders([]);setAccountFavorites([]);setAccountAddresses([]);setAccountDeleteConfirm(false);setActiveView('home');setActionNotice('تم حذف الحساب بنجاح')}

  const submitAuth=async()=>{
    if(!supabase){setMessage('إعدادات الاتصال بقاعدة البيانات غير مكتملة.');return}
    setAuthBusy(true);setMessage('')
    try{
      if(authMode==='signup'){
        if(!fullName.trim()){setMessage('أدخل الاسم الكامل لإكمال إنشاء الحساب.');return}if(password.length<8){setMessage('كلمة المرور يجب أن تتكون من 8 أحرف على الأقل.');return}if(!signupGender){setMessage('اختر الجنس لإكمال إنشاء الحساب.');return}
        const {error}=await supabase.auth.signUp({email,password,options:{data:{full_name:fullName,requested_account_type:role,gender:signupGender}}})
        if(error)throw error
        setMessage('تم إنشاء الحساب. تحقق من بريدك الإلكتروني إذا طُلب منك ذلك.')
      }else{
        if(!email.trim()||!password){setMessage('أدخل البريد الإلكتروني وكلمة المرور.');return}
        const {error}=await supabase.auth.signInWithPassword({email,password})
        if(error)throw error
        const {data:userData}=await supabase.auth.getUser();if(userData.user){setCurrentUserId(userData.user.id);const [{data:favorites},{data:cart},{data:profile}]=await Promise.all([supabase.from('favorites').select('product_id').eq('user_id',userData.user.id),supabase.from('cart_items').select('quantity').eq('user_id',userData.user.id),supabase.from('profiles').select('gender').eq('id',userData.user.id).maybeSingle()]);setBuyerGender(profile?.gender==='male'||profile?.gender==='female'?profile.gender:null);setFavoriteIds((favorites||[]).map(row=>row.product_id));setCartCount((cart||[]).reduce((sum,row)=>sum+row.quantity,0));setPage(0);void loadProducts(true)}
        setAuthOpen(false)
      }
    }catch(e){setMessage(e instanceof Error?e.message:'تعذر إكمال العملية')}
    finally{setAuthBusy(false)}
  }

  const categoryPhoto=(name:string,index:number)=>{
    void index;
    const value=name.toLowerCase();
    const sets:[RegExp,string][]=[
      [/كل|all|متنوع|تسوق/,'All.jpg'],
      [/داخلية.*(ستاتي|نسائي|نساء)|نسائي.*داخلية|women.*underwear/,'Women_Underwear.jpg'],
      [/داخلية.*(رجالي|رجال)|رجالي.*داخلية|men.*underwear/,'Men_Underwear.jpg'],
      [/داخلية.*(أطفال|طفل)|أطفال.*داخلية|kids.*underwear/,'Kids_Underwear.jpg'],
      [/إكسسوارات.*(هواتف|هاتف)|ملحقات.*(هواتف|هاتف)|phone.*accessories/,'Phone_Accessories.jpg'],
      [/هواتف|موبايل|جوال|phones/,'Phones.jpg'],
      [/أجهزة.*العناية الشخصية|أجهزة التجميل|personal care devices/,'Personal_Care_Devices.jpg'],
      [/عطور|عطر|perfumes|fragrances/,'Perfumes.jpg'],
      [/مكياج|تجميل|جمال|beauty|makeup/,'Makeup_Beauty.jpg'],
      [/إلكترون|تقنية|electronics|tech/,'Electronics.jpg'],
      [/أحذية|حذاء|shoe|sneaker/,'Shoes.jpg'],
      [/حقائب|شنط|حقيبة|bag/,'Bags.jpg'],
      [/إكسسوارات|اكسسوارات|accessories/,'Accessories.jpg'],
      [/منزل|مطبخ|أثاث|ديكور|home|kitchen/,'Home.jpg'],
      [/أطفال|طفل|baby|kids/,'Kids.jpg'],
      [/رجالي|رجال|men/,'Men.jpg'],
      [/نسائي|نساء|ستاتي|women/,'Women.jpg']
    ];
    const match=sets.find(([pattern])=>pattern.test(value));
    return '/images/category-backgrounds/'+(match?.[1]||'All.jpg');
  }
  const variantColorHex=(name:string,hex?:string|null)=>hex||({'أسود':'#111111','أبيض':'#f5f2ed','أوف وايت':'#eee9df','عاجي':'#f3ead5','كريمي':'#e8ddc5','رمادي':'#858585','رصاصي':'#55565a','فحمي':'#343434','فضي':'#c0c0c0','أحمر':'#d62828','خمري':'#741b2b','نبيذي':'#722f37','وردي':'#e88eaa','زهري فاتح':'#f4c2d7','مرجاني':'#f08080','برتقالي':'#ed8733','أصفر':'#f0d34e','خردلي':'#c49a24','ذهبي':'#b99a55','أخضر':'#3b8c58','زيتي':'#666b3e','كاكي':'#8b8a62','نعناعي':'#a8d5ba','أزرق':'#2865a6','كحلي':'#182a4b','سماوي':'#78b9d4','أزرق ملكي':'#2447a8','تركواز':'#36a6a6','بنفسجي':'#8052a0','لافندر':'#b7a4d1','بني':'#79513b','شوكولاتة':'#4b2e23','جملي':'#b58b62','بيج':'#c8b99f','بيج فاتح':'#e3d3bd','بيج غامق':'#a68a6a','سكري':'#f4eddc','لون البشرة':'#d5a58c','سالمون':'#fa8072','مشمشي':'#ffbf9b','موف':'#8e789f','ليلكي':'#c8a2c8','جينز':'#4f6f9f','أزرق فاتح':'#8eb8e5','أخضر غامق':'#1f5b3a','بني فاتح':'#a67c52','نحاسي':'#b87333','متعدد الألوان':'#777777','شفاف':'#d8d8d8'} as Record<string,string>)[name]||'#777777'
  const orderStatusLabel=(status:string)=>({placed:'تم استلام الطلب',confirmed:'تم تأكيد الطلب',at_hub:'وصل مركز التجهيز',out_for_delivery:'خرج للتوصيل',delivered:'تم التسليم',cancelled:'ملغي',return_requested:'طلب إرجاع',returned:'تم الإرجاع'} as Record<string,string>)[status]||status
  const applyCoupon=(coupon:Coupon)=>{setAppliedCoupon(coupon);setCouponCardOpen(false);window.scrollTo({top:productsSectionRef.current?.offsetTop||0,behavior:'smooth'})}
  const compareProducts=compareIds.map(id=>compareSnapshots.find(product=>product.id===id)||products.find(product=>product.id===id)).filter((product):product is Product=>Boolean(product))
  useEffect(()=>{if(!supabase||!compareIds.length){const timer=window.setTimeout(()=>setCompareVariantDetails({}),0);return()=>window.clearTimeout(timer)}let alive=true;void supabase.from('product_variants').select('product_id,color,size,option_value').in('product_id',compareIds).then(({data})=>{if(!alive)return;const grouped:Record<string,string[]>={};for(const row of data||[]){const label=[row.color,row.size,row.option_value].filter(Boolean).join(' · ');if(label)(grouped[row.product_id]??=[]).push(label)}setCompareVariantDetails(grouped)});return()=>{alive=false}},[compareIds])
  const storeVisibleProducts=products.filter(product=>!selectedStoreSubcategory?(selectedStoreRoot==='all'||!selectedStoreRoot||product.category_id===selectedStoreRoot||storeCategories.some(category=>category.id===product.category_id&&category.parent_id===selectedStoreRoot)):product.category_id===selectedStoreSubcategory).sort((a,b)=>saleFirst?(Number(Number(b.compare_at_price_jod)>Number(b.price_jod))-Number(Number(a.compare_at_price_jod)>Number(a.price_jod))):0)

  const activeStoreHeroCategory=selectedStoreRoot&&selectedStoreRoot!=='all'?storeCategories.find(category=>category.id===selectedStoreRoot):null
  const storeHeroTheme={image:activeStoreHeroCategory?categoryPhoto(activeStoreHeroCategory.name_ar,0):categoryPhoto('كل المنتجات',0)}
  const homeBackgroundCategory=selectedStoreRoot&&selectedStoreRoot!=='all'?storeCategories.find(category=>category.id===selectedStoreRoot):null
  const homeCategoryBackground=categoryPhoto(homeBackgroundCategory?.name_ar||'كل المنتجات',0)
  return <main className="tb-app" dir="rtl">{welcomeVisible&&<div className="tb-welcome-screen" role="status" aria-label="مرحباً بك في TOOR BE"><ToorGarmentMark/><strong className="tb-welcome-brand">TOOR BE</strong><span className="tb-welcome-caption">STYLE · ELEGANCE · YOU</span></div>}{cartFlyImage&&<div className="tb-cart-fly"><img src={cartFlyImage} alt=""/></div>}
    {(['home','store','trends'] as string[]).includes(activeView)&&<header className={`tb-top ${scrolled?'scrolled':''} ${headerHidden?'is-hidden':''}`}>
      <div className="tb-header-actions">
        <button className="tb-icon tb-header-badged" aria-label="الإشعارات" onClick={openNotificationsPage}><Bell size={19}/>{accountNotifications.some(item=>!item.read_at)&&<i/>}</button>
        <button className="tb-icon" aria-label="المفضلة" onClick={openFavoritesPage}><Heart size={19}/></button>
        <button className="tb-icon" aria-label="البحث" onClick={()=>{setSearchDraft(search);setSearchOpen(true)}}><Search size={20}/></button>
      </div>
      <strong className="tb-brand">TOOR BE</strong>
      <button className="tb-icon" aria-label="الحساب" onClick={openAccount}><UserRound size={20}/></button>
    </header>}
    {(['home','store','trends'] as string[]).includes(activeView)&&!currentUserId&&<button type="button" className="tb-guest-banner" onClick={()=>{setAuthMode('signin');setAuthOpen(true);setMessage('')}}><span>سجّل دخولك أو أنشئ حساباً للاستمتاع بمزايا TOOR BE</span><ArrowRight size={17}/></button>}
    <div className="tb-content">
      {activeView==='home'&&<>
      <section className="tb-section tb-media-section">
        <div className="tb-banner">
          {banners[bannerIndex]?.image_url&&<a href={banners[bannerIndex].link_url||'#'}><img src={banners[bannerIndex].image_url} alt={banners[bannerIndex].title||'إعلان'} loading="eager" fetchPriority="high" decoding="async"/></a>}
          {!banners.length&&<div className="tb-video-empty"><Megaphone size={30}/><span>مساحة إعلانات الصور</span><small>تظهر هنا الحملات التي تضيفها الإدارة</small></div>}
          {banners.length>1&&<div className="tb-dots">{banners.map((item,i)=><button key={item.id} className={`tb-dot ${i===bannerIndex?'active':''}`} onClick={()=>setBannerIndex(i)} aria-label={`الإعلان ${i+1}`}/>)}</div>}
          {activeCoupons.length>0&&!giftDismissed&&<><button type="button" className="tb-coupon-gift" aria-label="لديك هدية هنا" onPointerDown={()=>{suppressGiftClick.current=false;giftLongPressTimer.current=window.setTimeout(()=>{suppressGiftClick.current=true;setGiftDismissed(true);setGiftHintVisible(false);try{window.localStorage.setItem('toorbe-gift-dismissed','1')}catch{}},650)}} onPointerUp={()=>{if(giftLongPressTimer.current!==undefined)window.clearTimeout(giftLongPressTimer.current)}} onPointerLeave={()=>{if(giftLongPressTimer.current!==undefined)window.clearTimeout(giftLongPressTimer.current)}} onPointerCancel={()=>{if(giftLongPressTimer.current!==undefined)window.clearTimeout(giftLongPressTimer.current)}} onClick={()=>{if(suppressGiftClick.current){suppressGiftClick.current=false;return}setCouponCardOpen(true)}}>🎁</button>{giftHintVisible&&<span className="tb-gift-hint" aria-live="polite">لديك هدية</span>}</>}
        </div>
      </section>

      <section className="tb-section tb-home-category-section" aria-label="الأقسام والفئات" style={{backgroundImage:`linear-gradient(180deg,rgba(8,8,8,.36) 0%,rgba(8,8,8,.52) 58%,#080808 100%),url("${homeCategoryBackground}")`}}>
        {storeCategoriesLoading?<p className="tb-store-loading">جارٍ تحميل الأقسام...</p>:<>
          <div className="tb-store-main-grid tb-home-main-grid">
            <button type="button" className={'tb-store-main-category'+(selectedStoreRoot==='all'?' selected':'')} onClick={()=>{setSelectedStoreRoot('all');setSelectedStoreSubcategory(null)}}><span className="tb-store-category-image tb-store-all-icon"><img src={categoryPhoto('كل المنتجات',0)} alt="كل المنتجات" loading="lazy" decoding="async"/></span><strong>الكل</strong></button>
            {storeCategories.filter(category=>!category.parent_id).slice().sort((a,b)=>a.sort_order-b.sort_order||(categoryRanking[b.id]??0)-(categoryRanking[a.id]??0)).map((category,index)=><button type="button" key={category.id} className={'tb-store-main-category'+(selectedStoreRoot===category.id?' selected':'')} onClick={()=>{setSelectedStoreRoot(category.id);setSelectedStoreSubcategory(null);setSaleFirst(false)}}><span className="tb-store-category-image"><img src={categoryPhoto(category.name_ar,index)} alt={category.name_ar} loading="lazy" decoding="async"/></span><strong>{category.name_ar}</strong></button>)}
          </div>
          {selectedStoreRoot!=='all'&&storeCategories.some(category=>category.parent_id===selectedStoreRoot)&&<div className="tb-store-subcategories tb-home-subcategories"><div className="tb-store-subcategory-strip"><button type="button" className={!selectedStoreSubcategory?'selected':''} onClick={()=>setSelectedStoreSubcategory(null)}>كل فئات القسم</button>{storeCategories.filter(category=>category.parent_id===selectedStoreRoot).map(category=><button type="button" key={category.id} className={selectedStoreSubcategory===category.id?'selected':''} onClick={()=>{setSelectedStoreSubcategory(category.id);setPage(0);setProducts([]);window.scrollTo({top:0,behavior:'smooth'})}}>{category.name_ar}</button>)}</div></div>}
        </>}

      </section>

      <section className="tb-section" ref={productsSectionRef}>
        {appliedCoupon&&<div className="tb-applied-coupon"><Gift size={15}/><span>تم تفعيل الكوبون {appliedCoupon.code} · {appliedCoupon.discount_type==='percent'?`${Number(appliedCoupon.discount_value)}% خصم`:`${Number(appliedCoupon.discount_value).toFixed(2)} د.أ خصم`}</span><button onClick={()=>setAppliedCoupon(null)}>إلغاء</button></div>}
        <div className="tb-grid">
          {products.map(product=>{const sale=Number(product.compare_at_price_jod)>Number(product.price_jod);const image=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';return <article className="tb-product" key={product.id} onClick={()=>openProduct(product)}><div className="tb-product-visual">{image?<img className="tb-product-image" src={responsiveProductImage(image,480)} srcSet={`${responsiveProductImage(image,240)} 240w, ${responsiveProductImage(image,480)} 480w, ${responsiveProductImage(image,720)} 720w`} sizes="(max-width: 600px) 46vw, 260px" alt={product.name} loading="lazy" decoding="async" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src=image;event.currentTarget.removeAttribute("srcset")}}/>:<div className="tb-product-no-image">TOOR BE</div>}{sale&&<span className="tb-sale-badge">خصم</span>}<div className="tb-product-card-actions"><button className={'tb-card-action tb-favorite-action '+(favoriteIds.includes(product.id)?'is-favorite':'')} aria-label="إضافة للمفضلة" onClick={e=>{e.stopPropagation();void toggleFavorite(product.id)}}><Heart size={17} fill={favoriteIds.includes(product.id)?'currentColor':'none'}/></button><button className="tb-card-action tb-add-action" aria-label="اختيار خيارات المنتج" onClick={e=>{e.stopPropagation();openProduct(product)}}><ShoppingBag size={16} strokeWidth={1.8}/></button></div></div><div className="tb-product-info"><div className="tb-product-name">{product.name}</div><div className="tb-card-stock">المتبقي: {product.stock_quantity} قطعة</div><div className={'tb-product-price '+(sale?'tb-sale-price':'')}>{Number(product.price_jod).toFixed(2)} د.أ</div>{sale&&<div className="tb-old-price"><s>{Number(product.compare_at_price_jod).toFixed(2)} د.أ</s></div>}</div><button type="button" className="tb-card-reviews" aria-label="عرض جميع تعليقات المنتج" onClick={e=>{e.stopPropagation();void openCardReviews(product)}}><span className="tb-card-review-summary"><b>★ {(cardReviewCounts[product.id]??(cardReviews[product.id]||[]).length)}</b><span>{(cardReviews[product.id]||[])[0]?.profiles?.full_name||'مشتري TOOR BE'} · {(cardReviews[product.id]||[])[0]?.review_text||'لا توجد تعليقات بعد'}</span></span><small>{(cardReviewCounts[product.id]??(cardReviews[product.id]||[]).length)} تعليق · عرض الكل</small></button></article>})}
        </div>
        {loading&&<div className="tb-load"><LoaderCircle className="tb-spin"/> جارٍ تحميل المزيد...</div>}
        {!loading&&products.length===0&&<div className="tb-empty">لا توجد منتجات منشورة حالياً.</div>}
        {!hasMore&&products.length>0&&<div className="tb-empty">وصلت إلى نهاية المنتجات المتاحة حالياً.</div>}
        <div ref={sentinel} style={{height:2}}/>
      </section>
      {message&&!authOpen&&<p className="tb-muted">{message}</p>}
      </>}
      {activeView==='store'&&<section className="tb-store-page" dir="rtl">
        <div className="tb-store-hero-backdrop" aria-hidden="true" style={{backgroundImage:`linear-gradient(180deg,rgba(8,8,8,.18) 0%,rgba(8,8,8,.3) 45%,rgba(8,8,8,.72) 78%,#080808 100%),url("${storeHeroTheme.image}")`}}/>
        <header className="tb-store-heading" aria-label="المتجر"></header>
        <section className="tb-store-categories">{storeCategoriesLoading?<p className="tb-store-loading">جارٍ تحميل الأقسام...</p>:<div className="tb-store-main-grid"><button type="button" className={'tb-store-main-category'+(selectedStoreRoot==='all'?' selected':'')} onClick={()=>{setSelectedStoreRoot('all');setSelectedStoreSubcategory(null)}}><span className="tb-store-category-image tb-store-all-icon"><img src={categoryPhoto('كل المنتجات',0)} alt="كل المنتجات" loading="lazy" decoding="async"/></span><strong>الكل</strong></button>{storeCategories.filter(category=>!category.parent_id).slice().sort((a,b)=>a.sort_order-b.sort_order||(categoryRanking[b.id]??0)-(categoryRanking[a.id]??0)).map((category,index)=>{const fallback=categoryPhoto(category.name_ar,index);return <button type="button" key={category.id} className={'tb-store-main-category'+(selectedStoreRoot===category.id?' selected':'')} onClick={()=>{setSelectedStoreRoot(category.id);setSelectedStoreSubcategory(null);setSaleFirst(false)}}><span className="tb-store-category-image"><img src={fallback} alt={category.name_ar} loading="lazy" decoding="async"/></span><strong>{category.name_ar}</strong></button>})}</div>}</section>
        {selectedStoreRoot&&storeCategories.some(category=>category.parent_id===selectedStoreRoot)&&<section className="tb-store-subcategories"><div className="tb-store-subcategory-strip"><button type="button" className={!selectedStoreSubcategory?'selected':''} onClick={()=>setSelectedStoreSubcategory(null)}>الكل</button>{storeCategories.filter(category=>category.parent_id===selectedStoreRoot).map(category=><button type="button" key={category.id} className={selectedStoreSubcategory===category.id?'selected':''} onClick={()=>setSelectedStoreSubcategory(category.id)}>{category.name_ar}</button>)}</div></section>}
        <section className="tb-store-products">
        
          <div className="tb-store-product-grid">{storeVisibleProducts.map(product=>{const image=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';const sale=Number(product.compare_at_price_jod)>Number(product.price_jod);return <article className="tb-store-product" key={product.id} onClick={()=>openProduct(product)}><div className="tb-store-product-image">{image?<img src={responsiveProductImage(image,320)} srcSet={`${responsiveProductImage(image,160)} 160w, ${responsiveProductImage(image,320)} 320w, ${responsiveProductImage(image,480)} 480w`} sizes="24vw" alt={product.name} loading="lazy" decoding="async" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src=image;event.currentTarget.removeAttribute("srcset")}}/>:<span>TOOR BE</span>}{sale&&<span className="tb-sale-badge">خصم</span>}<div className="tb-product-card-actions"><button type="button" className={'tb-card-action tb-favorite-action '+(favoriteIds.includes(product.id)?'is-favorite':'')} aria-label="إضافة للمفضلة" onClick={event=>{event.stopPropagation();void toggleFavorite(product.id)}}><Heart size={14} fill={favoriteIds.includes(product.id)?'currentColor':'none'}/></button><button type="button" className="tb-card-action tb-add-action" aria-label="اختيار خيارات المنتج" onClick={event=>{event.stopPropagation();openProduct(product)}}><ShoppingBag size={15} strokeWidth={1.8}/></button></div></div><strong>{product.name}</strong><b>{Number(product.price_jod).toFixed(2)} د.أ</b><button type="button" className="tb-card-reviews tb-store-card-reviews" onClick={event=>{event.stopPropagation();void openCardReviews(product)}} aria-label="عرض تعليقات المنتج"><span className="tb-card-review-summary"><b>★ {(cardReviewCounts[product.id]??(cardReviews[product.id]||[]).length)}</b><span>{(cardReviews[product.id]||[])[0]?.profiles?.full_name||'مشتري TOOR BE'} · {(cardReviews[product.id]||[])[0]?.review_text||'لا توجد تعليقات بعد'}</span></span><small>{(cardReviewCounts[product.id]??(cardReviews[product.id]||[]).length)} تعليق · عرض الكل</small></button></article>})}</div>
          {loading&&<div className="tb-load"><LoaderCircle className="tb-spin"/> جارٍ تحميل المزيد...</div>}{!loading&&products.length===0&&<div className="tb-empty">لا توجد منتجات منشورة حالياً.</div>}{!loading&&products.length>0&&selectedStoreRoot&&products.every(product=>selectedStoreSubcategory?product.category_id!==selectedStoreSubcategory:(product.category_id!==selectedStoreRoot&&!storeCategories.some(category=>category.id===product.category_id&&category.parent_id===selectedStoreRoot)))&&<div className="tb-empty">لا توجد منتجات ظاهرة في هذا القسم ضمن النتائج المحملة.</div>}<div ref={sentinel} style={{height:2}}/>
        </section>
      </section>}
    </div>

    {(['home','store','trends'] as string[]).includes(activeView)&&<nav className="tb-bottom" aria-label="التنقل الرئيسي">
      <button className={activeView==="home"?"active":""} onClick={()=>setActiveView("home")}><Home/><span>الرئيسية</span></button>
      <button className={activeView==='store'?'active':''} onClick={()=>{setSelectedStoreRoot(null);setSelectedStoreSubcategory(null);setActiveView('store');window.scrollTo({top:0,behavior:'instant'})}}><Store/><span>المتجر</span></button>
      <button className={activeView==="trends"?"active":""} onClick={()=>setActiveView("trends")}><Flame className="tb-trends-flame"/><span>TRENDS</span></button>
      <button className={activeView==="cart"?"active":""} onClick={()=>setActiveView("cart")}><ShoppingBag/><span>السلة</span>{cartCount>0&&<small className="tb-cart-count">{cartCount}</small>}</button>
      <button className={activeView==='account'?'active':''} onClick={openAccount}><UserRound/><span>أنا</span></button>
    </nav>}

    {activeView==='trends'&&<section className="tb-trends-page" dir="rtl">
      <header className="tb-trends-header"><button type="button" onClick={()=>setActiveView('home')} aria-label="إغلاق"><X size={19}/></button></header>
      {trendsLoading?<div className="tb-trends-empty">جارٍ تحميل بيانات المبيعات والتقييمات...</div>:trendGroups.length===0?<div className="tb-trends-empty">لا توجد بيانات مبيعات وتقييمات كافية لعرض الترند حالياً.</div>:trendGroups.map(group=><section className="tb-trends-group" key={group.id}>
        <header><div><h2>{group.name}</h2><small>منتجات من الفئة نفسها · {group.products.reduce((sum,item)=>sum+item.sales,0)} عملية طلب</small></div><div className="tb-trends-group-metrics"><span>{group.products.reduce((sum,item)=>sum+item.reviewCount,0)} تقييم</span><strong>↗ {Math.round(group.products.reduce((sum,item)=>sum+item.ratingPercent*item.reviewCount,0)/Math.max(1,group.products.reduce((sum,item)=>sum+item.reviewCount,0)))}%</strong></div></header>
        <div className="tb-trends-products">{group.products.map(product=>{const image=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';const sale=Number(product.compare_at_price_jod)>Number(product.price_jod);return <article className="tb-trends-product" key={product.id} onClick={()=>openProduct(product)}><span className="tb-trends-product-image">{image?<img src={image} alt={product.name} loading="lazy" decoding="async"/>:<span>TOOR BE</span>}{sale&&<span className="tb-sale-badge">خصم</span>}</span><div className="tb-trends-card-actions"><button type="button" aria-label="إضافة للمفضلة" onClick={event=>{event.stopPropagation();void toggleFavorite(product.id)}}><Heart size={14} fill={favoriteIds.includes(product.id)?'currentColor':'none'}/></button><button type="button" aria-label="اختيار المنتج" onClick={event=>{event.stopPropagation();openProduct(product)}}><ShoppingBag size={15} strokeWidth={1.8}/></button></div><strong>{product.name}</strong><b>{Number(product.price_jod).toFixed(2)} د.أ</b><span className="tb-trends-product-metrics"><span>★ {product.reviewCount} تقييم</span><span className="tb-trends-up">↗ {product.ratingPercent}%</span></span><small>{product.sales} عملية بيع</small></article>})}</div>
        <div className="tb-trends-comments"><div className="tb-trends-comments-title"><strong>تعليقات المشترين</strong><span>تتابع تلقائي ↑</span></div>{group.products.some(product=>product.comments.length>0)?<div className="tb-trends-comments-window"><div className="tb-trends-comments-track">{[0,1].flatMap(copy=>group.products.flatMap(product=>product.comments.map(comment=><article key={copy+'-'+comment.id}><span>★ {comment.rating}/5</span><strong>{comment.profiles?.full_name||'مشتري TOOR BE'}</strong><small>{product.name}</small><p>{comment.review_text||'تقييم من المشتري'}</p></article>)))}</div></div>:<p className="tb-trends-no-comments">ستظهر التعليقات المعتمدة هنا عند توفرها.</p>}</div>
      </section>)}
    </section>}
    {activeView==='cart'&&<section className="tb-cart-page" dir="rtl">
      <header className="tb-cart-header"><button type="button" className="tb-cart-close" onClick={()=>{if(orderConfirmation){setOrderConfirmation(null);setCheckoutOpen(false);setActiveView('home')}else if(checkoutOpen)setCheckoutOpen(false);else setActiveView('home')}} aria-label="رجوع"><X size={19}/></button></header>
      {orderConfirmation?<div className="tb-order-success"><div className="tb-order-success-icon" aria-label="تم تأكيد الطلب"><svg viewBox="0 0 48 48" role="img" aria-hidden="true"><path d="M10 25.5 20 35 38 14"/></svg></div><h2>شكراً لطلبك من TOOR BE</h2><p>تم استلام طلبك بنجاح، وسيتم التواصل معك لتجهيز التوصيل.</p><div className="tb-order-number"><span>رقم الطلب</span><strong>{orderConfirmation.order_number}</strong></div><div className="tb-order-number"><span>رمز استلام الطلب</span><strong>{orderConfirmation.delivery_otp}</strong></div>{!orderConfirmation.otp_saved&&<p className="tb-order-otp-save-warning">تعذر حفظ الرمز في تفاصيل الطلب. احتفظ به حتى تسليم الشحنة.</p>}<div className="tb-order-number"><span>رسوم التوصيل</span><strong>{orderConfirmation.delivery_fee_jod.toFixed(2)} د.أ</strong></div><div className="tb-order-total"><span>الإجمالي عند الاستلام</span><strong>{orderConfirmation.total_jod.toFixed(2)} د.أ</strong></div><button type="button" className="tb-cart-checkout" onClick={()=>{setOrderConfirmation(null);setActiveView('home')}}>العودة للرئيسية</button></div>:checkoutOpen?<div className="tb-checkout-content">
        <section className="tb-checkout-section"><h2>عنوان التوصيل</h2>{addressesLoading?<p>جارٍ تحميل العناوين...</p>:addresses.length>0&&<div className="tb-address-list">{addresses.map(address=><div className="tb-address-row" key={address.id}><button type="button" className={'tb-address-option'+(selectedAddressId===address.id?' selected':'')} onClick={()=>{setSelectedAddressId(address.id);setNewAddressOpen(false)}}><span className="tb-address-radio">{selectedAddressId===address.id?'✓':''}</span><span><strong>{address.label} · {address.recipient_name}</strong><small>{address.city}، {address.area}، {address.street}{address.building?'، '+address.building:''}</small><small>{address.phone}</small><small>{address.latitude!=null&&address.longitude!=null?'✓ الموقع مثبت للمندوب':'لم يتم تثبيت موقع GPS'}</small></span></button>{address.latitude!=null&&address.longitude!=null&&<a className="tb-address-map-link" href={`https://www.google.com/maps/search/?api=1&query=${address.latitude},${address.longitude}`} target="_blank" rel="noreferrer">فتح الموقع على خرائط Google</a>}</div>)}</div>}
          <button type="button" className="tb-add-address-toggle" onClick={()=>setNewAddressOpen(value=>!value)}>{newAddressOpen?'إخفاء نموذج العنوان':'＋ إضافة عنوان جديد'}</button>
          {newAddressOpen&&<div className="tb-address-form"><div className="tb-address-fields"><input placeholder="اسم المستلم" value={addressDraft.recipient_name} onChange={e=>setAddressDraft(v=>({...v,recipient_name:e.target.value}))}/><input placeholder="رقم الهاتف" inputMode="tel" value={addressDraft.phone} onChange={e=>setAddressDraft(v=>({...v,phone:e.target.value}))}/><input placeholder="المدينة" value={addressDraft.city} onChange={e=>setAddressDraft(v=>({...v,city:e.target.value}))}/><input placeholder="المنطقة / الحي" value={addressDraft.area} onChange={e=>setAddressDraft(v=>({...v,area:e.target.value}))}/><input placeholder="الشارع" value={addressDraft.street} onChange={e=>setAddressDraft(v=>({...v,street:e.target.value}))}/><input placeholder="المبنى (اختياري)" value={addressDraft.building} onChange={e=>setAddressDraft(v=>({...v,building:e.target.value}))}/><input placeholder="اسم العنوان: المنزل / العمل" value={addressDraft.label} onChange={e=>setAddressDraft(v=>({...v,label:e.target.value}))}/></div><button type="button" className="tb-address-locate" disabled={locatingAddress} onClick={locateAddress}>{locatingAddress?'جارٍ تحديد موقع الهاتف...':'⌖ تحديد موقعي على خرائط Google'}</button>{addressDraft.latitude!=null&&addressDraft.longitude!=null&&<div className="tb-address-location-saved"><span>✓ تم تثبيت موقع التوصيل</span><a href={`https://www.google.com/maps/search/?api=1&query=${addressDraft.latitude},${addressDraft.longitude}`} target="_blank" rel="noreferrer">معاينة على الخريطة</a></div>}<textarea placeholder="ملاحظات للمندوب (اختياري)" value={addressDraft.notes} onChange={e=>setAddressDraft(v=>({...v,notes:e.target.value}))}/><button type="button" className="tb-cart-checkout" disabled={savingAddress} onClick={()=>void saveNewAddress()}>{savingAddress?'جارٍ حفظ العنوان...':'حفظ العنوان'}</button></div>}
          {addressStep&&selectedAddressId&&<button type="button" className="tb-cart-checkout tb-address-continue" onClick={()=>setAddressStep(false)}>متابعة إلى تفاصيل الطلب <ArrowRight size={16}/></button>}
        </section>
        {!addressStep&&<><section className="tb-checkout-section"><h2>طريقة التوصيل</h2><div className="tb-delivery-options"><button type="button" className={deliverySpeed==='standard'?'selected':''} onClick={()=>setDeliverySpeed('standard')}><strong>توصيل عادي</strong><small>خلال {deliveryPricing.standard_business_days} أيام عمل</small><b>{freeShippingEligible?'مجاني':deliveryPricing.standard_fee_jod.toFixed(2)+' د.أ'}</b></button><button type="button" className={deliverySpeed==='express'?'selected':''} onClick={()=>setDeliverySpeed('express')}><strong>توصيل سريع</strong><small>خلال {deliveryPricing.express_business_days} يوم عمل</small><b>{freeShippingEligible?'مجاني':deliveryPricing.express_fee_jod.toFixed(2)+' د.أ'}</b></button></div>{freeShippingEligible&&<p className="tb-free-shipping-note">تهانينا! حصلت على توصيل مجاني لهذا الطلب.</p>}</section>
        <section className="tb-checkout-section"><h2>كوبون الخصم</h2><div className="tb-coupon-entry"><input placeholder="أدخل كود الخصم" value={couponCode} onChange={e=>{setCouponCode(e.target.value.toUpperCase());setCouponDiscount(0);setCouponMessage('')}}/><button type="button" disabled={couponBusy||!couponCode.trim()} onClick={()=>void previewCartCoupon()}>{couponBusy?'...':'تطبيق'}</button></div>{couponMessage&&<p className={couponDiscount>0?'tb-coupon-valid':'tb-coupon-error'}>{couponMessage}</p>}{couponDiscount>0&&<p className="tb-coupon-valid">قيمة الخصم: {couponDiscount.toFixed(2)} د.أ</p>}</section>
        <section className="tb-checkout-section"><h2>الدفع</h2><div className="tb-cod-choice"><span>الدفع نقداً عند الاستلام</span><strong>مفعّل</strong></div><textarea placeholder="ملاحظات إضافية للطلب (اختياري)" value={buyerNote} onChange={e=>setBuyerNote(e.target.value)}/></section>
        <section className="tb-cart-summary"><h2>ملخص الطلب</h2><div><span>مجموع المنتجات</span><strong>{cartSubtotal.toFixed(2)} د.أ</strong></div><div><span>الخصم</span><strong>− {couponDiscount.toFixed(2)} د.أ</strong></div><div><span>التوصيل</span><strong>{currentDeliveryFee.toFixed(2)} د.أ</strong></div><div className="tb-cart-total"><span>الإجمالي</span><strong>{cartTotal.toFixed(2)} د.أ</strong></div><button type="button" className="tb-cart-checkout" disabled={placingOrder||!selectedAddressId||!cartLines.length||newAddressOpen} onClick={()=>void placeCartOrder()}>{placingOrder?'جارٍ تأكيد الطلب...':'تأكيد الطلب'}</button><p className="tb-checkout-secure-note">لن يتم خصم أي مبلغ الآن — الدفع نقداً عند الاستلام.</p></section></>}
      </div>:<div className="tb-cart-content">
        {cartLoading?<div className="tb-cart-empty">جارٍ تحميل سلتك...</div>:!currentUserId?<div className="tb-cart-empty"><ShoppingBag size={34}/><strong>سجّل الدخول لعرض سلتك</strong><button type="button" onClick={()=>{setActiveView('home');setAuthOpen(true)}}>تسجيل الدخول</button></div>:cartLines.length===0?<div className="tb-cart-empty"><ShoppingBag size={38}/><strong>سلتك فارغة حالياً</strong><span>اكتشف المنتجات وأضف ما يعجبك إلى سلتك.</span><button type="button" onClick={()=>setActiveView('store')}>ابدأ التسوق</button></div>:<>
          <div className="tb-cart-topline"><strong>منتجاتك</strong><span>{cartLines.length} منتجات</span></div>
          <div className="tb-cart-list">{cartLines.map(line=>{const product=line.product;const image=line.variant?.image_url||product?.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product?.image_url;return <article className="tb-cart-item" key={line.id}>
            <div className="tb-cart-thumb">{image?<img src={image} alt={product?.name||'منتج'} loading="lazy" decoding="async"/>:<span>TOOR BE</span>}</div>
            <div className="tb-cart-item-info"><strong>{product?.name||'منتج غير متاح'}</strong>{line.variant&&<small>{[line.variant.color,line.variant.size,line.variant.option_value].filter(Boolean).join(' · ')}</small>}<small>{product?Number(line.variant?.price_override_jod??product.price_jod).toFixed(2)+' د.أ':'تعذر تحميل تفاصيل المنتج'}</small><div className="tb-cart-quantity"><button type="button" onClick={()=>void changeCartQuantity(line,-1)} disabled={line.quantity<=1}>−</button><b>{line.quantity}</b><button type="button" onClick={()=>void changeCartQuantity(line,1)} disabled={!product||line.quantity>=(line.variant?.stock_quantity??product.stock_quantity)}>+</button></div></div>
            <div className="tb-cart-item-side"><button type="button" className="tb-cart-remove" onClick={()=>void removeCartLine(line)} aria-label="حذف المنتج"><X size={16}/></button><strong>{product?Number((line.variant?.price_override_jod??product.price_jod)*line.quantity).toFixed(2)+' د.أ':'—'}</strong></div>
          </article>})}</div>
          <section className="tb-cart-summary"><h2>ملخص الطلب</h2><div><span>مجموع المنتجات</span><strong>{cartSubtotal.toFixed(2)} د.أ</strong></div><div><span>الشحن</span><small>يُحسب عند اختيار التوصيل</small></div><div className="tb-cart-total"><span>الإجمالي المبدئي</span><strong>{cartSubtotal.toFixed(2)} د.أ</strong></div><button type="button" className="tb-cart-checkout" onClick={()=>void openCheckout()}>متابعة إلى إتمام الطلب</button><button type="button" className="tb-cart-continue" onClick={()=>setActiveView('home')}>متابعة التسوق</button></section>
        </>}
      </div>}
    </section>}

    {activeView==='dashboard'&&supabase&&currentUserId&&accountProfile&&['admin','merchant','courier'].includes(accountProfile.role)&&<Suspense fallback={<div className="tb-load">جارٍ تحميل لوحة التحكم...</div>}><RoleDashboard client={supabase} userId={currentUserId} role={accountProfile.role as 'admin'|'merchant'|'courier'} onClose={()=>setActiveView('account')} onOpenStore={openStoreFromAd}/></Suspense>}
    {activeView==='account-settings'&&<section className="tb-account-page tb-account-settings-page" dir="rtl"><header className="tb-account-header"><div><small>TOOR BE</small><h1>إعدادات الحساب</h1></div><button type="button" onClick={()=>setActiveView('account')} aria-label="رجوع"><X size={19}/></button></header>{accountLoading?<div className="tb-account-empty">جارٍ تحميل بيانات الحساب...</div>:<div className="tb-account-panel"><h2>البيانات الشخصية</h2><div className="tb-profile-edit-grid">
<label>الاسم الكامل<input value={profileDraft.full_name} onChange={e=>setProfileDraft(v=>({...v,full_name:e.target.value}))} placeholder="الاسم الكامل"/></label>
<label>رقم الهاتف<input value={profileDraft.phone} onChange={e=>setProfileDraft(v=>({...v,phone:e.target.value}))} inputMode="tel" placeholder="رقم الهاتف"/></label>
<label>البريد الإلكتروني<input value={profileDraft.email} onChange={e=>setProfileDraft(v=>({...v,email:e.target.value}))} type="email" placeholder="البريد الإلكتروني"/></label>
<label className="tb-gender-field">الجنس<select className="tb-gender-select" value={accountProfile?.gender||''} onChange={e=>{const gender=e.target.value as 'male'|'female'|'';setSignupGender(gender);setAccountProfile(old=>old?{...old,gender:gender||null}:old);setBuyerGender(gender||null)}}><option value="">غير محدد</option><option value="male">ذكر</option><option value="female">أنثى</option></select></label>
<label>الدولة<input value={profileDraft.country} onChange={e=>setProfileDraft(v=>({...v,country:e.target.value}))} placeholder="الدولة"/></label>
<label>المدينة<input value={profileDraft.city} onChange={e=>setProfileDraft(v=>({...v,city:e.target.value}))} placeholder="المدينة"/></label>
<label className="tb-profile-edit-wide tb-avatar-upload-field">الصورة الشخصية{profileDraft.avatar_url&&<img className="tb-avatar-preview" src={profileDraft.avatar_url} alt="الصورة الشخصية الحالية" loading="lazy" decoding="async"/>}<input type="file" accept="image/*" onChange={event=>setAvatarFile(event.target.files?.[0]||null)}/><small>{avatarFile?`الصورة المختارة: ${avatarFile.name}`:'اختر صورة مباشرة من الهاتف (حتى 5 ميجابايت)'}</small></label>
</div>
{accountProfile?.role==='merchant'&&(accountStore||merchantApplication)&&<section className="tb-role-profile"><h3>بيانات المتجر</h3><div className="tb-profile-edit-grid">
<label>اسم المتجر<input value={merchantDraft.name} onChange={e=>setMerchantDraft(v=>({...v,name:e.target.value}))}/></label>
<label>هاتف المتجر<input value={merchantDraft.contact_phone} onChange={e=>setMerchantDraft(v=>({...v,contact_phone:e.target.value}))} inputMode="tel"/></label>
<label>هاتف بديل<input value={merchantDraft.alternate_phone} onChange={e=>setMerchantDraft(v=>({...v,alternate_phone:e.target.value}))} inputMode="tel"/></label>
<label>المدينة<input value={merchantDraft.city} onChange={e=>setMerchantDraft(v=>({...v,city:e.target.value}))}/></label>
<label className="tb-profile-edit-wide">العنوان<input value={merchantDraft.address} onChange={e=>setMerchantDraft(v=>({...v,address:e.target.value}))}/></label>
<label className="tb-profile-edit-wide">وصف النشاط<textarea value={merchantDraft.description} onChange={e=>setMerchantDraft(v=>({...v,description:e.target.value}))} rows={3}/></label>
{accountStore&&<div className="tb-profile-edit-wide tb-merchant-logo-upload"><strong>شعار المتجر</strong><div className="tb-merchant-logo-current">{merchantDraft.logo_url?<img src={merchantDraft.logo_url} alt="شعار المتجر الحالي" loading="lazy" decoding="async"/>:<span>TOOR BE</span>}</div><label className="tb-merchant-logo-picker">اختيار صورة من الهاتف<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setMerchantLogoFile(e.target.files?.[0]||null)}/></label><small>{merchantLogoFile?merchantLogoFile.name:'JPG أو PNG أو WEBP · حتى 5 ميجابايت'}</small></div>}
</div><small className="tb-profile-note">حالة المتجر: {accountStore?.status||merchantApplication?.status||'غير محددة'} · لا يمكن تعديل حالة الاعتماد أو نسبة العمولة من هنا.</small></section>}
{accountProfile?.role==='courier'&&courierApplication&&<section className="tb-role-profile"><h3>بيانات المندوب والمركبة</h3><div className="tb-profile-edit-grid">
<label>هاتف بديل<input value={courierDraft.alternate_phone} onChange={e=>setCourierDraft(v=>({...v,alternate_phone:e.target.value}))} inputMode="tel"/></label>
<label>المدينة<input value={courierDraft.city} onChange={e=>setCourierDraft(v=>({...v,city:e.target.value}))}/></label>
<label>نوع المركبة<input value={courierDraft.vehicle_type} onChange={e=>setCourierDraft(v=>({...v,vehicle_type:e.target.value}))}/></label>
<label>رقم لوحة المركبة<input value={courierDraft.vehicle_plate} onChange={e=>setCourierDraft(v=>({...v,vehicle_plate:e.target.value}))}/></label>
</div><small className="tb-profile-note">حالة طلب المندوب: {courierApplication.status}. مستندات الترخيص والتسجيل وحالة المراجعة للعرض فقط ولا يمكن تغييرها من الملف الشخصي.</small></section>}
<button type="button" className="tb-profile-save" disabled={profileSaving} onClick={()=>void saveAccountProfile()}>{profileSaving?'جارٍ حفظ البيانات...':'حفظ التعديلات'}</button>
<div className="tb-account-detail"><span>نوع الحساب</span><strong>{accountProfile?.role==='admin'?'إدارة':accountProfile?.role==='merchant'?'تاجر':accountProfile?.role==='courier'?'مندوب':'مشتري'}</strong></div>
<button type="button" className="tb-account-delete-button" onClick={()=>{setAccountDeleteError('');setAccountDeleteConfirm(true)}}>حذف الحساب نهائياً</button>
{accountDeleteConfirm&&<div className="tb-account-delete-backdrop" onClick={()=>{if(!accountDeleteBusy)setAccountDeleteConfirm(false)}}><section className="tb-account-delete-dialog" role="dialog" aria-modal="true" aria-labelledby="tb-delete-account-title"><h2 id='tb-delete-account-title'>تأكيد حذف الحساب</h2><p>سيتم تسجيل خروجك وحذف حساب الدخول والبيانات الشخصية التابعة له. قد يتعذر الحذف إذا كانت هناك طلبات أو سجلات مالية أو متجر مرتبط بالحساب.</p>{accountDeleteError&&<small className="tb-account-delete-error">{accountDeleteError}</small>}<div><button type="button" disabled={accountDeleteBusy} onClick={()=>void deleteAccount()}>{accountDeleteBusy?'جارٍ حذف الحساب...':'تأكيد الحذف النهائي'}</button><button type="button" disabled={accountDeleteBusy} onClick={()=>setAccountDeleteConfirm(false)}>إلغاء</button></div></section></div>}
</div>}</section>}
     {activeView==='terms'&&<section className="tb-account-page tb-terms-page" dir="rtl"><header className="tb-account-header"><div><small>TOOR BE</small><h1>الشروط والسياسات</h1></div><button type="button" onClick={()=>setActiveView('account')} aria-label="رجوع"><X size={19}/></button></header><div className="tb-terms-content">
<section><h2>1. استخدام المنصة</h2><p>باستخدام TOOR BE أو إنشاء حساب، فإنك توافق على الالتزام بهذه الشروط. يجب تقديم معلومات صحيحة والمحافظة على سرية بيانات الدخول وعدم استخدام المنصة لأي نشاط مخالف للقانون.</p></section>
<section><h2>2. الحسابات والبيانات</h2><p>كل مستخدم مسؤول عن نشاط حسابه. حدّث بيانات الاتصال والعناوين من إعدادات الحساب، وأبلغ الدعم عند الاشتباه في استخدام غير مصرح به. قد تتطلب بعض التعديلات مراجعة الإدارة.</p></section>
<section><h2>3. الطلبات والدفع والتوصيل</h2><p>تعرض الأسعار بالدينار الأردني، ويكون الدفع عند الاستلام وفق الوسيلة المتاحة عند إتمام الطلب. تظهر رسوم ومدة التوصيل قبل تأكيد الطلب وقد تختلف حسب الخيار والعروض السارية.</p></section>
<section><h2>4. فحص المنتجات والاستلام</h2><p>يرجى فحص المنتج عند التسليم وقبل مغادرة المندوب، وإبلاغ المندوب أو الدعم فوراً عن أي اختلاف أو تلف ظاهر. لا تنتقص هذه الفقرة من الحقوق الإلزامية التي يقررها القانون.</p></section>
<section><h2>5. التجار والمنتجات</h2><p>التاجر مسؤول عن صحة وصف المنتجات وأسعارها ومخزونها وجودتها والالتزام بالأنظمة المعمول بها. تخضع المتاجر للمراجعة والاعتماد، ويلتزم التاجر بسياسات المنصة والعمولات والطلبات المقبولة.</p></section>
<section><h2>6. المندوبون والتسليم</h2><p>يلتزم المندوب بالمحافظة على الشحنات وبيانات العملاء، وتسليم الطلب إلى المستلم الصحيح والتحقق من رمز التسليم عند الحاجة، وتحديث حالة الشحنة بدقة.</p></section>
<section><h2>7. النقاط والمكافآت والكوبونات</h2><p>تُحتسب النقاط وفق قواعد البرنامج وبعد اكتمال الطلب المؤهل. تستبدل بالمكافآت المتاحة عند استيفاء الرصيد والشروط ووجود عنوان صالح. المكافآت محدودة بالمدة أو الكمية، والنقاط ليست نقداً ولا يجوز بيعها أو نقلها. تطبق شروط كل كوبون كما تظهر عند استخدامه.</p></section>
<section><h2>8. الخصوصية والرسائل</h2><p>تستخدم بيانات الحساب والطلبات والعناوين لتشغيل المنصة وتنفيذ الطلبات وخدمة العملاء وتحسين الخدمة. الموافقة على الرسائل التسويقية اختيارية ويمكن تعديلها من مركز الخدمات.</p></section>
<section><h2>9. الشكاوى والدعم</h2><p>يمكن إرسال البلاغات والاستفسارات من مركز الدعم داخل المنصة. يرجى تزويد الدعم برقم الطلب ووصف واضح للمشكلة دون مشاركة كلمات المرور أو رموز التحقق السرية.</p></section>
<section><h2>10. إساءة الاستخدام وتحديث الشروط</h2><p>يجوز للمنصة اتخاذ إجراءات مناسبة عند الاحتيال أو إساءة الاستخدام أو مخالفة الشروط بما يتوافق مع القانون. قد تُحدّث الشروط عند تطوير الخدمات، ويُعلن عن النسخة المحدثة داخل المنصة.</p></section>
<small>آخر تحديث: 4 ديسمبر 2026 · لا تنتقص هذه الشروط من الحقوق التي تكفلها القوانين الأردنية النافذة.</small>
</div></section>}
     {activeView==='favorites'&&<section className="tb-account-page tb-shortcut-page" dir="rtl"><header className="tb-account-header"><div><small>TOOR BE</small><h1>المفضلة</h1></div><button type="button" onClick={()=>setActiveView(accountSubReturnView.current)} aria-label="إغلاق"><X size={19}/></button></header><div className="tb-favorite-groups-tools"><div className="tb-favorite-group-create"><input value={favoriteGroupName} onChange={event=>setFavoriteGroupName(event.target.value)} placeholder="اسم مجموعة جديدة"/><button type="button" onClick={()=>void createFavoriteGroup()}>إنشاء مجموعة</button></div><div className="tb-favorite-group-tabs"><button type="button" className={favoriteGroupFilter==='all'?'selected':''} onClick={()=>setFavoriteGroupFilter('all')}>كل المفضلة</button>{favoriteGroups.map(group=><button type="button" key={group.id} className={favoriteGroupFilter===group.id?'selected':''} onClick={()=>setFavoriteGroupFilter(group.id)}>{group.name}</button>)}</div></div>{accountLoading?<div className="tb-account-empty">جارٍ تحميل المفضلة...</div>:accountFavorites.filter(product=>favoriteGroupFilter==='all'||favoriteGroupItems.some(item=>item.group_id===favoriteGroupFilter&&item.product_id===product.id)).length?<div className="tb-account-favorites">{accountFavorites.filter(product=>favoriteGroupFilter==='all'||favoriteGroupItems.some(item=>item.group_id===favoriteGroupFilter&&item.product_id===product.id)).map(product=><article className="tb-favorite-product" key={product.id}><button type="button" className="tb-favorite-product-open" onClick={()=>{setActiveView('home');openProduct(product)}}><span>{product.product_images?.[0]?.image_url?<img src={product.product_images[0].image_url} alt="" loading="lazy" decoding="async"/>:null}</span><strong>{product.name}</strong><small>{Number(product.price_jod).toFixed(2)} د.أ</small></button><select aria-label="إضافة المنتج إلى مجموعة" defaultValue="" onChange={event=>{void addFavoriteToGroup(product.id,event.target.value);event.currentTarget.value=''}}><option value="">إضافة إلى مجموعة...</option>{favoriteGroups.map(group=><option key={group.id} value={group.id}>{group.name}</option>)}</select><button type="button" className="tb-favorite-alert" onClick={()=>void toggleProductAlert(product)}>{productAlertIds.includes(product.id)?'إيقاف التنبيهات':'تنبيه السعر والمخزون'}</button></article>)}</div>:<p className="tb-account-empty">{favoriteGroupFilter==='all'?'لم تضف منتجات إلى المفضلة بعد.':'لا توجد منتجات في هذه المجموعة.'}</p>}</section>}
    {activeView==='notifications'&&<section className="tb-account-page tb-shortcut-page" dir="rtl"><header className="tb-account-header"><div><small>TOOR BE</small><h1>الإشعارات</h1></div><button type="button" onClick={()=>setActiveView(accountReturnView.current)} aria-label="إغلاق"><X size={19}/></button></header>{accountLoading?<div className="tb-account-empty">جارٍ تحميل الإشعارات...</div>:accountNotifications.length?accountNotifications.map(item=><button type="button" className={'tb-account-notification'+(!item.read_at?' unread':'')} key={item.id} onClick={()=>void handleNotificationClick(item)}><strong>{item.title}</strong><span>{item.body}</span><small>{new Date(item.created_at).toLocaleString('ar-JO')}</small></button>):<p className="tb-account-empty">لا توجد إشعارات حالياً.</p>}</section>}
    {activeView==='order-detail'&&selectedOrder&&<section className="tb-account-page tb-order-detail-page" dir="rtl"><header className="tb-account-header"><div><small>TOOR BE · متابعة الطلب</small><h1>طلب #{selectedOrder.order_number}</h1></div><button type="button" onClick={()=>setActiveView(accountSubReturnView.current)} aria-label="رجوع"><X size={19}/></button></header>{orderDetailLoading?<div className="tb-account-empty">جارٍ تحميل تفاصيل الطلب...</div>:<><section className="tb-order-delivery-code"><div><span>رمز التسليم للمندوب</span><small>أظهر هذا الرمز للمندوب عند استلام الطلب فقط.</small></div>{['delivered','cancelled','returned'].includes(selectedOrder.status)?<strong className="tb-order-code-closed">انتهت الحاجة إلى رمز التسليم</strong>:orderDeliveryOtp?<strong className="tb-order-code-value" dir="ltr">{orderDeliveryOtp}</strong>:<p>لا يتوفر رمز محفوظ لهذا الطلب. يمكنك إصدار رمز جديد ما دام الطلب قيد التوصيل.</p>}{orderShipment&&orderShipment.status!=='delivered'&&!['delivered','cancelled','returned'].includes(selectedOrder.status)&&<div className="tb-order-otp-actions"><button type="button" disabled={otpRegenerating} onClick={()=>void regenerateOrderOtp()}>{otpRegenerating?'جارٍ إصدار الرمز...':orderDeliveryOtp?'إصدار رمز جديد':'إصدار رمز التسليم'}</button>{otpNotice&&<small>{otpNotice}</small>}</div>}</section><div className="tb-order-detail-summary"><span>حالة الطلب</span><strong>{orderStatusLabel(selectedOrder.status)}</strong><div><small>الإجمالي</small><b>{Number(selectedOrder.total_jod).toFixed(2)} د.أ</b></div><small>{new Date(selectedOrder.placed_at||selectedOrder.created_at).toLocaleString('ar-JO')}</small></div><section className="tb-order-timeline"><h2>مراحل اكتمال الطلب</h2>{([{key:'placed',label:'تم استلام الطلب',desc:'وصل طلبك إلى TOOR BE'},{key:'confirmed',label:'تم تأكيد الطلب',desc:'بدأ التاجر تجهيز المنتجات'},{key:'at_hub',label:'وصل إلى مركز التجهيز',desc:'تم تجهيز الشحنة لاستلام المندوب'},{key:'out_for_delivery',label:'خرج للتوصيل',desc:'استلم المندوب الشحنة وهي في الطريق إليك'},{key:'delivered',label:'تم التسليم',desc:'اكتمل توصيل الطلب'}] as const).map((stage,index)=>{const current=['placed','confirmed','at_hub','out_for_delivery','delivered'].indexOf(selectedOrder.status);const eventType=({placed:'order_placed',confirmed:'merchant_item_accepted',at_hub:'shipment_at_hub',out_for_delivery:'shipment_out_for_delivery',delivered:'shipment_delivered'} as Record<string,string>)[stage.key];const done=current>=index||orderEvents.some(event=>event.event_type===eventType);const active=!done&&index===current+1;return <div className={'tb-order-stage'+(done?' completed':'')+(active?' active':'')} key={stage.key}><span className="tb-order-stage-mark">{done||active?<svg viewBox="0 0 24 24" aria-hidden="true"><path className={active?'tb-order-check-draw':''} d="M4.5 12.5 9.5 17 19.5 7"/></svg>:index+1}</span><div><strong>{stage.label}</strong><small>{stage.desc}</small>{orderEvents.filter(event=>event.event_type===eventType).map(event=><small key={event.id}>{event.event_type==='shipment_delivered'?'تم تأكيد استلام طلبك بنجاح.':event.description||'تم تحديث الحالة'} · {new Date(event.created_at).toLocaleString('ar-JO')}</small>)}</div></div>})}</section><section className="tb-order-courier"><h2>بيانات المندوب</h2>{orderShipment?.courier_id?<><div className="tb-order-person">{orderShipment.courier?.avatar_url?<img src={orderShipment.courier.avatar_url} alt="صورة المندوب" loading="lazy" decoding="async"/>:<span><UserRound size={18}/></span>}<strong>{orderShipment.courier?.full_name||'تم إسناد الطلب إلى مندوب'}</strong></div>{orderShipment.courier?.phone&&<a href={'tel:'+orderShipment.courier.phone}>{orderShipment.courier.phone}</a>}<small>{orderShipment.picked_up_at?'تم استلام الشحنة من المندوب':'تم إسناد الشحنة للمندوب'}</small>{orderShipment.status==='out_for_delivery'&&orderCourierLocation&&<a className="tb-google-courier-map" href={`https://www.google.com/maps/search/?api=1&query=${orderCourierLocation.latitude},${orderCourierLocation.longitude}`} target="_blank" rel="noreferrer">فتح موقع المندوب على خرائط Google <small>آخر تحديث: {new Date(orderCourierLocation.updated_at).toLocaleTimeString('ar-JO')}</small></a>}{orderShipment.status==='out_for_delivery'&&!orderCourierLocation&&<small>سيظهر رابط موقع المندوب هنا عندما يفعّل مشاركة موقعه من لوحة التحكم.</small>}</>:<p>سيظهر اسم المندوب هنا بعد إسناد الطلب إليه.</p>}</section><section className="tb-order-items-detail"><h2>محتويات الطلب</h2>{selectedOrder.order_items?.map((item,index)=><div className="tb-account-order-item" key={`${selectedOrder.id}-${index}`}>{item.product_image_url&&<img src={item.product_image_url} alt="" loading="lazy" decoding="async"/>}<span>{item.product_name} × {item.quantity}</span><b>{Number(item.line_total_jod).toFixed(2)} د.أ</b></div>)}<div><span>مجموع المنتجات</span><b>{Number(selectedOrder.subtotal_jod).toFixed(2)} د.أ</b></div><div><span>خصم المنتجات</span><b>− {Number(selectedOrder.discount_jod).toFixed(2)} د.أ</b></div><div><span>التوصيل</span><b>{Number(selectedOrder.delivery_fee_jod).toFixed(2)} د.أ</b></div><div className="tb-order-detail-total"><span>الإجمالي</span><b>{Number(selectedOrder.total_jod).toFixed(2)} د.أ</b></div></section></>}</section>}
    {activeView==='account'&&<section className="tb-account-page tb-account-redesign" dir="rtl">
      <header className="tb-account-header tb-account-redesign-header">
        <div><small>TOOR BE / PERSONAL SPACE</small><strong className="tb-account-brand">TOOR BE</strong></div>
        <button type="button" onClick={()=>setActiveView(accountReturnView.current)} aria-label="إغلاق"><X size={19}/></button>
      </header>
      {!currentUserId?<div className="tb-account-guest-layout">
        <div className="tb-account-guest-mark"><UserRound size={30}/></div>
        <span className="tb-account-kicker">YOUR ACCOUNT, REIMAGINED</span>
        <h1>مساحتك الشخصية<br/><em>في TOOR BE</em></h1>
        <p>سجّل الدخول لتتابع مشترياتك وتدير عناوينك وتحصل على تجربة تسوق متكاملة.</p>
        <div className="tb-account-guest-actions">
          <button type="button" className="tb-account-primary-action" onClick={()=>{setActiveView(accountReturnView.current);setAuthMode('signin');setAuthOpen(true);setMessage('')}}>تسجيل الدخول <ArrowRight size={17}/></button>
          <button type="button" className="tb-account-secondary-action" onClick={()=>{setActiveView(accountReturnView.current);setAuthMode('signup');setAuthOpen(true);setMessage('')}}>إنشاء حساب جديد</button>
        </div>
      </div>:accountLoading?<div className="tb-account-empty">جارٍ تحميل الحساب...</div>:<>
        <section className="tb-account-hero">
          <div className="tb-account-hero-copy">
            <span className="tb-account-kicker">WELCOME TO YOUR SPACE</span>
            <h1>مرحباً، <em>{accountProfile?.full_name||'بك'}</em></h1>
            <p>{accountEmail}</p>
            <span className="tb-account-role-chip">{accountProfile?.role==='admin'?'إدارة المنصة':accountProfile?.role==='merchant'?'حساب تاجر':accountProfile?.role==='courier'?'حساب مندوب':'عضوية TOOR BE'}</span>
          </div>
          <div className="tb-account-hero-avatar">{accountProfile?.avatar_url?<img src={accountProfile.avatar_url} alt="الصورة الشخصية" loading="lazy" decoding="async"/>:<UserRound size={34}/>}</div>
          <div className="tb-account-hero-orbit" aria-hidden="true"/>
        </section>
        <section className="tb-account-overview" aria-label="ملخص الحساب">
          <article><span>الطلبات</span><strong>{accountOrders.length.toLocaleString('ar-JO')}</strong><small>سجل مشترياتك</small></article>
          <article><span>المفضلة</span><strong>{accountFavorites.length.toLocaleString('ar-JO')}</strong><small>منتجات محفوظة</small></article>
          <article><span>السلة</span><strong>{cartCount.toLocaleString('ar-JO')}</strong><small>منتجات بانتظارك</small></article>
          <article><span>غير مقروء</span><strong>{accountNotifications.filter(item=>!item.read_at).length.toLocaleString('ar-JO')}</strong><small>تنبيهات جديدة</small></article>
        </section>
        <div className="tb-account-workspace-heading"><div><span className="tb-account-kicker">ACCOUNT WORKSPACE</span><h2>إدارة حسابك</h2></div><small>كل أدواتك في مكان واحد</small></div>
        {['admin','merchant','courier'].includes(accountProfile?.role||'')&&<button type="button" className="tb-account-dashboard-feature" onClick={openDashboard}>
          <span className="tb-account-feature-icon"><Store size={22}/></span><span><small>WORKSPACE ACCESS</small><strong>{accountProfile?.role==='admin'?'مركز إدارة المنصة':accountProfile?.role==='merchant'?'إدارة متجرك وأعمالك':'مركز عمليات التوصيل'}</strong><em>فتح لوحة التحكم والصلاحيات المتاحة</em></span><ArrowRight size={19}/>
        </button>}
        <section className="tb-account-link-group">
          <div className="tb-account-link-heading"><span>01</span><div><h3>التسوق والطلبات</h3><p>تجربة التسوق وإدارة مشترياتك</p></div></div>
          <div className="tb-account-link-grid">
            <button type="button" onClick={openOrdersPage}><span className="tb-account-link-icon"><ShoppingBag size={19}/></span><span><strong>طلباتي</strong><small>تتبع الطلبات وسجل الشراء</small></span><ArrowRight size={16}/></button>
            <button type="button" onClick={openFavoritesPage}><span className="tb-account-link-icon"><Heart size={19}/></span><span><strong>المفضلة</strong><small>المنتجات التي حفظتها</small></span><ArrowRight size={16}/></button>
            <button type="button" onClick={openAddressesPage}><span className="tb-account-link-icon"><MapPin size={19}/></span><span><strong>عناويني</strong><small>إدارة مواقع التوصيل</small></span><ArrowRight size={16}/></button>
          </div>
        </section>
        <section className="tb-account-link-group">
          <div className="tb-account-link-heading"><span>02</span><div><h3>الحساب والخدمات</h3><p>الملف الشخصي والمزايا والدعم</p></div></div>
          <div className="tb-account-link-grid">
            <button type="button" onClick={()=>{setActiveView('account-settings');void loadAccount()}}><span className="tb-account-link-icon"><UserRound size={19}/></span><span><strong>إعدادات الحساب</strong><small>بياناتك وتفضيلاتك</small></span><ArrowRight size={16}/></button>
            <button type="button" onClick={()=>setServicesOpen(true)}><span className="tb-account-link-icon"><Gift size={19}/></span><span><strong>النقاط والبرامج والدعم</strong><small>مزايا العضوية والمساعدة</small></span><ArrowRight size={16}/></button>
            <button type="button" onClick={()=>setActiveView('terms')}><span className="tb-account-link-icon"><Eye size={19}/></span><span><strong>الشروط والسياسات</strong><small>سياسات المنصة والاستخدام</small></span><ArrowRight size={16}/></button>
          </div>
        </section>
        <div className="tb-account-session-row"><div><strong>إدارة الجلسة</strong><small>الخروج من حسابك على هذا الجهاز</small></div><button type="button" onClick={()=>void signOut()}>تسجيل الخروج <ArrowRight size={15}/></button></div>
        <footer className="tb-account-footer-note"><span>TOOR BE</span><small>تجربة تسوق صُممت لتكون أوضح وأسهل.</small></footer>
      </>}
    </section>}
    {activeView==='orders'&&<section className="tb-account-page tb-shortcut-page" dir="rtl"><header className="tb-account-header"><strong className="tb-account-brand">TOOR BE</strong><button type="button" onClick={()=>{setActiveView('account');void loadAccount()}} aria-label="العودة للحساب"><X size={19}/></button></header>{accountLoading?<div className="tb-account-empty">جارٍ تحميل الطلبات...</div>:accountOrders.length?accountOrders.map(order=><article className="tb-account-order tb-account-order-clickable" key={order.id} role="button" tabIndex={0} onClick={()=>void openOrderDetails(order)} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();void openOrderDetails(order)}}}><div className="tb-account-order-head"><strong>طلب #{order.order_number}</strong><span className="tb-order-status-chip">{orderStatusLabel(order.status)}</span></div>{order.order_items?.map((item,index)=><div className="tb-account-order-item" key={order.id+'-'+index}>{item.product_image_url&&<img src={item.product_image_url} alt="" loading="lazy" decoding="async"/>}<span>{item.product_name} × {item.quantity}</span><b>{Number(item.line_total_jod).toFixed(2)} د.أ</b></div>)}<div className="tb-account-order-foot"><small>{new Date(order.placed_at||order.created_at).toLocaleDateString('ar-JO')}</small><strong>{Number(order.total_jod).toFixed(2)} د.أ</strong><button type="button" onClick={event=>{event.stopPropagation();void reorderOrder(order.id)}}>إعادة الطلب</button></div></article>):<p className="tb-account-empty">لا توجد طلبات مسجلة.</p>}</section>}
    {activeView==='address-edit'&&<section className="tb-account-page tb-shortcut-page tb-address-editor-page" dir="rtl"><header className="tb-account-header"><strong className="tb-account-brand">TOOR BE</strong><button type="button" onClick={()=>setActiveView('addresses')} aria-label="رجوع"><X size={19}/></button></header><div className="tb-address-form"><div className="tb-address-fields"><input placeholder="اسم العنوان" value={addressDraft.label} onChange={e=>setAddressDraft(v=>({...v,label:e.target.value}))}/><input placeholder="اسم المستلم" value={addressDraft.recipient_name} onChange={e=>setAddressDraft(v=>({...v,recipient_name:e.target.value}))}/><input placeholder="رقم الهاتف" inputMode="tel" value={addressDraft.phone} onChange={e=>setAddressDraft(v=>({...v,phone:e.target.value}))}/><input placeholder="المدينة" value={addressDraft.city} onChange={e=>setAddressDraft(v=>({...v,city:e.target.value}))}/><input placeholder="المنطقة / الحي" value={addressDraft.area} onChange={e=>setAddressDraft(v=>({...v,area:e.target.value}))}/><input placeholder="الشارع" value={addressDraft.street} onChange={e=>setAddressDraft(v=>({...v,street:e.target.value}))}/><input placeholder="المبنى (اختياري)" value={addressDraft.building} onChange={e=>setAddressDraft(v=>({...v,building:e.target.value}))}/></div><button type="button" className="tb-address-locate" disabled={locatingAddress} onClick={locateAddress}>{locatingAddress?'جارٍ تحديد الموقع...':'⌖ تحديد موقعي'}</button>{addressDraft.latitude!=null&&addressDraft.longitude!=null&&<div className="tb-address-location-saved">✓ تم تثبيت الموقع</div>}<textarea placeholder="ملاحظات للمندوب" value={addressDraft.notes} onChange={e=>setAddressDraft(v=>({...v,notes:e.target.value}))}/><button type="button" className="tb-profile-save" disabled={savingAddress} onClick={()=>void saveNewAddress()}>{savingAddress?'جارٍ الحفظ...':editingAddressId?'حفظ التعديلات':'حفظ العنوان'}</button></div></section>}
    {activeView==='addresses'&&<section className="tb-account-page tb-shortcut-page tb-address-list-page" dir="rtl"><header className="tb-account-header"><strong className="tb-account-brand">TOOR BE</strong><button type="button" onClick={()=>setActiveView(accountSubReturnView.current)} aria-label="رجوع"><X size={19}/></button></header>{addressDeleteId&&<div className="tb-address-delete-backdrop" onClick={()=>setAddressDeleteId(null)}><section className="tb-modal tb-address-delete-dialog" role="dialog" aria-modal="true" onClick={event=>event.stopPropagation()}><h2>حذف العنوان</h2><p>هل تريد حذف هذا العنوان من قائمة عناوينك؟</p><div className="tb-modal-actions"><button type="button" className="tb-primary" onClick={()=>void deleteSavedAddress()}>نعم، احذف العنوان</button><button type="button" className="tb-link" onClick={()=>setAddressDeleteId(null)}>إلغاء</button></div></section></div>}{accountLoading?<div className="tb-account-empty">جارٍ تحميل العناوين...</div>:<>
      <div className="tb-address-management">{accountAddresses.map(address=><article className="tb-account-address" key={address.id}><strong>{address.label} · {address.recipient_name}</strong><span>{address.city}، {address.area}، {address.street}{address.building?'، '+address.building:''}</span><small>{address.phone}</small>{address.latitude!=null&&address.longitude!=null&&<a href={`https://www.google.com/maps/search/?api=1&query=${address.latitude},${address.longitude}`} target="_blank" rel="noreferrer">فتح الموقع المثبت</a>}<div className="tb-address-actions"><button type="button" onClick={()=>editSavedAddress(address)}>تعديل</button><button type="button" onClick={()=>setAddressDeleteId(address.id)}>حذف</button></div></article>)}</div>
      <button type="button" className="tb-address-add-button" onClick={()=>{setEditingAddressId(null);setAddressDraft({label:'المنزل',recipient_name:'',phone:'',city:'',area:'',street:'',building:'',notes:'',latitude:null,longitude:null});setActiveView('address-edit')}}>إضافة عنوان جديد</button>
      
    </>}</section>}

    {searchOpen&&<div className="tb-search-page" dir="rtl">
      <header className="tb-search-header"><button className="tb-icon tb-search-back" onClick={()=>setSearchOpen(false)} aria-label="رجوع"><X/></button><form className="tb-search-form" onSubmit={e=>{e.preventDefault();setSearch(searchDraft.trim());setSearchOpen(false);window.scrollTo({top:0,behavior:'smooth'})}}><input autoFocus className="tb-search-input" value={searchDraft} onChange={e=>setSearchDraft(e.target.value)} placeholder="ابحث عن المنتجات..."/><button className="tb-search-submit" type="submit" aria-label="بحث"><Search size={19}/></button></form></header>
      <div className="tb-search-suggestions"><strong>اقتراحات المنتجات</strong>{compareIds.length>0&&<div className="tb-compare-toolbar"><span>{compareIds.length} من 3 منتجات للمقارنة</span><button type="button" onClick={()=>setCompareOpen(true)}>عرض المقارنة</button><button type="button" onClick={()=>{setCompareIds([]);setCompareSnapshots([])}}>مسح</button></div>}{searchDraft.trim()?<div className="tb-search-product-grid">{products.filter(p=>p.name.toLowerCase().includes(searchDraft.trim().toLowerCase())).slice(0,16).map(product=>{const image=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';const sale=Number(product.compare_at_price_jod)>Number(product.price_jod);return <article className="tb-search-product-card" key={product.id} onClick={()=>{setSearchDraft(product.name);setSearch(product.name);setSearchOpen(false);openProduct(product)}}><span className="tb-search-product-card-visual">{image?<img src={responsiveProductImage(image,320)} srcSet={`${responsiveProductImage(image,160)} 160w, ${responsiveProductImage(image,320)} 320w, ${responsiveProductImage(image,480)} 480w`} sizes="24vw" alt={product.name} loading="lazy" decoding="async" onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src=image;event.currentTarget.removeAttribute("srcset")}}/>:<span>TOOR BE</span>}{sale&&<span className="tb-sale-badge">خصم</span>}</span><div className="tb-search-card-actions"><button type="button" aria-label="إضافة للمفضلة" onClick={event=>{event.stopPropagation();void toggleFavorite(product.id)}}><Heart size={14} fill={favoriteIds.includes(product.id)?'currentColor':'none'}/></button><button type="button" aria-label="اختيار المنتج" onClick={event=>{event.stopPropagation();openProduct(product)}}><ShoppingBag size={15} strokeWidth={1.8}/></button></div><strong>{product.name}</strong><b>{Number(product.price_jod).toFixed(2)} د.أ</b><button type="button" className="tb-search-compare-button" onClick={event=>{event.stopPropagation();toggleCompare(product)}}>{compareIds.includes(product.id)?'تمت الإضافة':'قارن'}</button></article>})}{!products.some(p=>p.name.toLowerCase().includes(searchDraft.trim().toLowerCase()))&&<p className="tb-search-product-grid-empty">لا توجد منتجات مطابقة حتى الآن.</p>}</div>:<p className="tb-muted">ابدأ بكتابة اسم المنتج لعرض بطاقات المنتجات المقترحة.</p>}</div>
    </div>}
    
    {compareOpen&&<div className="tb-compare-overlay" role="dialog" aria-modal="true" aria-label="مقارنة المنتجات"><section className="tb-compare-dialog"><header><strong>مقارنة المنتجات</strong><button type="button" onClick={()=>setCompareOpen(false)} aria-label="إغلاق"><X size={18}/></button></header>{compareProducts.length?<div className="tb-compare-grid">{compareProducts.map(product=>{const image=product.product_images?.slice().sort((a,b)=>a.sort_order-b.sort_order)[0]?.image_url||product.image_url||'';const category=storeCategories.find(row=>row.id===product.category_id);return <article key={product.id}>{image?<img src={responsiveProductImage(image,320)} alt={product.name} loading="lazy" decoding="async"/>:<span>TOOR BE</span>}<strong>{product.name}</strong><b>{Number(product.price_jod).toFixed(2)} د.أ</b><small>السعر الأصلي: {product.compare_at_price_jod?Number(product.compare_at_price_jod).toFixed(2)+' د.أ':'—'}</small><small>القسم: {category?.name_ar||'—'}</small><small>الرمز: {product.sku||'—'}</small><small>الفئة المستهدفة: {product.target_gender||'عام'}</small><small>المخزون: {product.stock_quantity}</small><small>التقييمات: {cardReviewCounts[product.id]??0}</small><small>الخيارات: {(compareVariantDetails[product.id]||[]).join('، ')||'لا توجد خيارات مسجلة'}</small><p>{product.description||'لا يوجد وصف'}</p><button type="button" onClick={()=>toggleCompare(product)}>إزالة</button></article>})}</div>:<p className="tb-muted">أضف منتجات من المتجر لبدء المقارنة.</p>}<button type="button" className="tb-compare-close" onClick={()=>setCompareOpen(false)}>إغلاق المقارنة</button></section></div>}
    {detailOpen&&detailProduct&&<div className="tb-product-page" dir="rtl">
<header className="tb-product-page-header"><button className="tb-icon" onClick={closeProduct} aria-label="العودة"><X/></button><strong>تفاصيل المنتج</strong><span/></header>
<div className="tb-product-page-content"><div className="tb-detail-gallery">{detailProduct&&detailImageList.length>0?<img className="tb-detail-image" src={detailImageList[Math.min(detailImageIndex,detailImageList.length-1)]} alt={detailProduct.name} loading="eager" decoding="async"/>:<div className="tb-detail-no-image">TOOR BE</div>}
{detailProduct&&detailImageList.length>1&&<><button className="tb-gallery-arrow tb-gallery-prev" onClick={()=>setDetailImageIndex(i=>(i-1+detailImageList.length)%detailImageList.length)}>‹</button><button className="tb-gallery-arrow tb-gallery-next" onClick={()=>setDetailImageIndex(i=>(i+1)%detailImageList.length)}>›</button><div className="tb-gallery-dots">{detailImageList.map((_,i)=><button key={i} className={i===detailImageIndex?'active':''} onClick={()=>setDetailImageIndex(i)}/>)}</div></>}</div>
<div className="tb-detail-heading"><div><h1>{detailProduct.name}</h1><div className="tb-detail-rating"><span>★★★★★</span><small>{reviews.length?`${reviews.length} تقييم`:'لا توجد تقييمات بعد'}</small></div></div><div className="tb-detail-price">{Number(selectedVariant?.price_override_jod??detailProduct.price_jod).toFixed(2)} د.أ{Number(detailProduct.compare_at_price_jod)>Number(detailProduct.price_jod)&&<s>{Number(detailProduct.compare_at_price_jod).toFixed(2)} د.أ</s>}</div></div>
<p className="tb-detail-description">{detailProduct.description||'لا يوجد وصف لهذا المنتج.'}</p>{detailProduct.merchant_metadata&&<section className="tb-detail-description tb-product-specifications">{detailProduct.merchant_metadata.brand&&<p>العلامة التجارية: {detailProduct.merchant_metadata.brand}</p>}{detailProduct.merchant_metadata.material&&<p>الخامة: {detailProduct.merchant_metadata.material}</p>}{detailProduct.merchant_metadata.origin&&<p>بلد المنشأ: {detailProduct.merchant_metadata.origin}</p>}{detailProduct.merchant_metadata.condition&&<p>الحالة: {({new:'جديد',like_new:'كالجديد',used_good:'مستعمل - جيد',used_fair:'مستعمل - مقبول'} as Record<string,string>)[detailProduct.merchant_metadata.condition]||detailProduct.merchant_metadata.condition}</p>}{detailProduct.merchant_metadata.fit&&<p>القصة: {({slim:'Slim - ضيق',regular:'Regular - عادي',oversized:'Oversized - واسع',relaxed:'Relaxed - مريح',one_size:'مقاس موحد'} as Record<string,string>)[detailProduct.merchant_metadata.fit]||detailProduct.merchant_metadata.fit}</p>}{detailProduct.merchant_metadata.care&&<p>العناية: {detailProduct.merchant_metadata.care}</p>}{detailProduct.merchant_metadata.size_guide&&<div><strong>دليل القياسات (سم)</strong><p style={{whiteSpace:'pre-line'}}>{detailProduct.merchant_metadata.size_guide}</p></div>}{Array.isArray((detailProduct.merchant_metadata as any).attributes)&&(detailProduct.merchant_metadata as any).attributes.filter((item:any)=>item?.name&&item?.value).map((item:any,index:number)=><p key={index}>{item.name}: {item.value}</p>)}</section>}<div className="tb-detail-stock"><span>الكمية المتبقية في المخزون</span><strong>{detailProduct.stock_quantity} قطعة</strong></div>{productVariants.length>0&&<section className="tb-variant-picker"><h3>اختر خيارات المنتج</h3>{variantColors.length>0&&<div className="tb-variant-group"><strong>اللون</strong><div className="tb-variant-options">{variantColors.map(color=>{const remaining=productVariants.filter(variant=>variant.color===color).reduce((sum,variant)=>sum+variant.stock_quantity,0);return <button type="button" key={color} title={color} aria-label={color} disabled={remaining<1} className={'tb-variant-color-swatch'+(selectedColor===color?' selected':'')} onClick={()=>{setSelectedColor(color);setSelectedSize(productVariants.find(variant=>variant.color===color&&variant.size&&variant.stock_quantity>0)?.size||'')}}><i style={{background:variantColorHex(color,productVariants.find(variant=>variant.color===color&&variant.color_hex)?.color_hex)}}/><small>{remaining}</small></button>})}</div></div>}{variantSizes.length>0&&<div className="tb-variant-group"><strong>المقاس</strong><div className="tb-variant-options">{variantSizes.map(size=>{const row=productVariants.find(variant=>variant.size===size&&(!variant.color||variant.color===selectedColor));return <button type="button" key={size} disabled={!row||row.stock_quantity<1} className={selectedSize===size?'selected':''} onClick={()=>setSelectedSize(size)}>{size}<small>{row?.stock_quantity??0} متبقي</small></button>})}</div></div>}{simpleVariants.length>0&&<div className="tb-variant-group"><strong>{simpleVariants[0].option_name||'الخيار'}</strong><div className="tb-variant-options">{simpleVariants.map(variant=><button type="button" key={variant.id} disabled={variant.stock_quantity<1} className={selectedOptionValue===variant.option_value?'selected':''} onClick={()=>setSelectedOptionValue(variant.option_value)}>{variant.option_value}<small>{variant.stock_quantity} متبقي</small></button>)}</div></div>}<div className="tb-variant-stock">المتبقي من الخيار المحدد: <strong>{selectedVariant?.stock_quantity??0} قطعة</strong></div></section>}
<section className="tb-reviews-section"><div className="tb-reviews-title"><h2>تقييمات وتعليقات المستخدمين</h2><span>★★★★★ <small>{reviews.length?`(${reviews.length})`:''}</small></span></div>{reviews.length>0?<div className="tb-review-window"><div className="tb-review-track">{[...reviews,...reviews].map((review,index)=><article className="tb-review-card" key={`${review.id}-${index}`}><div className="tb-review-head"><strong>{review.profiles?.full_name||'مستخدم TOOR BE'}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span></div><small className="tb-review-product-name">{detailProduct.name}</small>{review.review_text&&<p>{review.review_text}</p>}</article>)}</div></div>:<div className="tb-review-empty">لا توجد تعليقات منشورة لهذا المنتج حتى الآن.</div>}</section></div>
<footer className="tb-product-page-footer"><button type="button" className="tb-rate-button" onClick={()=>{setSelectedRating(0);setRatingOpen(true)}}>تقييم</button><button type="button" className="tb-rate-button" onClick={()=>void toggleProductAlert(detailProduct)}>{productAlertIds.includes(detailProduct.id)?'إيقاف التنبيهات':'تنبيه السعر والمخزون'}</button><button className="tb-primary tb-add-cart-detail" onClick={()=>void addToCart(detailProduct)}>أضف للسلة</button></footer>{actionNotice&&<div className="tb-action-toast">{actionNotice}</div>}</div>}
    {cardReviewsOpen&&cardReviewsProduct&&<div className="tb-card-reviews-backdrop" onClick={()=>setCardReviewsOpen(false)}><section className="tb-card-reviews-dialog" role="dialog" aria-modal="true" aria-label="تعليقات المنتج" dir="rtl" onClick={event=>event.stopPropagation()}><header><div><small>TOOR BE · آراء المشترين</small><h2>{cardReviewsProduct.name}</h2><span>{(cardReviews[cardReviewsProduct.id]||[]).length} تعليق معتمد</span></div><button type="button" onClick={()=>setCardReviewsOpen(false)} aria-label="إغلاق التعليقات"><X size={19}/></button></header><div className="tb-card-reviews-list">{(cardReviews[cardReviewsProduct.id]||[]).length?(cardReviews[cardReviewsProduct.id]||[]).map(review=><article key={review.id}><div><strong>{review.profiles?.full_name||'مستخدم TOOR BE'}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span></div><small className="tb-review-product-name">{cardReviewsProduct.name}</small><p>{review.review_text||'تقييم بدون تعليق'}</p><small>{new Date(review.created_at).toLocaleDateString('ar-JO')}</small></article>):<div className="tb-card-reviews-empty">لا توجد تعليقات منشورة لهذا المنتج حتى الآن.</div>}</div></section></div>}
    {ratingOpen&&detailProduct&&<div className="tb-rating-backdrop" onClick={()=>setRatingOpen(false)}><section className="tb-rating-dialog" role="dialog" aria-modal="true" aria-label="تقييم المنتج" onClick={e=>e.stopPropagation()}><button type="button" className="tb-rating-close" onClick={()=>setRatingOpen(false)} aria-label="إغلاق"><X size={19}/></button><div className="tb-rating-mark">★</div><h2>قيّم هذا المنتج</h2><div className="tb-rating-stars">{[1,2,3,4,5].map(n=><button type="button" key={n} className={n<=selectedRating?"selected":""} onClick={()=>setSelectedRating(n)} aria-label={`${n} نجوم`}>★</button>)}</div><textarea className="tb-review-input" value={reviewText} onChange={e=>setReviewText(e.target.value)} placeholder="اكتب تعليقك على المنتج (اختياري)" rows={3}/><p>التقييم متاح للمشترين بعد استلام الطلب.</p><button type="button" className="tb-rating-submit" onClick={()=>void submitReview()}>إرسال التقييم</button></section></div>}
    {couponCardOpen&&<div className="tb-coupon-backdrop" onClick={()=>setCouponCardOpen(false)}><section className="tb-coupon-dialog" onClick={e=>e.stopPropagation()}><button className="tb-coupon-close" onClick={()=>setCouponCardOpen(false)} aria-label="إغلاق"><X size={18}/></button><div className="tb-coupon-dialog-icon"><Gift size={30}/></div><h2>هديتك من TOOR BE</h2><p>اختر كوبونك واستمتع بالخصم عند التسوق.</p>{activeCoupons.map(coupon=><button type="button" className="tb-coupon-ticket" key={coupon.id} onClick={()=>applyCoupon(coupon)}><span className="tb-coupon-ticket-label">قسيمة خصم</span><strong>{coupon.title||'عرض خاص'}</strong><b>{coupon.discount_type==='percent'?`${Number(coupon.discount_value)}%`:`${Number(coupon.discount_value).toFixed(2)} د.أ`}</b><small>{coupon.description||`رمز الخصم: ${coupon.code}`}</small><em>استخدم الكوبون <span>{coupon.code}</span></em></button>)}</section></div>}
    {authOpen&&<div className="tb-modal-backdrop" onClick={()=>setAuthOpen(false)}><section className="tb-modal tb-auth-modal" onClick={e=>e.stopPropagation()} dir="rtl">
      <div className="tb-auth-garment"><ToorGarmentMark/></div>
      <button className="tb-icon tb-auth-close" onClick={()=>setAuthOpen(false)} aria-label="إغلاق"><X/></button>
      {authStep==='choice'?<>
        <h2>مرحباً بك في TOOR BE</h2>
        <p className="tb-auth-intro">اختر طريقة المتابعة</p>
        <div className="tb-auth-choice-list"><button type="button" className="tb-auth-role" onClick={()=>{setAuthMode('signin');setAuthStep('role');setMessage('')}}>تسجيل الدخول <ArrowRight size={18}/></button><button type="button" className="tb-auth-role" onClick={()=>{setAuthMode('signup');setAuthStep('role');setMessage('')}}>التسجيل <ArrowRight size={18}/></button></div>
      </>:authStep==='role'?<>
        <button type="button" className="tb-auth-back" onClick={()=>setAuthStep('choice')}>رجوع</button>
        <h2>{authMode==='signin'?'تسجيل الدخول':'إنشاء حساب جديد'}</h2>
        <p className="tb-auth-intro">اختر نوع الحساب</p>
        <div className="tb-auth-role-list">{(authMode==='signin'?[['buyer','الدخول كمشتري'],['merchant','الدخول كتاجر'],['courier','الدخول كمندوب']]:[['buyer','التسجيل كمشتري'],['merchant','التسجيل كتاجر'],['courier','التسجيل كمندوب']]).map(([value,label])=><button type="button" key={value} className="tb-auth-role" onClick={()=>{setRole(value);setAuthStep('form')}}><span>{label}</span><ArrowRight size={18}/></button>)}</div>
      </>:<>
        <button type="button" className="tb-auth-back" onClick={()=>setAuthStep('role')}>رجوع لاختيار نوع الحساب</button>
        <h2>{authMode==='signin'?'تسجيل الدخول':'التسجيل'} · {role==='buyer'?'مشتري':role==='merchant'?'تاجر':'مندوب'}</h2>
        {authMode==='signup'&&<><input className="tb-field" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="الاسم الكامل"/><select className="tb-field" value={signupGender} onChange={e=>setSignupGender(e.target.value as 'male'|'female'|'')}><option value="">اختر الجنس</option><option value="male">ذكر</option><option value="female">أنثى</option></select></>}
        <input className="tb-field" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="البريد الإلكتروني" autoComplete="email"/>
        <div className="tb-password-wrap"><input className="tb-field" type={showPassword?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="كلمة المرور" autoComplete={authMode==='signin'?'current-password':'new-password'}/><button type="button" className="tb-password-eye" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'إخفاء كلمة المرور':'إظهار كلمة المرور'}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>
        {authMode==='signup'&&<div className="tb-password-rules"><span className={password.length>=8?'ok':''}>✓ 8 أحرف على الأقل</span><span className={/[A-Z]/.test(password)?'ok':''}>✓ حرف إنجليزي كبير (اختياري)</span><span className={/[0-9]/.test(password)?'ok':''}>✓ رقم واحد (اختياري)</span></div>}
        {message&&<p className="tb-muted">{message}</p>}
        <div className="tb-modal-actions"><button className="tb-primary" disabled={authBusy} onClick={()=>void submitAuth()}>{authBusy?'جارٍ التنفيذ...':authMode==='signin'?'متابعة الدخول':'إنشاء الحساب'}</button></div>
      </>}
    </section></div>}
    {servicesOpen&&supabase&&currentUserId&&<Suspense fallback={<div className="tb-load">جارٍ تحميل الخدمات...</div>}><PlatformServices client={supabase} userId={currentUserId} role={(accountProfile?.role||'buyer') as 'buyer'|'merchant'|'courier'|'admin'} onClose={()=>setServicesOpen(false)}/></Suspense>}
  </main>
}
