import { useCallback, useEffect, useMemo, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Json } from './lib/database.types'
import { ArrowRight, BarChart3, BadgeCheck, Coins, Gift, Mail, MessageCircle, RefreshCw, Save, Settings, ShieldCheck, Ticket, Users, X } from 'lucide-react'
import SupportCenter from './SupportCenter'
import './platform-services.css'

type Client = SupabaseClient<Database>
type Role = 'buyer' | 'merchant' | 'courier' | 'admin'
type Props = { client: Client; userId: string; role: Role; onClose: () => void }
type Row = Record<string, any>
const money = (v: unknown) => Number(v || 0).toFixed(2) + ' د.أ'
const termsVersion = '2026-12-04-v1'
const labels: Record<string,string> = { pending:'قيد المراجعة', approved:'تمت الموافقة', rejected:'مرفوض', fulfilled:'مكتمل', accepted:'قبله التاجر' }

export default function PlatformServices({client,userId,role,onClose}:Props) {
 const tabs=useMemo(()=>role==='admin'?[['loyalty','النقاط والمكافآت'],['programs','موافقات التجار'],['requests','تعديل الحسابات'],['marketing','التسويق'],['coupons','تقارير الكوبونات'],['analytics','تحليلات المبيعات'],['settings','إعدادات المنصة'],['support','الدعم الفني']]:role==='merchant'?[['programs','موافقات البرامج'],['requests','تعديل بيانات المتجر'],['loyalty','طلبات استبدال النقاط'],['support','الدعم الفني']]:role==='courier'?[['requests','تعديل بيانات المندوب'],['support','الدعم الفني']]:[['loyalty','نقاطي ومكافآتي'],['marketing','التسويق'],['support','الدعم الفني']],[role])
 const [tab,setTab]=useState(tabs[0][0]),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[supportOpen,setSupportOpen]=useState(false)
 const [storeId,setStoreId]=useState(''),[storeName,setStoreName]=useState('')
 const [loyalty,setLoyalty]=useState({balance:0,lifetime_earned:0}),[transactions,setTransactions]=useState<Row[]>([]),[rewards,setRewards]=useState<Row[]>([]),[addresses,setAddresses]=useState<Row[]>([]),[addressId,setAddressId]=useState(''),[redemptionNotice,setRedemptionNotice]=useState('')
 const [rewardProducts,setRewardProducts]=useState<Row[]>([]),[rewardProductId,setRewardProductId]=useState(''),[rewardExpiry,setRewardExpiry]=useState(30),[redemptions,setRedemptions]=useState<Row[]>([])
 const [acceptance,setAcceptance]=useState({platform_terms_accepted:false,coupons_accepted:false,loyalty_accepted:false})
 const [requests,setRequests]=useState<Row[]>([]),[requestDraft,setRequestDraft]=useState<Record<string,string>>({}),[requestNote,setRequestNote]=useState<Record<string,string>>({})
 const [marketing,setMarketing]=useState({email:'',consent:false,exists:false}),[contacts,setContacts]=useState<Row[]>([])
 const [coupons,setCoupons]=useState<Row[]>([]),[buyers,setBuyers]=useState<Row[]>([]),[selectedCoupon,setSelectedCoupon]=useState(''),[selectedBuyer,setSelectedBuyer]=useState(''),[couponReport,setCouponReport]=useState<Row[]>([]),[couponAssignments,setCouponAssignments]=useState<Row[]>([]),[programAcceptances,setProgramAcceptances]=useState<Row[]>([])
 const [sales,setSales]=useState<Row[]>([]),[settings,setSettings]=useState<Record<string,any>>({}),[settingKeys,setSettingKeys]=useState<string[]>([]),[settingsLoaded,setSettingsLoaded]=useState(false)
 const notify=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(''),3500)}
 const load=useCallback(async()=>{
  setBusy(true)
  try{
   if(role==='merchant'){const {data}=await client.from('stores').select('id,name,description,contact_phone,alternate_phone,city,address').eq('owner_id',userId).maybeSingle();if(data){setStoreId(data.id);setStoreName(data.name);setRequestDraft(v=>Object.keys(v).length?v:{name:data.name||'',description:data.description||'',contact_phone:data.contact_phone||'',alternate_phone:data.alternate_phone||'',city:data.city||'',address:data.address||''})}}
   if(role==='buyer'){
    const [{data:a},{data:t},{data:r},{data:ad},{data:u}]=await Promise.all([
     client.from('loyalty_accounts').select('balance,lifetime_earned').eq('user_id',userId).maybeSingle(),
     client.from('loyalty_transactions').select('id,points_change,kind,description,created_at,order_id').eq('user_id',userId).order('created_at',{ascending:false}).limit(60),
     client.from('loyalty_rewards').select('id,product_id,store_id,points_cost,reward_value_jod,expires_at,products(name,price_jod,stock_quantity,product_images(image_url)),stores(name)').eq('is_active',true).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}),
     client.from('addresses').select('id,label,city,area,is_default').eq('user_id',userId).order('is_default',{ascending:false}),
     client.auth.getUser()
    ])
    setLoyalty(a||{balance:0,lifetime_earned:0});setTransactions(t||[]);setRewards(r||[]);setAddresses(ad||[])
    if(ad?.length)setAddressId(ad.find(x=>x.is_default)?.id||ad[0].id)
    const email=u.user?.email||'',{data:c}=await (client as any).from('marketing_contacts').select('email,email_consent').eq('user_id',userId).maybeSingle()
    setMarketing({email:c?.email||email,consent:!!c?.email_consent,exists:!!c})
   }
   if(role==='merchant'&&storeId){
    const [{data:p},{data:r}]=await Promise.all([
     client.from('merchant_program_acceptances').select('*').eq('store_id',storeId).maybeSingle(),
     client.from('loyalty_redemptions').select('id,user_id,reward_id,points_spent,status,merchant_note,created_at,order_id,loyalty_rewards(products(name),stores(name))').order('created_at',{ascending:false}).limit(80)
    ])
    setAcceptance({platform_terms_accepted:!!p?.platform_terms_accepted,coupons_accepted:!!p?.coupons_accepted,loyalty_accepted:!!p?.loyalty_accepted});setRedemptions((r||[]) as Row[])
   }
   if(role==='admin'){
    setSettingsLoaded(false)
    const [{data:q},{data:c},{data:co},{data:b},{data:cr},{data:s},{data:st,error:settingsError},{data:pr},{data:rw},{data:ca},{data:mp},{data:lr}]=await Promise.all([
     (client as any).from('account_change_requests').select('*').order('created_at',{ascending:false}).limit(150),
     (client as any).from('marketing_contacts').select('user_id,email,email_consent,created_at').order('created_at',{ascending:false}).limit(500),
     client.from('coupons').select('id,code,title,is_active').order('created_at',{ascending:false}).limit(300),
     client.from('profiles').select('id,full_name,phone').eq('role','buyer').order('full_name').limit(500),
     client.from('coupon_redemptions').select('id,coupon_id,user_id,order_id,discount_jod,redeemed_at,coupons(title,code)').order('redeemed_at',{ascending:false}).limit(500),
     client.from('product_sales_metrics').select('product_id,delivered_units,delivered_orders,updated_at,products(name,price_jod)').order('delivered_units',{ascending:false}).limit(100),
     client.from('platform_settings').select('key,value').order('key'),
     client.from('products').select('id,name,store_id,price_jod,stock_quantity,stores(name)').eq('status','active').eq('price_jod',5).gt('stock_quantity',0).limit(300),
     client.from('loyalty_rewards').select('id,product_id,store_id,points_cost,reward_value_jod,is_active,expires_at,products(name),stores(name)').order('created_at',{ascending:false}).limit(100),
     client.from('coupon_assignments').select('coupon_id,user_id,assigned_at,coupons(title,code),profiles(full_name,phone)').order('assigned_at',{ascending:false}).limit(500),
     client.from('merchant_program_acceptances').select('store_id,owner_id,coupons_accepted,loyalty_accepted,platform_terms_accepted,terms_version,accepted_at,stores(name)').order('accepted_at',{ascending:false}).limit(300),
     client.from('loyalty_redemptions').select('id,user_id,reward_id,points_spent,status,merchant_note,created_at,order_id,loyalty_rewards(products(name),stores(name))').order('created_at',{ascending:false}).limit(500)
    ])
    setRequests((q||[]) as Row[]);setContacts((c||[]) as Row[]);setCoupons((co||[]) as Row[]);setBuyers((b||[]) as Row[]);setCouponReport((cr||[]) as Row[]);setSales((s||[]) as Row[]);setRewards((rw||[]) as Row[]);setCouponAssignments((ca||[]) as Row[]);setProgramAcceptances((mp||[]) as Row[]);setRedemptions((lr||[]) as Row[])
    const sm:Record<string,any>={};for(const x of st||[])sm[x.key]=x.value;setSettings(sm);setSettingKeys((st||[]).map(x=>x.key));setSettingsLoaded(!settingsError&&!!sm.delivery_options&&!!sm.delivery)
    const storeIds=Array.from(new Set((pr||[]).map(x=>x.store_id)))
    const {data:pa}=storeIds.length?await client.from('merchant_program_acceptances').select('store_id,loyalty_accepted').in('store_id',storeIds):{data:[]}
    const allowed=new Set((pa||[]).filter(x=>x.loyalty_accepted).map(x=>x.store_id));setRewardProducts(((pr||[]).filter(x=>allowed.has(x.store_id))) as Row[])
   }
   if(role==='merchant'||role==='courier'){const {data:q}=await (client as any).from('account_change_requests').select('*').eq('user_id',userId).order('created_at',{ascending:false}).limit(30);setRequests((q||[]) as Row[]);if(role==='courier'){const {data:app}=await client.from('courier_applications').select('alternate_phone,vehicle_type,vehicle_plate,city').eq('user_id',userId).maybeSingle();if(app)setRequestDraft(v=>Object.keys(v).length?v:{alternate_phone:app.alternate_phone||'',vehicle_type:app.vehicle_type||'',vehicle_plate:app.vehicle_plate||'',city:app.city||''})}}
  }catch{notify('تعذر تحميل بعض بيانات البرامج والخدمات')}
  finally{setBusy(false)}
 },[client,role,userId,storeId])
 useEffect(()=>{void load()},[load])
 const saveProgram=async()=>{
  if(!storeId){notify('لم يتم العثور على متجر مرتبط بالحساب');return}
  if(!acceptance.platform_terms_accepted){notify('يجب قبول شروط منصة TOOR BE أولاً');return}
  const {error}=await client.from('merchant_program_acceptances').upsert({store_id:storeId,owner_id:userId,terms_version:termsVersion,accepted_at:new Date().toISOString(),updated_at:new Date().toISOString(),...acceptance})
  if(error){notify('تعذر حفظ الموافقات: '+error.message);return}notify('تم حفظ موافقات برامج المتجر')
 }
 const submitChange=async()=>{
  const required=role==='merchant'?['name','contact_phone','city','address']:['alternate_phone','vehicle_type','vehicle_plate','city']
  if(required.some(k=>!(requestDraft[k]||'').trim())){notify('أكمل الحقول الأساسية قبل إرسال الطلب');return}
  const payload=role==='merchant'?{name:requestDraft.name,description:requestDraft.description||'',contact_phone:requestDraft.contact_phone,alternate_phone:requestDraft.alternate_phone||'',city:requestDraft.city,address:requestDraft.address}:{alternate_phone:requestDraft.alternate_phone,vehicle_type:requestDraft.vehicle_type,vehicle_plate:requestDraft.vehicle_plate,city:requestDraft.city}
  const {error}=await (client as any).from('account_change_requests').insert({user_id:userId,account_role:role,requested_data:payload as unknown as Json})
  if(error){notify('تعذر إرسال طلب التعديل: '+error.message);return}setRequestDraft({});notify('تم إرسال طلب التعديل إلى الإدارة');void load()
 }
 const reviewChange=async(row:Row,approve:boolean)=>{
  setBusy(true)
  if(approve){
   const d=row.requested_data||{}
   const result=row.account_role==='merchant'
    ? await client.from('stores').update({name:d.name,description:d.description||null,contact_phone:d.contact_phone,alternate_phone:d.alternate_phone||null,city:d.city,address:d.address,updated_at:new Date().toISOString()}).eq('owner_id',row.user_id).select('id').maybeSingle()
    : await client.from('courier_applications').update({alternate_phone:d.alternate_phone,vehicle_type:d.vehicle_type,vehicle_plate:d.vehicle_plate,city:d.city,updated_at:new Date().toISOString()}).eq('user_id',row.user_id).select('id').maybeSingle()
   if(result.error||!result.data){setBusy(false);notify('تعذر تطبيق التعديلات: '+(result.error?.message||'لم يتم العثور على سجل الحساب'));return}
  }
  const {error}=await (client as any).from('account_change_requests').update({status:approve?'approved':'rejected',admin_note:requestNote[row.id]||null,reviewed_by:userId,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',row.id).eq('status','pending')
  setBusy(false);if(error){notify('تعذر تحديث الطلب: '+error.message);return}notify(approve?'تم اعتماد التعديلات':'تم رفض الطلب');void load()
 }
 const saveMarketing=async()=>{
  const email=marketing.email.trim()
  if(marketing.consent&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)){notify('أدخل بريداً إلكترونياً صحيحاً');return}
  const payload={email:email||'no-reply@invalid.local',email_consent:marketing.consent,updated_at:new Date().toISOString()}
  const result=marketing.exists?await (client as any).from('marketing_contacts').update(payload).eq('user_id',userId):marketing.consent?await (client as any).from('marketing_contacts').insert({user_id:userId,...payload}):{error:null}
  if(result.error){notify('تعذر حفظ التفضيلات: '+result.error.message);return}
  setMarketing(v=>({...v,exists:v.exists||v.consent}));notify(marketing.consent?'تم تفعيل الموافقة التسويقية':'تم إلغاء الموافقة التسويقية');void load()
 }
 const createReward=async()=>{
  const p=rewardProducts.find(x=>x.id===rewardProductId);if(!p){notify('اختر منتجاً بقيمة 5 دنانير من متجر وافق على برنامج النقاط');return}
  const {error}=await client.from('loyalty_rewards').insert({product_id:p.id,store_id:p.store_id,points_cost:1000,reward_value_jod:5,is_active:true,expires_at:new Date(Date.now()+rewardExpiry*86400000).toISOString()})
  if(error){notify('تعذر نشر المكافأة: '+error.message);return}setRewardProductId('');notify('تم نشر مكافأة 1000 نقطة');void load()
 }
 const toggleReward=async(row:Row)=>{const {error}=await client.from('loyalty_rewards').update({is_active:!row.is_active}).eq('id',row.id);if(error){notify('تعذر تحديث المكافأة');return}notify('تم تحديث حالة المكافأة');void load()}
 const redeem=async(id:string)=>{
  if(!addressId){notify('أضف عنوان توصيل أولاً');return}setBusy(true)
  const {data,error}=await client.rpc('redeem_loyalty_reward',{p_reward_id:id,p_address_id:addressId});setBusy(false)
  if(error){notify('تعذر استبدال النقاط: '+error.message);return}
  const r=data?.[0];setRedemptionNotice(r?'الطلب #'+r.order_number+' · رمز التسليم '+r.delivery_otp+' · رسوم التوصيل '+money(r.total_jod):'تم إرسال طلب الاستبدال');notify('تم استبدال النقاط');void load()
 }
 const assignCoupon=async()=>{if(!selectedCoupon||!selectedBuyer){notify('اختر كوبوناً ومشترياً');return}const {count:existingCount,error:countError}=await client.from('coupon_assignments').select('user_id',{count:'exact',head:true}).eq('coupon_id',selectedCoupon);if(countError){notify('تعذر التحقق من تخصيصات الكوبون');return}const {error:targetError}=await client.from('coupons' as any).update({is_targeted:true}).eq('id',selectedCoupon);if(targetError){notify('تعذر تحويل الكوبون إلى كوبون مخصص');return}const {error}=await client.from('coupon_assignments').insert({coupon_id:selectedCoupon,user_id:selectedBuyer});if(error){if((existingCount||0)===0)await client.from('coupons' as any).update({is_targeted:false}).eq('id',selectedCoupon);notify('تعذر تخصيص الكوبون: '+error.message);return}notify('تم تخصيص الكوبون للمشتري، ولن يظهر لغير المستفيدين');void load()}
 const removeCouponAssignment=async(row:Row)=>{const {count,error:countError}=await client.from('coupon_assignments').select('user_id',{count:'exact',head:true}).eq('coupon_id',row.coupon_id).neq('user_id',row.user_id);if(countError){notify('تعذر التحقق من بقية المستفيدين');return}if((count||0)===0){const {error:disableError}=await client.from('coupons').update({is_active:false}).eq('id',row.coupon_id);if(disableError){notify('تعذر إيقاف الكوبون قبل إلغاء آخر تخصيص');return}}const {error}=await client.from('coupon_assignments').delete().eq('coupon_id',row.coupon_id).eq('user_id',row.user_id);if(error){notify('تعذر إلغاء تخصيص الكوبون: '+error.message);return}notify((count||0)===0?'تم إلغاء آخر تخصيص وإيقاف الكوبون حتى لا يصبح عاماً':'تم إلغاء تخصيص الكوبون');void load()}
 const saveSettings=async()=>{
  if(!settingsLoaded||!settings.delivery_options||!settings.delivery){notify('تعذر تحميل إعدادات التوصيل الأصلية؛ أعد تحديث البيانات قبل الحفظ');return}
  if(Number(settings.delivery_options?.standard_fee_jod??3)<=0){notify('رسوم التوصيل العادي يجب أن تكون أكبر من صفر للحفاظ على تمييز التوصيل المجاني');return}
  const {error}=await client.from('platform_settings').upsert({key:'delivery_options',value:(settings.delivery_options||{}) as Json,updated_at:new Date().toISOString()})
  if(error){notify('تعذر حفظ خيارات التوصيل: '+error.message);return}
  const delivery={...(settings.delivery||{}),default_fee_jod:Number(settings.delivery_options?.standard_fee_jod??3)}
  const {error:deliveryError}=await client.from('platform_settings').upsert({key:'delivery',value:delivery as Json,updated_at:new Date().toISOString()})
  if(deliveryError){notify('تم حفظ خيارات التوصيل لكن تعذرت مزامنة الرسوم الافتراضية');return}
  notify('تم حفظ إعدادات التوصيل وتطبيقها على الطلبات الجديدة');void load()
 }
 const changeSetting=(key:string,field:string,value:any)=>setSettings(old=>({...old,[key]:{...(old[key]||{}),[field]:value}}))
 const field=(label:string,key:string)=> <label className="ps-field">{label}<input value={requestDraft[key]||''} onChange={e=>setRequestDraft(v=>({...v,[key]:e.target.value}))}/></label>
 return <section className="ps-shell" dir="rtl">
  <header className="ps-header"><div><small>TOOR BE · البرامج والخدمات</small><h2>مركز الخدمات</h2></div><button onClick={onClose} aria-label="إغلاق"><X size={19}/></button></header>
  <nav className="ps-tabs">{tabs.map(([key,label])=><button key={key} className={tab===key?'active':''} onClick={()=>setTab(key)}>{label}</button>)}</nav>
  {notice&&<p className="ps-notice">{notice}</p>}{busy&&<p className="ps-muted">جارٍ تحديث البيانات...</p>}
  {tab==='loyalty'&&role==='buyer'&&<div className="ps-panel"><h3><Coins size={18}/> برنامج النقاط</h3><div className="ps-balance"><strong>{loyalty.balance.toLocaleString('ar-JO')}</strong><span>رصيد النقاط</span><small>إجمالي المكتسب: {loyalty.lifetime_earned.toLocaleString('ar-JO')}</small></div><p className="ps-help">تضاف النقاط بعد تسليم الطلب: 100 نقطة من 10 د.أ، و200 نقطة من 100 د.أ، و300 نقطة من 200 د.أ، بعد خصم الكوبون.</p><h4>المكافآت المتاحة</h4>{addresses.length?<label className="ps-field">عنوان استلام المكافأة<select value={addressId} onChange={e=>setAddressId(e.target.value)}>{addresses.map(a=><option key={a.id} value={a.id}>{a.label} · {a.city} · {a.area}</option>)}</select></label>:<p className="ps-muted">أضف عنواناً قبل استبدال النقاط.</p>}{rewards.map(r=><article className="ps-row" key={r.id}><div><strong>{r.products?.name||'مكافأة TOOR BE'}</strong><small>{r.stores?.name||'متجر مشارك'} · 1000 نقطة · قيمة 5 د.أ</small><small>تنتهي {new Date(r.expires_at).toLocaleDateString('ar-JO')}</small></div><button disabled={busy||loyalty.balance<1000||!addresses.length} onClick={()=>void redeem(r.id)}>استبدال</button></article>)}{!rewards.length&&<p className="ps-muted">لا توجد مكافآت منشورة حالياً.</p>}{redemptionNotice&&<p className="ps-notice">{redemptionNotice}</p>}<h4>سجل النقاط</h4>{transactions.map(r=><article className="ps-row" key={r.id}><div><strong>{r.description||r.kind}</strong><small>{new Date(r.created_at).toLocaleString('ar-JO')}</small></div><b className={r.points_change>0?'ps-positive':'ps-negative'}>{r.points_change>0?'+':''}{r.points_change}</b></article>)}{!transactions.length&&<p className="ps-muted">لا يوجد سجل نقاط حتى الآن.</p>}</div>}
  {tab==='loyalty'&&role==='admin'&&<div className="ps-panel"><h3><Gift size={18}/> إدارة مكافآت النقاط</h3><p className="ps-help">المكافأة المعتمدة بقاعدة البيانات: منتج بقيمة 5 د.أ مقابل 1000 نقطة. لا تظهر إلا بعد موافقة المتجر على البرنامج.</p><label className="ps-field">المنتج المؤهل<select value={rewardProductId} onChange={e=>setRewardProductId(e.target.value)}><option value="">اختر منتجاً بقيمة 5 د.أ</option>{rewardProducts.map(p=><option key={p.id} value={p.id}>{p.name} · {p.stores?.name||'متجر'} · مخزون {p.stock_quantity}</option>)}</select></label><label className="ps-field">صلاحية المكافأة بالأيام<input type="number" min="1" max="365" value={rewardExpiry} onChange={e=>setRewardExpiry(Math.max(1,Math.min(365,Number(e.target.value))))}/></label><button className="ps-primary" onClick={()=>void createReward()}>نشر مكافأة 1000 نقطة</button>{rewards.map(r=><article className="ps-row" key={r.id}><div><strong>{r.products?.name||r.product_id}</strong><small>1000 نقطة · {money(r.reward_value_jod)} · {new Date(r.expires_at).toLocaleDateString('ar-JO')}</small></div><button onClick={()=>void toggleReward(r)}>{r.is_active?'إيقاف':'تفعيل'}</button></article>)}</div>}
  {tab==='loyalty'&&role==='admin'&&<div className="ps-panel"><h3>طلبات استبدال النقاط</h3>{redemptions.map(r=><article className="ps-row" key={r.id}><div><strong>{r.loyalty_rewards?.products?.name||'مكافأة'}</strong><small>{r.points_spent} نقطة · {labels[r.status]||r.status} · {r.user_id.slice(0,8)}</small><small>{new Date(r.created_at).toLocaleString('ar-JO')}</small></div><span>{r.order_id?.slice(0,8)||'—'}</span></article>)}{!redemptions.length&&<p className="ps-muted">لا توجد طلبات استبدال.</p>}</div>}
  {tab==='loyalty'&&role==='merchant'&&<div className="ps-panel"><h3><Gift size={18}/> طلبات استبدال النقاط</h3>{redemptions.map(r=><article className="ps-row" key={r.id}><div><strong>{r.loyalty_rewards?.products?.name||'منتج المكافأة'}</strong><small>{r.points_spent} نقطة · {labels[r.status]||r.status} · {new Date(r.created_at).toLocaleDateString('ar-JO')}</small></div><span>{r.order_id?'طلب مرتبط':'—'}</span></article>)}{!redemptions.length&&<p className="ps-muted">لا توجد طلبات استبدال.</p>}</div>}
  {tab==='programs'&&role==='admin'&&<div className="ps-panel"><h3><BadgeCheck size={18}/> موافقات التجار المسجلة</h3>{programAcceptances.map(r=><article className="ps-row" key={r.store_id}><div><strong>{r.stores?.name||r.store_id.slice(0,8)}</strong><small>شروط المنصة: {r.platform_terms_accepted?'موافق':'غير موافق'} · الكوبونات: {r.coupons_accepted?'موافق':'غير موافق'} · النقاط: {r.loyalty_accepted?'موافق':'غير موافق'}</small><small>الإصدار {r.terms_version} · {new Date(r.accepted_at).toLocaleDateString('ar-JO')}</small></div></article>)}{!programAcceptances.length&&<p className="ps-muted">لا توجد موافقات مسجلة.</p>}</div>}
  {tab==='programs'&&role==='merchant'&&<div className="ps-panel"><h3><BadgeCheck size={18}/> موافقات المتجر</h3><p className="ps-help">تأكيد الشروط مطلوب لاستقبال الطلبات والمشاركة في حملات الكوبونات ومكافآت النقاط. تحفظ الموافقات مع إصدار الشروط وتاريخ القبول.</p><label className="ps-check"><input type="checkbox" checked={acceptance.platform_terms_accepted} onChange={e=>setAcceptance(v=>({...v,platform_terms_accepted:e.target.checked}))}/> أوافق على شروط منصة TOOR BE لاستقبال الطلبات</label><label className="ps-check"><input type="checkbox" checked={acceptance.coupons_accepted} onChange={e=>setAcceptance(v=>({...v,coupons_accepted:e.target.checked}))}/> أوافق على حملات الكوبونات والخصومات</label><label className="ps-check"><input type="checkbox" checked={acceptance.loyalty_accepted} onChange={e=>setAcceptance(v=>({...v,loyalty_accepted:e.target.checked}))}/> أوافق على برنامج نقاط ومكافآت TOOR BE</label><small className="ps-muted">إصدار الشروط: {termsVersion} · {storeName||storeId}</small><button className="ps-primary" disabled={busy} onClick={()=>void saveProgram()}><Save size={16}/> حفظ الموافقات</button></div>}
  {tab==='requests'&&role!=='admin'&&<div className="ps-panel"><h3><RefreshCw size={18}/> طلب تعديل البيانات</h3><p className="ps-help">لن تتغير بيانات المتجر أو المندوب إلا بعد مراجعة الإدارة والموافقة.</p>{role==='merchant'?<>{field('اسم المتجر','name')}{field('رقم التواصل','contact_phone')}{field('هاتف بديل','alternate_phone')}{field('المدينة','city')}{field('العنوان','address')}<label className="ps-field">وصف المتجر<textarea value={requestDraft.description||''} onChange={e=>setRequestDraft(v=>({...v,description:e.target.value}))}/></label></>:<>{field('الهاتف البديل','alternate_phone')}{field('نوع المركبة','vehicle_type')}{field('رقم اللوحة','vehicle_plate')}{field('المدينة','city')}</>}<button className="ps-primary" onClick={()=>void submitChange()}>إرسال طلب التعديل</button><h4>طلباتك السابقة</h4>{requests.map(r=><article className="ps-row" key={r.id}><div><strong>{labels[r.status]||r.status}</strong><small>{new Date(r.created_at).toLocaleString('ar-JO')}</small>{r.admin_note&&<small>ملاحظة الإدارة: {r.admin_note}</small>}</div></article>)}{!requests.length&&<p className="ps-muted">لا توجد طلبات سابقة.</p>}</div>}
  {tab==='requests'&&role==='admin'&&<div className="ps-panel"><h3><ShieldCheck size={18}/> طلبات تعديل الحسابات</h3>{requests.filter(r=>r.status==='pending').map(r=><article className="ps-card" key={r.id}><strong>{r.account_role==='merchant'?'تعديل بيانات تاجر':'تعديل بيانات مندوب'}</strong><small>الحساب: {r.user_id}</small><pre>{JSON.stringify(r.requested_data,null,2)}</pre><label className="ps-field">ملاحظة الإدارة<textarea value={requestNote[r.id]||''} onChange={e=>setRequestNote(v=>({...v,[r.id]:e.target.value}))}/></label><div className="ps-actions"><button onClick={()=>void reviewChange(r,true)}>اعتماد وتطبيق البيانات</button><button className="ps-danger" onClick={()=>void reviewChange(r,false)}>رفض الطلب</button></div></article>)}{!requests.some(r=>r.status==='pending')&&<p className="ps-muted">لا توجد طلبات تعديل معلقة.</p>}<h4>سجل الطلبات السابقة</h4>{requests.filter(r=>r.status!=='pending').map(r=><article className="ps-row" key={r.id}><div><strong>{r.account_role==='merchant'?'تاجر':'مندوب'} · {labels[r.status]||r.status}</strong><small>{new Date(r.created_at).toLocaleString('ar-JO')}</small>{r.admin_note&&<small>ملاحظة: {r.admin_note}</small>}</div></article>)}{!requests.some(r=>r.status!=='pending')&&<p className="ps-muted">لا يوجد سجل سابق.</p>}</div>}
  {tab==='marketing'&&role==='buyer'&&<div className="ps-panel"><h3><Mail size={18}/> تفضيلات الرسائل التسويقية</h3><p className="ps-help">يمكنك الموافقة على استقبال العروض عبر البريد أو إلغاء الموافقة في أي وقت.</p><label className="ps-field">البريد الإلكتروني<input type="email" value={marketing.email} onChange={e=>setMarketing(v=>({...v,email:e.target.value}))}/></label><label className="ps-check"><input type="checkbox" checked={marketing.consent} onChange={e=>setMarketing(v=>({...v,consent:e.target.checked}))}/> أوافق على استقبال رسائل TOOR BE التسويقية</label><button className="ps-primary" onClick={()=>void saveMarketing()}>حفظ التفضيلات</button></div>}
  {tab==='marketing'&&role==='admin'&&<div className="ps-panel"><h3><Users size={18}/> قائمة المشتركين بالتسويق</h3><div className="ps-balance"><strong>{contacts.filter(r=>r.email_consent).length}</strong><span>موافقة تسويقية فعالة</span></div>{contacts.map(r=><article className="ps-row" key={r.user_id}><div><strong>{r.email}</strong><small>{new Date(r.created_at).toLocaleDateString('ar-JO')}</small></div><span>{r.email_consent?'موافق':'ألغى الاشتراك'}</span></article>)}</div>}
  {tab==='coupons'&&role==='admin'&&<div className="ps-panel"><h3><Ticket size={18}/> تقارير وتخصيص الكوبونات</h3><label className="ps-field">الكوبون<select value={selectedCoupon} onChange={e=>setSelectedCoupon(e.target.value)}><option value="">اختر كوبوناً</option>{coupons.filter(r=>r.is_active).map(r=><option key={r.id} value={r.id}>{r.title} · {r.code}</option>)}</select></label><label className="ps-field">المشتري<select value={selectedBuyer} onChange={e=>setSelectedBuyer(e.target.value)}><option value="">اختر مشترياً</option>{buyers.map(r=><option key={r.id} value={r.id}>{r.full_name||'مشتري'} · {r.phone||r.id.slice(0,8)}</option>)}</select></label><button className="ps-primary" onClick={()=>void assignCoupon()}>تخصيص الكوبون للمشتري</button><h4>الكوبونات المخصصة لمستخدمين ({couponAssignments.length})</h4>{couponAssignments.map(r=><article className="ps-row" key={r.coupon_id+'-'+r.user_id}><div><strong>{r.coupons?.title||r.coupons?.code||'كوبون'}</strong><small>{r.profiles?.full_name||r.user_id.slice(0,8)} · {r.profiles?.phone||''}</small><small>{new Date(r.assigned_at).toLocaleDateString('ar-JO')}</small></div><button onClick={()=>void removeCouponAssignment(r)}>إلغاء التخصيص</button></article>)}<h4>سجل الاستخدام ({couponReport.length})</h4>{couponReport.map(r=><article className="ps-row" key={r.id}><div><strong>{r.coupons?.title||r.coupons?.code||'كوبون'}</strong><small>مستخدم: {r.user_id.slice(0,8)} · طلب: {r.order_id.slice(0,8)}</small><small>{new Date(r.redeemed_at).toLocaleString('ar-JO')}</small></div><b>{money(r.discount_jod)}</b></article>)}{!couponReport.length&&<p className="ps-muted">لا توجد عمليات استخدام مسجلة.</p>}</div>}
  {tab==='analytics'&&role==='admin'&&<div className="ps-panel"><h3><BarChart3 size={18}/> أداء المنتجات المباعة</h3>{sales.map(r=><article className="ps-row" key={r.product_id}><div><strong>{r.products?.name||r.product_id}</strong><small>طلبات مكتملة: {r.delivered_orders} · آخر تحديث {new Date(r.updated_at).toLocaleDateString('ar-JO')}</small></div><b>{Number(r.delivered_units).toLocaleString('ar-JO')} قطعة</b></article>)}{!sales.length&&<p className="ps-muted">لا توجد مبيعات مسلّمة مسجلة.</p>}</div>}
  {tab==='settings'&&role==='admin'&&<div className="ps-panel"><h3><Settings size={18}/> إعدادات المنصة</h3><p className="ps-help">تعديل القيم التشغيلية المحفوظة في قاعدة البيانات، مع إبقاء الإعدادات الأخرى كما هي.</p><h4>التوصيل</h4><label className="ps-field">رسوم التوصيل العادي<input type="number" min="0.01" step=".01" value={settings.delivery_options?.standard_fee_jod??3} onChange={e=>changeSetting('delivery_options','standard_fee_jod',Number(e.target.value))}/></label><label className="ps-field">مدة العادي (أيام عمل)<input type="number" min="1" max="30" value={settings.delivery_options?.standard_business_days??3} onChange={e=>changeSetting('delivery_options','standard_business_days',Number(e.target.value))}/></label><label className="ps-field">رسوم التوصيل السريع<input type="number" min="0" step=".5" value={settings.delivery_options?.express_fee_jod??6} onChange={e=>changeSetting('delivery_options','express_fee_jod',Number(e.target.value))}/></label><label className="ps-field">مدة السريع (أيام عمل)<input type="number" min="1" max="30" value={settings.delivery_options?.express_business_days??1} onChange={e=>changeSetting('delivery_options','express_business_days',Number(e.target.value))}/></label><h4>التسويات</h4><p className="ps-help">دورية التسوية الحالية: أسبوعية، وفق آلية طلب التسوية المعتمدة في قاعدة البيانات.</p><button className="ps-primary" onClick={()=>void saveSettings()}><Save size={16}/> حفظ الإعدادات</button><small className="ps-muted">مفاتيح الإعدادات: {settingKeys.join(' · ')}</small></div>}
  {tab==='support'&&<div className="ps-panel"><h3><MessageCircle size={18}/> مركز الدعم</h3><p className="ps-help">أرسل بلاغاً وتابع الردود والحالة من داخل المنصة.</p><button className="ps-primary" onClick={()=>setSupportOpen(true)}>فتح مركز الدعم والمحادثات</button></div>}
  <footer className="ps-footer"><button onClick={()=>void load()}><RefreshCw size={15}/> تحديث البيانات</button><button onClick={onClose}><ArrowRight size={15}/> رجوع</button></footer>
  {supportOpen&&<SupportCenter onClose={()=>setSupportOpen(false)}/>}
 </section>
}
