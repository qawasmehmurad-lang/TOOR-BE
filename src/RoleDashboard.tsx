import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, Bell, Boxes, Check, ClipboardList, MapPin, Package, Plus, RefreshCw, ShieldCheck, Store, Truck, Wallet, X } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Json } from './lib/database.types'

type Client = SupabaseClient<Database>
type Role = 'admin' | 'merchant' | 'courier'
type MerchantApplication = {id:string;user_id:string;proposed_store_name:string;contact_phone:string;city:string;status:string;created_at:string}
type CourierApplication = {id:string;user_id:string;alternate_phone:string|null;vehicle_type:string;vehicle_plate:string;city:string;status:string;created_at:string}
type ProductRow = {id:string;name:string;sku:string|null;price_jod:number;stock_quantity:number;status:string;category_id:string;created_at:string}
type MerchantOrderItem = {id:string;order_id:string;product_name:string;quantity:number;merchant_status:string;line_total_jod:number;orders:{order_number:string;status:string;created_at:string}|null}
type CourierShipment = {id:string;order_id:string;status:string;hub_received_at:string|null;picked_up_at:string|null;delivered_at:string|null;orders:{order_number:string;total_jod:number;addresses:{recipient_name:string;phone:string;city:string;area:string;street:string;building:string|null;latitude:number|null;longitude:number|null}|null}|null}
type Category = {id:string;name_ar:string;name_en:string|null}
type Props = {client:Client;userId:string;role:Role;onClose:()=>void;onOpenStore:()=>void}

const money=(value:number|string|null|undefined)=>`${Number(value||0).toFixed(2)} د.أ`
const statusText:Record<string,string>={placed:'جديد',confirmed:'مؤكد',at_hub:'في مركز التجهيز',out_for_delivery:'خرج للتوصيل',delivered:'مكتمل',cancelled:'ملغي',new:'جديد',accepted:'تم القبول',rejected:'مرفوض',preparing:'قيد التجهيز',ready_for_pickup:'جاهز للاستلام',assigned:'تم الإسناد',collecting:'استلام الشحنة'}

export default function RoleDashboard({client,userId,role,onClose,onOpenStore}:Props){
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  const [tab,setTab]=useState(role==='admin'?'overview':role==='merchant'?'orders':'deliveries')
  const [stats,setStats]=useState<Array<{label:string;value:number;icon:string}>>([])
  const [merchantApps,setMerchantApps]=useState<MerchantApplication[]>([])
  const [courierApps,setCourierApps]=useState<CourierApplication[]>([])
  const [recentOrders,setRecentOrders]=useState<Array<{id:string;order_number:string;status:string;total_jod:number;created_at:string}>>([])
  const [reports,setReports]=useState<Array<{id:string;subject:string;category:string;status:string;priority:string;created_at:string}>>([])
  const [store,setStore]=useState<{id:string;name:string;status:string;commission_percent:number}|null>(null)
  const [products,setProducts]=useState<ProductRow[]>([])
  const [merchantOrders,setMerchantOrders]=useState<MerchantOrderItem[]>([])
  const [categories,setCategories]=useState<Category[]>([])
  const [shipments,setShipments]=useState<CourierShipment[]>([])
  const [earnings,setEarnings]=useState<Array<{id:string;amount_jod:number;status:string;earned_at:string}>>([])
  const [otpByShipment,setOtpByShipment]=useState<Record<string,string>>({})
  const [productDraft,setProductDraft]=useState({name:'',sku:'',description:'',price:'',stock:'',category_id:''})
  const [showProductForm,setShowProductForm]=useState(false)
  const [adDraft,setAdDraft]=useState<Array<{body:string;color:string}>>([{body:'',color:'#e8e2d9'}])

  const load=useCallback(async()=>{
    setBusy(true)
    if(role==='admin'){
      const [profiles,stores,productCount,orders,merchantPending,courierPending,appsM,appsC,orderRows,reportRows,ads]=await Promise.all([
        client.from('profiles').select('id',{count:'exact',head:true}),
        client.from('stores').select('id',{count:'exact',head:true}),
        client.from('products').select('id',{count:'exact',head:true}),
        client.from('orders').select('id',{count:'exact',head:true}),
        client.from('merchant_applications').select('id',{count:'exact',head:true}).eq('status','pending'),
        client.from('courier_applications').select('id',{count:'exact',head:true}).eq('status','pending'),
        client.from('merchant_applications').select('id,user_id,proposed_store_name,contact_phone,city,status,created_at').eq('status','pending').order('created_at',{ascending:true}).limit(30),
        client.from('courier_applications').select('id,user_id,alternate_phone,vehicle_type,vehicle_plate,city,status,created_at').eq('status','pending').order('created_at',{ascending:true}).limit(30),
        client.from('orders').select('id,order_number,status,total_jod,created_at').order('created_at',{ascending:false}).limit(12),
        client.from('support_reports').select('id,subject,category,status,priority,created_at').in('status',['open','in_progress','waiting_user']).order('created_at',{ascending:false}).limit(12),
        client.from('platform_settings').select('value').eq('key','home_text_ads').maybeSingle()
      ])
      setStats([{label:'الحسابات',value:profiles.count||0,icon:'users'},{label:'المتاجر',value:stores.count||0,icon:'store'},{label:'المنتجات',value:productCount.count||0,icon:'package'},{label:'الطلبات',value:orders.count||0,icon:'orders'},{label:'طلبات التجار',value:merchantPending.count||0,icon:'merchant'},{label:'طلبات المناديب',value:courierPending.count||0,icon:'courier'}])
      setMerchantApps((appsM.data||[]) as MerchantApplication[]);setCourierApps((appsC.data||[]) as CourierApplication[])
      setRecentOrders((orderRows.data||[]) as typeof recentOrders);setReports((reportRows.data||[]) as typeof reports)
      const rows=Array.isArray(ads.data?.value)?ads.data.value as Array<{body?:string;color?:string}>:[]
      setAdDraft(rows.length?rows.map(row=>({body:row.body||'',color:row.color||'#e8e2d9'})):[{body:'',color:'#e8e2d9'}])
    }else if(role==='merchant'){
      const {data:storeRow}=await client.from('stores').select('id,name,status,commission_percent').eq('owner_id',userId).maybeSingle()
      if(storeRow){
        setStore(storeRow as typeof store)
        const [productRows,itemRows,categoryRows]=await Promise.all([
          client.from('products').select('id,name,sku,price_jod,stock_quantity,status,category_id,created_at').eq('store_id',storeRow.id).order('created_at',{ascending:false}).limit(100),
          client.from('order_items').select('id,order_id,product_name,quantity,merchant_status,line_total_jod,orders(order_number,status,created_at)').eq('store_id',storeRow.id).order('id',{ascending:false}).limit(100),
          client.from('categories').select('id,name_ar,name_en').eq('is_active',true).order('sort_order')
        ])
        setProducts((productRows.data||[]) as ProductRow[]);setMerchantOrders((itemRows.data||[]) as unknown as MerchantOrderItem[]);setCategories((categoryRows.data||[]) as Category[])
      }else setStore(null)
    }else{
      const [shipmentRows,earningRows]=await Promise.all([
        client.from('shipments').select('id,order_id,status,hub_received_at,picked_up_at,delivered_at,orders(order_number,total_jod,addresses(recipient_name,phone,city,area,street,building,latitude,longitude))').eq('courier_id',userId).order('created_at',{ascending:false}).limit(100),
        client.from('courier_earnings').select('id,amount_jod,status,earned_at').eq('courier_id',userId).order('earned_at',{ascending:false}).limit(50)
      ])
      setShipments((shipmentRows.data||[]) as unknown as CourierShipment[]);setEarnings((earningRows.data||[]) as typeof earnings)
    }
    setBusy(false)
  },[client,role,userId])

  useEffect(()=>{void load()},[load])

  const notify=(message:string)=>{setNotice(message);window.setTimeout(()=>setNotice(''),3500)}
  const reviewApplication=async(kind:'merchant'|'courier',id:string,user:string,approve:boolean)=>{
    if(kind==='merchant'&&approve){
      const app=merchantApps.find(row=>row.id===id);const base=(app?.proposed_store_name||'store').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,32)
      const {error}=await client.rpc('approve_merchant_application',{p_application_id:id,p_store_slug:`${base||'store'}-${user.slice(0,6)}`})
      if(error){notify('تعذر اعتماد طلب التاجر: '+error.message);return}
    }else if(kind==='courier'&&approve){
      const {error}=await client.rpc('approve_courier_application',{p_application_id:id})
      if(error){notify('تعذر اعتماد طلب المندوب: '+error.message);return}
    }else{
      const table=kind==='merchant'?'merchant_applications':'courier_applications'
      const {error}=await client.from(table).update({status:'rejected',reviewed_by:userId,reviewed_at:new Date().toISOString()}).eq('id',id)
      if(error){notify('تعذر رفض الطلب: '+error.message);return}
    }
    notify(approve?'تم اعتماد الطلب':'تم رفض الطلب');void load()
  }
  const saveAds=async()=>{
    const entries=adDraft.filter(row=>row.body.trim()).map(row=>({body:row.body.trim(),color:row.color,kind:'store'}))
    const {error}=await client.from('platform_settings').upsert({key:'home_text_ads',value:entries as unknown as Json,updated_at:new Date().toISOString()})
    if(error){notify('تعذر حفظ الإعلانات: '+error.message);return}
    const {data:recipients,error:recipientError}=await client.from('profiles').select('id').in('role',['buyer','merchant','courier'])
    if(recipientError){notify('تم حفظ الإعلانات لكن تعذر تحميل قائمة المستلمين');return}
    const now=new Date().toISOString()
    const messages=entries.length?(recipients||[]).map(row=>({user_id:row.id,title:'إعلان جديد من TOOR BE',body:'تم نشر إعلان جديد. اضغط هنا للانتقال إلى المتجر.',kind:'text_ad',data:{destination:'store',message:entries[0].body} as unknown as Json,created_at:now})):[]
    for(let i=0;i<messages.length;i+=500){
      const {error:insertError}=await client.from('notifications').insert(messages.slice(i,i+500))
      if(insertError){notify('حُفظ الإعلان، لكن تعذر إرسال جميع الإشعارات: '+insertError.message);return}
    }
    notify(`تم حفظ ${entries.length} إعلان وإرسال الإشعار إلى ${messages.length} حساب`);void load()
  }
  const updateMerchantStatus=async(item:MerchantOrderItem,next:string)=>{
    const {error}=await client.from('order_items').update({merchant_status:next}).eq('id',item.id).eq('order_id',item.order_id)
    if(error){notify('تعذر تحديث حالة المنتج: '+error.message);return}
    notify('تم تحديث حالة تجهيز المنتج');void load()
  }
  const createProduct=async()=>{
    if(!store||!productDraft.name.trim()||!productDraft.price||!productDraft.stock||!productDraft.category_id){notify('أكمل اسم المنتج والسعر والمخزون والتصنيف');return}
    const slug=`${productDraft.name.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,'-').replace(/^-|-$/g,'').slice(0,45)||'product'}-${Date.now().toString().slice(-6)}`
    const {error}=await client.from('products').insert({store_id:store.id,category_id:productDraft.category_id,name:productDraft.name.trim(),slug,description:productDraft.description.trim()||null,sku:productDraft.sku.trim()||null,price_jod:Number(productDraft.price),stock_quantity:Math.max(0,Math.floor(Number(productDraft.stock))),status:'draft'})
    if(error){notify('تعذر إضافة المنتج: '+error.message);return}
    setProductDraft({name:'',sku:'',description:'',price:'',stock:'',category_id:''});setShowProductForm(false);notify('تمت إضافة المنتج كمسودة، ويمكن نشره بعد مراجعته');void load()
  }
  const updateShipment=async(shipment:CourierShipment,next:string)=>{
    const otp=otpByShipment[shipment.id]||''
    if(next==='delivered'&& !/^\d{6}$/.test(otp)){notify('أدخل رمز التسليم المكوّن من 6 أرقام');return}
    const {error}=await client.rpc('courier_update_shipment',{p_shipment_id:shipment.id,p_new_status:next,p_proof_url:null,p_delivery_otp:next==='delivered'?otp:null})
    if(error){notify('تعذر تحديث الشحنة: '+error.message);return}
    notify('تم تحديث حالة الشحنة');setOtpByShipment(old=>({...old,[shipment.id]:''}));void load()
  }

  return <section className="tb-dashboard" dir="rtl">
    <header className="tb-dashboard-header"><div><small>TOOR BE · مركز التحكم</small><h1>{role==='admin'?'لوحة الإدارة':role==='merchant'?'لوحة التاجر':'لوحة المندوب'}</h1></div><button type="button" onClick={onClose} aria-label="إغلاق"><X size={19}/></button></header>
    <nav className="tb-dashboard-tabs">
      {(role==='admin'?[['overview','نظرة عامة'],['applications','طلبات الاعتماد'],['orders','الطلبات'],['support','الدعم'],['ads','الإعلانات']]:role==='merchant'?[['orders','الطلبات'],['products','المنتجات']]:[['deliveries','الشحنات'],['earnings','الأرباح']]).map(([key,label])=><button type="button" key={key} className={tab===key?'selected':''} onClick={()=>setTab(key)}>{label}</button>)}
    </nav>
    {busy?<div className="tb-dashboard-empty">جارٍ تحميل بيانات اللوحة من قاعدة البيانات...</div>:<>
      {role==='admin'&&tab==='overview'&&<><div className="tb-dashboard-stats">{stats.map(item=><article key={item.label}><strong>{item.value.toLocaleString('ar-JO')}</strong><span>{item.label}</span></article>)}</div><section className="tb-dashboard-panel"><h2><ClipboardList size={17}/> أحدث الطلبات</h2>{recentOrders.length?recentOrders.map(order=><div className="tb-dashboard-row" key={order.id}><div><strong>#{order.order_number}</strong><small>{new Date(order.created_at).toLocaleDateString('ar-JO')}</small></div><span>{statusText[order.status]||order.status}</span><b>{money(order.total_jod)}</b></div>):<p className="tb-dashboard-empty">لا توجد طلبات.</p>}</section></>}
      {role==='admin'&&tab==='applications'&&<><section className="tb-dashboard-panel"><h2><Store size={17}/> طلبات التجار ({merchantApps.length})</h2>{merchantApps.map(app=><article className="tb-dashboard-application" key={app.id}><div><strong>{app.proposed_store_name}</strong><small>{app.city} · {app.contact_phone}</small><small>{new Date(app.created_at).toLocaleDateString('ar-JO')}</small></div><div><button type="button" onClick={()=>void reviewApplication('merchant',app.id,app.user_id,true)}><Check size={15}/> اعتماد</button><button type="button" className="danger" onClick={()=>void reviewApplication('merchant',app.id,app.user_id,false)}>رفض</button></div></article>)}{!merchantApps.length&&<p className="tb-dashboard-empty">لا توجد طلبات تجار معلّقة.</p>}</section><section className="tb-dashboard-panel"><h2><Truck size={17}/> طلبات المناديب ({courierApps.length})</h2>{courierApps.map(app=><article className="tb-dashboard-application" key={app.id}><div><strong>{app.vehicle_type} · {app.vehicle_plate}</strong><small>{app.city} · {app.alternate_phone||'لا يوجد هاتف بديل'}</small><small>{new Date(app.created_at).toLocaleDateString('ar-JO')}</small></div><div><button type="button" onClick={()=>void reviewApplication('courier',app.id,app.user_id,true)}><Check size={15}/> اعتماد</button><button type="button" className="danger" onClick={()=>void reviewApplication('courier',app.id,app.user_id,false)}>رفض</button></div></article>)}{!courierApps.length&&<p className="tb-dashboard-empty">لا توجد طلبات مناديب معلّقة.</p>}</section></>}
      {role==='admin'&&tab==='orders'&&<section className="tb-dashboard-panel"><h2><Package size={17}/> متابعة الطلبات</h2>{recentOrders.map(order=><div className="tb-dashboard-row" key={order.id}><div><strong>#{order.order_number}</strong><small>{new Date(order.created_at).toLocaleString('ar-JO')}</small></div><span>{statusText[order.status]||order.status}</span><b>{money(order.total_jod)}</b></div>)}</section>}
      {role==='admin'&&tab==='support'&&<section className="tb-dashboard-panel"><h2><Bell size={17}/> بلاغات الدعم المفتوحة</h2>{reports.map(report=><div className="tb-dashboard-row" key={report.id}><div><strong>{report.subject}</strong><small>{report.category} · {new Date(report.created_at).toLocaleDateString('ar-JO')}</small></div><span>{report.priority==='urgent'?'عاجل':report.priority==='high'?'مرتفع':report.status}</span></div>)}{!reports.length&&<p className="tb-dashboard-empty">لا توجد بلاغات مفتوحة.</p>}</section>}
      {role==='admin'&&tab==='ads'&&<section className="tb-dashboard-panel"><h2><Bell size={17}/> إدارة الإعلان الكتابي</h2><p className="tb-dashboard-help">تظهر الإعلانات بالتتابع في منتصف الشريط أسفل إعلانات الصور والفيديو، ويؤدي الضغط عليها إلى المتجر.</p>{adDraft.map((row,index)=><div className="tb-dashboard-ad" key={index}><input value={row.body} onChange={e=>setAdDraft(old=>old.map((item,i)=>i===index?{...item,body:e.target.value}:item))} placeholder="نص الإعلان"/><input aria-label="لون النص" type="color" value={row.color} onChange={e=>setAdDraft(old=>old.map((item,i)=>i===index?{...item,color:e.target.value}:item))}/><button type="button" onClick={()=>setAdDraft(old=>old.length>1?old.filter((_,i)=>i!==index):[{body:'',color:'#e8e2d9'}])}>حذف</button></div>)}<div className="tb-dashboard-actions"><button type="button" onClick={()=>setAdDraft(old=>[...old,{body:'',color:'#e8e2d9'}])}><Plus size={16}/> إضافة إعلان</button><button type="button" className="primary" onClick={()=>void saveAds()}>حفظ وإرسال الإشعارات</button></div></section>}
      {role==='merchant'&&<><section className="tb-dashboard-panel tb-dashboard-store"><h2><Store size={17}/> {store?.name||'متجرك'}</h2>{store?<div className="tb-dashboard-store-meta"><span>حالة المتجر: {store.status}</span><span>العمولة: {Number(store.commission_percent).toFixed(1)}%</span><span>عدد المنتجات: {products.length}</span></div>:<p>لا يوجد متجر معتمد مرتبط بهذا الحساب بعد.</p>}</section>{tab==='orders'&&<section className="tb-dashboard-panel"><h2><ClipboardList size={17}/> طلبات متجرك</h2>{merchantOrders.map(item=><article className="tb-dashboard-order-item" key={item.id}><div><strong>{item.product_name} × {item.quantity}</strong><small>طلب #{item.orders?.order_number||item.order_id.slice(0,8)} · {money(item.line_total_jod)}</small><small>حالة التجهيز: {statusText[item.merchant_status]||item.merchant_status||'جديد'}</small></div><div className="tb-dashboard-actions compact">{item.merchant_status==='new'&&<><button type="button" onClick={()=>void updateMerchantStatus(item,'accepted')}>قبول</button><button type="button" className="danger" onClick={()=>void updateMerchantStatus(item,'rejected')}>تعذر التوفير</button></>}{item.merchant_status==='accepted'&&<button type="button" onClick={()=>void updateMerchantStatus(item,'preparing')}>بدء التجهيز</button>}{item.merchant_status==='preparing'&&<button type="button" onClick={()=>void updateMerchantStatus(item,'ready_for_pickup')}>جاهز للاستلام</button>}</div></article>)}{!merchantOrders.length&&<p className="tb-dashboard-empty">لا توجد طلبات لمنتجات متجرك.</p>}</section>}{tab==='products'&&<section className="tb-dashboard-panel"><div className="tb-dashboard-panel-title"><h2><Boxes size={17}/> منتجات المتجر</h2><button type="button" onClick={()=>setShowProductForm(value=>!value)}><Plus size={16}/> إضافة منتج</button></div>{showProductForm&&<div className="tb-dashboard-product-form"><input placeholder="اسم المنتج" value={productDraft.name} onChange={e=>setProductDraft(v=>({...v,name:e.target.value}))}/><input placeholder="SKU (اختياري)" value={productDraft.sku} onChange={e=>setProductDraft(v=>({...v,sku:e.target.value}))}/><textarea placeholder="وصف المنتج" value={productDraft.description} onChange={e=>setProductDraft(v=>({...v,description:e.target.value}))}/><div><input type="number" min="0" step="0.01" placeholder="السعر بالدينار" value={productDraft.price} onChange={e=>setProductDraft(v=>({...v,price:e.target.value}))}/><input type="number" min="0" step="1" placeholder="المخزون" value={productDraft.stock} onChange={e=>setProductDraft(v=>({...v,stock:e.target.value}))}/></div><select value={productDraft.category_id} onChange={e=>setProductDraft(v=>({...v,category_id:e.target.value}))}><option value="">اختر التصنيف</option>{categories.map(category=><option key={category.id} value={category.id}>{category.name_ar||category.name_en||'تصنيف'}</option>)}</select><button type="button" className="primary" onClick={()=>void createProduct()}>حفظ كمسودة</button></div>}{products.map(product=><div className="tb-dashboard-row" key={product.id}><div><strong>{product.name}</strong><small>{product.sku||'بدون SKU'} · المخزون {product.stock_quantity}</small></div><span>{statusText[product.status]||product.status}</span><b>{money(product.price_jod)}</b></div>)}{!products.length&&<p className="tb-dashboard-empty">لا توجد منتجات لهذا المتجر.</p>}</section>}</>}
      {role==='courier'&&tab==='deliveries'&&<section className="tb-dashboard-panel"><h2><Truck size={17}/> الشحنات المسندة إليك</h2>{shipments.map(shipment=>{const address=shipment.orders?.addresses;const next=shipment.status==='assigned'?'collecting':shipment.status==='collecting'?'at_hub':shipment.status==='at_hub'?'out_for_delivery':shipment.status==='out_for_delivery'?'delivered':null;return <article className="tb-dashboard-shipment" key={shipment.id}><div className="tb-dashboard-row"><div><strong>طلب #{shipment.orders?.order_number||shipment.order_id.slice(0,8)}</strong><small>{statusText[shipment.status]||shipment.status}</small></div><b>{money(shipment.orders?.total_jod)}</b></div>{address&&<div className="tb-dashboard-address"><strong>{address.recipient_name} · {address.phone}</strong><span>{address.city}، {address.area}، {address.street}{address.building?'، '+address.building:''}</span>{address.latitude!=null&&address.longitude!=null&&<a href={`https://www.google.com/maps/dir/?api=1&destination=${address.latitude},${address.longitude}`} target="_blank" rel="noreferrer"><MapPin size={15}/> فتح مسار التوصيل</a>}</div>}{next==='delivered'&&<input className="tb-dashboard-otp" inputMode="numeric" maxLength={6} placeholder="رمز التسليم المكوّن من 6 أرقام" value={otpByShipment[shipment.id]||''} onChange={e=>setOtpByShipment(old=>({...old,[shipment.id]:e.target.value.replace(/\D/g,'').slice(0,6)}))}/ >}{next&&<button type="button" className="tb-dashboard-next" onClick={()=>void updateShipment(shipment,next)}>{next==='collecting'?'تأكيد استلام الشحنة':next==='at_hub'?'تأكيد الوصول لمركز التجهيز':next==='out_for_delivery'?'بدء التوصيل':'تأكيد التسليم وإغلاق الطلب'}</button>}</article>})}{!shipments.length&&<p className="tb-dashboard-empty">لا توجد شحنات مسندة إليك حالياً.</p>}</section>}
      {role==='courier'&&tab==='earnings'&&<section className="tb-dashboard-panel"><h2><Wallet size={17}/> مستحقات التوصيل</h2><div className="tb-dashboard-stats two"><article><strong>{money(earnings.reduce((sum,row)=>sum+Number(row.amount_jod),0))}</strong><span>إجمالي المستحقات المسجلة</span></article><article><strong>{money(earnings.filter(row=>row.status==='pending').reduce((sum,row)=>sum+Number(row.amount_jod),0))}</strong><span>قيد التسوية</span></article></div>{earnings.map(row=><div className="tb-dashboard-row" key={row.id}><div><strong>{money(row.amount_jod)}</strong><small>{new Date(row.earned_at).toLocaleDateString('ar-JO')}</small></div><span>{row.status==='paid'?'مدفوع':'مستحق'}</span></div>)}</section>}
    </>}
    <footer className="tb-dashboard-footer"><button type="button" onClick={onOpenStore}><Store size={16}/> فتح المتجر</button><button type="button" onClick={()=>void load()}><RefreshCw size={15}/> تحديث البيانات</button></footer>
    {notice&&<div className="tb-dashboard-toast">{notice}</div>}
  </section>
}
