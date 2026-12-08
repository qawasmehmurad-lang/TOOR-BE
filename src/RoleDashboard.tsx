import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Boxes, Check, ClipboardList, MapPin, Menu, Package, Plus, RefreshCw, Store, Truck, Wallet, X, ImagePlus, Trash2, UserRound } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Json } from './lib/database.types'
import PlatformServices from './PlatformServices'

type Client = SupabaseClient<Database>
type Role = 'admin' | 'merchant' | 'courier'
type MerchantApplication = {id:string;user_id:string;proposed_store_name:string;contact_phone:string;city:string;status:string;created_at:string}
type CourierApplication = {id:string;user_id:string;alternate_phone:string|null;vehicle_type:string;vehicle_plate:string;city:string;status:string;created_at:string}
type CsvProductImportRow = {line:number;name:string;sku:string|null;barcode:string|null;price_jod:number;stock_quantity:number;category_id:string;description:string|null}
type ProductEditVariant = {id:string;option_name:string;option_value:string;color:string|null;size:string|null;sku:string|null;barcode:string|null;price_override_jod:number|null;stock_quantity:number}
type ProductRow = {id:string;name:string;sku:string|null;barcode:string|null;price_jod:number;compare_at_price_jod:number|null;stock_quantity:number;status:string;category_id:string|null;created_at:string;description?:string|null;merchant_metadata?:Json;product_images?:Array<{image_url:string;sort_order?:number}>;stores?:{name:string;owner_id:string}|null}
type MerchantOrderItem = {id:string;order_id:string;product_name:string;quantity:number;merchant_status:string;line_total_jod:number;orders:{order_number:string;status:string;created_at:string;shipments?:Array<{status:string;courier_id:string|null}>}|null}
type CourierShipment = {id:string;order_id:string;status:string;hub_received_at:string|null;picked_up_at:string|null;delivered_at:string|null;orders:{order_number:string;total_jod:number;buyer?:{full_name:string|null;avatar_url:string|null}|null;addresses:{recipient_name:string;phone:string;city:string;area:string;street:string;building:string|null;latitude:number|null;longitude:number|null}|null}|null}
type Category = {id:string;parent_id:string|null;name_ar:string;name_en:string|null;sort_order:number}
type Settlement = {id:string;store_id:string;gross_jod:number;commission_jod:number;net_jod:number;status:string;period_start:string;period_end:string;paid_at:string|null;stores?:{name:string}|null}
type SettlementRequest = {id:string;requester_id:string;requester_role:string;store_id:string|null;week_start:string;week_end:string;gross_jod:number;commission_jod:number;net_jod:number;status:string;admin_note:string|null;requested_at:string;profiles?:{full_name:string}|null;stores?:{name:string}|null}
type PayoutAccount = {user_id:string;payout_method:'zain_cash'|'orange_money'|'uwallet'|'cliq';account_holder_name:string;wallet_phone:string|null;cliq_alias:string|null}
type DiscountRequest = {id:string;store_id:string;merchant_id:string;title:string;discount_type:'percent'|'fixed';discount_value:number;applies_to_all:boolean;product_ids:string[];starts_at:string;expires_at:string;status:string;created_at:string;stores?:{name:string}|null}
type CouponRow = {id:string;code:string;title:string;description:string|null;discount_type:string;discount_value:number;scope:string;minimum_cart_jod:number;max_discount_jod:number|null;usage_limit:number|null;per_user_limit:number;starts_at:string;expires_at:string;is_active:boolean}
type AdminShipment = {id:string;order_id:string;status:string;courier_id:string|null;orders:{order_number:string;total_jod:number;buyer_id:string;addresses:{recipient_name:string;phone:string;city:string;area:string;street:string;building:string|null;latitude:number|null;longitude:number|null}|null}|null}
type AvailableCourier = {id:string;full_name:string;phone:string|null;city:string|null}
type AvailableBuyer = {id:string;full_name:string|null;phone:string|null}
type InventoryVariant = {id:string;product_id?:string;option_value:string;color:string|null;size:string|null;stock_quantity:number}
type ProductChange = {id:string;product_id:string;actor_role:string|null;change_type:string;before_data:Record<string,unknown>|null;after_data:Record<string,unknown>|null;created_at:string}
type StorePerformance = {store_id:string;store_name:string;orders:number;units_sold:number;revenue_jod:number;commission_jod:number;net_jod:number;product_count:number}
type ProductPerformance = {product_id:string;product_name:string;sales:number;revenue_jod:number;average_rating:number;review_count:number;stock_quantity:number;status:string}
type AdminActivity = {id:string;admin_id:string|null;action:string;entity_type:string;entity_id:string|null;details:Record<string,unknown>;created_at:string}
type Props = {client:Client;userId:string;role:Role;onClose:()=>void;onOpenStore:()=>void}
type ColorChoice = {name:string;hex:string}
const INITIAL_DATE=new Date().toISOString().slice(0,10)
const INITIAL_DATE_TIME=new Date().toISOString().slice(0,16)
const INITIAL_DATE_TIME_PLUS_7_DAYS=new Date(Date.now()+7*86400000).toISOString().slice(0,16)
const INITIAL_DATE_TIME_PLUS_30_DAYS=new Date(Date.now()+30*86400000).toISOString().slice(0,16)
const createUniqueToken=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)
const COLORS:ColorChoice[]=[{name:'أسود',hex:'#111111'},{name:'أبيض',hex:'#f5f2ed'},{name:'أوف وايت',hex:'#eee9df'},{name:'عاجي',hex:'#f3ead5'},{name:'كريمي',hex:'#e8ddc5'},{name:'رمادي',hex:'#858585'},{name:'رصاصي',hex:'#55565a'},{name:'فحمي',hex:'#343434'},{name:'فضي',hex:'#c0c0c0'},{name:'أحمر',hex:'#d62828'},{name:'خمري',hex:'#741b2b'},{name:'نبيذي',hex:'#722f37'},{name:'وردي',hex:'#e88eaa'},{name:'زهري فاتح',hex:'#f4c2d7'},{name:'مرجاني',hex:'#f08080'},{name:'برتقالي',hex:'#ed8733'},{name:'أصفر',hex:'#f0d34e'},{name:'خردلي',hex:'#c49a24'},{name:'ذهبي',hex:'#b99a55'},{name:'أخضر',hex:'#3b8c58'},{name:'زيتي',hex:'#666b3e'},{name:'كاكي',hex:'#8b8a62'},{name:'نعناعي',hex:'#a8d5ba'},{name:'أزرق',hex:'#2865a6'},{name:'كحلي',hex:'#182a4b'},{name:'سماوي',hex:'#78b9d4'},{name:'أزرق ملكي',hex:'#2447a8'},{name:'تركواز',hex:'#36a6a6'},{name:'بنفسجي',hex:'#8052a0'},{name:'لافندر',hex:'#b7a4d1'},{name:'بني',hex:'#79513b'},{name:'شوكولاتة',hex:'#4b2e23'},{name:'جملي',hex:'#b58b62'},{name:'بيج',hex:'#c8b99f'},{name:'بيج فاتح',hex:'#e3d3bd'},{name:'بيج غامق',hex:'#a68a6a'},{name:'سكري',hex:'#f4eddc'},{name:'لون البشرة',hex:'#d5a58c'},{name:'سالمون',hex:'#fa8072'},{name:'مشمشي',hex:'#ffbf9b'},{name:'موف',hex:'#8e789f'},{name:'ليلكي',hex:'#c8a2c8'},{name:'جينز',hex:'#4f6f9f'},{name:'أزرق فاتح',hex:'#8eb8e5'},{name:'أخضر غامق',hex:'#1f5b3a'},{name:'بني فاتح',hex:'#a67c52'},{name:'نحاسي',hex:'#b87333'},{name:'متعدد الألوان',hex:'#777777'},{name:'شفاف',hex:'#d8d8d8'}]
const SIZES=['XS','S','M','L','XL','XXL','XXXL','4XL','5XL','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','مقاس موحد']
const money=(value:number|string|null|undefined)=>`${Number(value||0).toFixed(2)} د.أ`
const statusText:Record<string,string>={placed:'جديد',confirmed:'مؤكد',at_hub:'في مركز التجهيز',out_for_delivery:'خرج للتوصيل',delivered:'مكتمل',cancelled:'ملغي',new:'جديد',accepted:'تم القبول',rejected:'مرفوض',preparing:'قيد التجهيز',ready_for_pickup:'جاهز للاستلام',assigned:'تم الإسناد',collecting:'استلام الشحنة',draft:'بانتظار مراجعة الإدارة',active:'منشور',hidden:'مخفي',out_of_stock:'نفد المخزون',approved:'موافق عليه',paid:'مدفوع'}


const normalizeZipPath=(path:string)=>{
  const parts:string[]=[]
  for(const part of path.replace(/\\/g,'/').split('/')){
    if(!part||part==='.')continue
    if(part==='..')parts.pop()
    else parts.push(part)
  }
  return parts.join('/')
}
const readXlsxRows=async(file:File):Promise<string[][]>=>{
  const bytes=new Uint8Array(await file.arrayBuffer())
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const decoder=new TextDecoder()
  let end=-1
  for(let index=bytes.length-22;index>=Math.max(0,bytes.length-65557);index--){
    if(view.getUint32(index,true)===0x06054b50){end=index;break}
  }
  if(end<0)throw new Error('ملف Excel غير صالح أو لا يحتوي على فهرس ZIP')
  const entryCount=view.getUint16(end+10,true)
  let cursor=view.getUint32(end+16,true)
  const entries=new Map<string,{method:number;compressedSize:number;size:number;localOffset:number}>()
  for(let index=0;index<entryCount;index++){
    if(cursor+46>bytes.length||view.getUint32(cursor,true)!==0x02014b50)throw new Error('تعذر قراءة فهرس ملف Excel')
    const method=view.getUint16(cursor+10,true),compressedSize=view.getUint32(cursor+20,true),size=view.getUint32(cursor+24,true)
    const nameLength=view.getUint16(cursor+28,true),extraLength=view.getUint16(cursor+30,true),commentLength=view.getUint16(cursor+32,true)
    const localOffset=view.getUint32(cursor+42,true)
    const name=decoder.decode(bytes.slice(cursor+46,cursor+46+nameLength))
    entries.set(name,{method,compressedSize,size,localOffset})
    cursor+=46+nameLength+extraLength+commentLength
  }
  const readEntry=async(path:string)=>{
    const entry=entries.get(path)
    if(!entry)throw new Error('ملف Excel لا يحتوي على '+path)
    if(entry.size>20*1024*1024)throw new Error('أحد مكونات ملف Excel أكبر من الحد المسموح')
    const offset=entry.localOffset
    if(offset+30>bytes.length||view.getUint32(offset,true)!==0x04034b50)throw new Error('بيانات ملف Excel الداخلي غير صالحة')
    const nameLength=view.getUint16(offset+26,true),extraLength=view.getUint16(offset+28,true)
    const start=offset+30+nameLength+extraLength,end=start+entry.compressedSize
    if(end>bytes.length)throw new Error('ملف Excel منقوص أو تالف')
    const compressed=bytes.slice(start,end)
    if(entry.method===0)return compressed
    if(entry.method!==8)throw new Error('طريقة ضغط ملف Excel غير مدعومة')
    if(typeof DecompressionStream==='undefined')throw new Error('المتصفح لا يدعم فك ضغط ملفات Excel؛ افتح المنصة بمتصفح Chrome حديث')
    const stream=new Blob([compressed.buffer.slice(compressed.byteOffset,compressed.byteOffset+compressed.byteLength) as ArrayBuffer]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
    const output=new Uint8Array(await new Response(stream).arrayBuffer())
    if(output.length!==entry.size)throw new Error('تعذر التحقق من حجم بيانات Excel بعد فك الضغط')
    return output
  }
  const xml=async(path:string)=>{
    const content=decoder.decode(await readEntry(path))
    const document=new DOMParser().parseFromString(content,'application/xml')
    if(document.getElementsByTagName('parsererror').length)throw new Error('تعذر قراءة بنية Excel XML')
    return document
  }
  const workbook=await xml('xl/workbook.xml')
  const relationshipId=workbook.getElementsByTagName('sheet')[0]?.getAttribute('r:id')
  if(!relationshipId)throw new Error('لم يتم العثور على ورقة بيانات في ملف Excel')
  const relationships=await xml('xl/_rels/workbook.xml.rels')
  const relation=Array.from(relationships.getElementsByTagName('Relationship')).find(item=>item.getAttribute('Id')===relationshipId)
  const target=relation?.getAttribute('Target')
  if(!target)throw new Error('تعذر تحديد ورقة البيانات الأولى في Excel')
  const sheetPath=normalizeZipPath(target.startsWith('/')?target.slice(1):'xl/'+target)
  const sharedStrings=entries.has('xl/sharedStrings.xml')?await xml('xl/sharedStrings.xml'):null
  const shared=sharedStrings?Array.from(sharedStrings.getElementsByTagName('si')).map(item=>Array.from(item.getElementsByTagName('t')).map(part=>part.textContent||'').join('')):[]
  const sheet=await xml(sheetPath)
  const rows:string[][]=[]
  for(const rowNode of Array.from(sheet.getElementsByTagName('sheetData')[0]?.getElementsByTagName('row')||[])){
    const row:string[]=[]
    for(const cell of Array.from(rowNode.getElementsByTagName('c'))){
      const reference=cell.getAttribute('r')||''
      const letters=reference.match(/^[A-Z]+/)?.[0]||''
      let column=0
      for(const letter of letters)column=column*26+letter.charCodeAt(0)-64
      column=Math.max(0,column-1)
      const type=cell.getAttribute('t')
      const value=cell.getElementsByTagName('v')[0]?.textContent||''
      let textValue=value
      if(type==='s')textValue=shared[Number(value)]??''
      else if(type==='inlineStr')textValue=Array.from(cell.getElementsByTagName('t')).map(part=>part.textContent||'').join('')
      row[column]=textValue
    }
    rows.push(row.map(value=>value||''))
  }
  return rows.filter(row=>row.some(value=>value.trim()))
}
const createXlsxBlob=(rows:Array<Array<string|number|null>>)=>{
  const encoder=new TextEncoder()
  const escapeXml=(value:unknown)=>String(value??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')
  const columnName=(number:number)=>{
    let result='',value=number
    while(value>0){const remainder=(value-1)%26;result=String.fromCharCode(65+remainder)+result;value=Math.floor((value-1)/26)}
    return result
  }
  const sheetRows=rows.map((row,rowIndex)=>'<row r="'+(rowIndex+1)+'">'+row.map((value,columnIndex)=>{
    const reference=columnName(columnIndex+1)+(rowIndex+1)
    if(typeof value==='number'&&Number.isFinite(value))return '<c r="'+reference+'"><v>'+value+'</v></c>'
    return '<c r="'+reference+'" t="inlineStr"><is><t xml:space="preserve">'+escapeXml(value)+'</t></is></c>'
  }).join('')+'</row>').join('')
  const files:Array<[string,string]>=[
    ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Products" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+sheetRows+'</sheetData></worksheet>']
  ]
  const crc32=(data:Uint8Array)=>{
    let crc=0xffffffff
    for(const byte of data){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
    return (crc^0xffffffff)>>>0
  }
  const put16=(view:DataView,offset:number,value:number)=>view.setUint16(offset,value,true)
  const put32=(view:DataView,offset:number,value:number)=>view.setUint32(offset,value>>>0,true)
  const localParts:Uint8Array[]=[],centralParts:Uint8Array[]=[]
  let offset=0
  for(const [name,content] of files){
    const nameBytes=encoder.encode(name),data=encoder.encode(content),crc=crc32(data)
    const local=new Uint8Array(30),localView=new DataView(local.buffer)
    put32(localView,0,0x04034b50);put16(localView,4,20);put16(localView,8,0);put16(localView,10,0);put16(localView,12,0x21)
    put32(localView,14,crc);put32(localView,18,data.length);put32(localView,22,data.length);put16(localView,26,nameBytes.length);put16(localView,28,0)
    localParts.push(local,nameBytes,data)
    const central=new Uint8Array(46),centralView=new DataView(central.buffer)
    put32(centralView,0,0x02014b50);put16(centralView,4,20);put16(centralView,6,20);put16(centralView,10,0);put16(centralView,12,0);put16(centralView,14,0x21)
    put32(centralView,16,crc);put32(centralView,20,data.length);put32(centralView,24,data.length);put16(centralView,28,nameBytes.length);put16(centralView,30,0);put16(centralView,32,0);put16(centralView,34,0);put16(centralView,36,0);put32(centralView,38,0);put32(centralView,42,offset)
    centralParts.push(central,nameBytes)
    offset+=local.length+nameBytes.length+data.length
  }
  const centralSize=centralParts.reduce((sum,part)=>sum+part.length,0)
  const end=new Uint8Array(22),endView=new DataView(end.buffer)
  put32(endView,0,0x06054b50);put16(endView,8,files.length);put16(endView,10,files.length);put32(endView,12,centralSize);put32(endView,16,offset);put16(endView,20,0)
  const all=new Uint8Array(offset+centralSize+end.length)
  let position=0
  for(const part of [...localParts,...centralParts,end]){all.set(part,position);position+=part.length}
  return new Blob([all.buffer as ArrayBuffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}

export default function RoleDashboard({client,userId,role,onClose,onOpenStore}:Props){
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  const [tab,setTab]=useState(role==='admin'?'overview':role==='merchant'?'orders':'deliveries')
  const [menuOpen,setMenuOpen]=useState(false)
  const [stats,setStats]=useState<Array<{label:string;value:number;icon:string}>>([])
  const [merchantApps,setMerchantApps]=useState<MerchantApplication[]>([])
  const [courierApps,setCourierApps]=useState<CourierApplication[]>([])
  const [recentOrders,setRecentOrders]=useState<Array<{id:string;order_number:string;status:string;total_jod:number;created_at:string;shipments?:Array<{status:string;courier_id:string|null}>}>>([])
  const [reports,setReports]=useState<Array<{id:string;subject:string;category:string;status:string;priority:string;created_at:string}>>([])
  const [store,setStore]=useState<{id:string;name:string;status:string;commission_percent:number;logo_url:string|null}|null>(null)
  const [storeLogoFile,setStoreLogoFile]=useState<File|null>(null)
  const [storeLogoBusy,setStoreLogoBusy]=useState(false)
  const [products,setProducts]=useState<ProductRow[]>([])
  const [lowStockProducts,setLowStockProducts]=useState<ProductRow[]>([])
  const [lowStockVariants,setLowStockVariants]=useState<InventoryVariant[]>([])
  const [salesReport,setSalesReport]=useState<Array<{report_day:string;gross_jod:number;commission_jod:number;net_jod:number;order_count:number;units_sold:number}>>([])
  const [reportDays,setReportDays]=useState(30)
  const [reportBusy,setReportBusy]=useState(false)
  const [reportError,setReportError]=useState('')
  const [storePerformance,setStorePerformance]=useState<StorePerformance[]>([])
  const [productPerformance,setProductPerformance]=useState<ProductPerformance[]>([])
  const [productAudit,setProductAudit]=useState<ProductChange[]>([])
  const [auditProduct,setAuditProduct]=useState<ProductRow|null>(null)
  const [auditBusy,setAuditBusy]=useState(false)
  const [adminActivity,setAdminActivity]=useState<AdminActivity[]>([])
  const [adminNotifications,setAdminNotifications]=useState<Array<{id:string;title:string;body:string;kind:string;read_at:string|null;created_at:string}>>([])
  const [pendingProducts,setPendingProducts]=useState<ProductRow[]>([])
  const [merchantOrders,setMerchantOrders]=useState<MerchantOrderItem[]>([])
  const [categories,setCategories]=useState<Category[]>([])
  const [shipments,setShipments]=useState<CourierShipment[]>([])
  const [adminShipments,setAdminShipments]=useState<AdminShipment[]>([])
  const [availableCouriers,setAvailableCouriers]=useState<AvailableCourier[]>([])
  const [buyerAccounts,setBuyerAccounts]=useState<AvailableBuyer[]>([])
  const [settlementStores,setSettlementStores]=useState<Array<{id:string;name:string}>>([])
  const [settlementStoreId,setSettlementStoreId]=useState('')
  const [settlementPeriodStart,setSettlementPeriodStart]=useState(INITIAL_DATE)
  const [settlementPeriodEnd,setSettlementPeriodEnd]=useState(INITIAL_DATE)
  const [settlementBuildBusy,setSettlementBuildBusy]=useState(false)
  const [inventoryProductId,setInventoryProductId]=useState('')
  const [inventoryQuantity,setInventoryQuantity]=useState('')
  const [inventoryVariantId,setInventoryVariantId]=useState('')
  const [inventoryVariants,setInventoryVariants]=useState<InventoryVariant[]>([])
  const [inventoryBusy,setInventoryBusy]=useState(false)
  const [locationWatchId,setLocationWatchId]=useState<number|null>(null)
  const [locationSharing,setLocationSharing]=useState(false)
  const [selectedCourierByShipment,setSelectedCourierByShipment]=useState<Record<string,string>>({})
  const [earnings,setEarnings]=useState<Array<{id:string;amount_jod:number;status:string;earned_at:string}>>([])
  const [settlements,setSettlements]=useState<Settlement[]>([])
  const [settlementRequests,setSettlementRequests]=useState<SettlementRequest[]>([])
  const [payoutAccount,setPayoutAccount]=useState<PayoutAccount>({user_id:userId,payout_method:'cliq',account_holder_name:'',wallet_phone:'',cliq_alias:''})
  const [adminPayoutAccounts,setAdminPayoutAccounts]=useState<Record<string,PayoutAccount>>({})
  const [settlementBusy,setSettlementBusy]=useState(false)
  const [settlementNote,setSettlementNote]=useState('')
  const [otpByShipment,setOtpByShipment]=useState<Record<string,string>>({})
  const [productDraft,setProductDraft]=useState({name:'',sku:'',barcode:'',description:'',price:'',compare_at_price:'',stock:'',category_id:''})
  const [editingProduct,setEditingProduct]=useState<ProductRow|null>(null)
  const [editProductDraft,setEditProductDraft]=useState({name:'',sku:'',barcode:'',description:'',price:'',compare_at_price:'',stock:'',category_id:''})
  const [editProductDetails,setEditProductDetails]=useState({brand:'',condition:'new',origin:'',material:'',fit:'regular',care:'',weight_g:'',length_cm:'',width_cm:'',height_cm:'',sizeGuide:'',tags:''})
  const [editProductVariants,setEditProductVariants]=useState<ProductEditVariant[]>([])
  const [editProductAttributes,setEditProductAttributes]=useState<Array<{name:string;value:string}>>([])
  const [editProductImages,setEditProductImages]=useState<Array<{id:string;image_url:string;sort_order:number}>>([])
  const [editProductImageFiles,setEditProductImageFiles]=useState<File[]>([])
  const [editProductImagesBusy,setEditProductImagesBusy]=useState(false)
  const [csvImportRows,setCsvImportRows]=useState<CsvProductImportRow[]>([])
  const [csvImportErrors,setCsvImportErrors]=useState<string[]>([])
  const [csvImportBusy,setCsvImportBusy]=useState(false)
  const [editProductHasVariants,setEditProductHasVariants]=useState(false)
  const [editProductBusy,setEditProductBusy]=useState(false)
  const [productDetails,setProductDetails]=useState({brand:'',condition:'new',origin:'',material:'',fit:'regular',care:'',weight_g:'',length_cm:'',width_cm:'',height_cm:'',sizeGuide:'',tags:''})
  const [customProductAttributes,setCustomProductAttributes]=useState<Array<{name:string;value:string}>>([])
  const [variantBarcodePrefix,setVariantBarcodePrefix]=useState('')
  const [selectedRoot,setSelectedRoot]=useState('')
  const [selectedColors,setSelectedColors]=useState<string[]>([])
  const [selectedSizes,setSelectedSizes]=useState<string[]>([])
  const [variantSettings,setVariantSettings]=useState<Record<string,{stock:string;price:string}>>({})
  const [colorImageFiles,setColorImageFiles]=useState<Record<string,File>>({})
  const [customColorName,setCustomColorName]=useState('')
  const [customColorHex,setCustomColorHex]=useState('#777777')
  const [customColorHexByName,setCustomColorHexByName]=useState<Record<string,string>>({})
  const [productFiles,setProductFiles]=useState<File[]>([])
  const productFilePreviews=useMemo(()=>productFiles.map(file=>URL.createObjectURL(file)),[productFiles])
  useEffect(()=>()=>productFilePreviews.forEach(url=>URL.revokeObjectURL(url)),[productFilePreviews])
  const [showProductForm,setShowProductForm]=useState(false)
  const [productStudioStep,setProductStudioStep]=useState(1)
  const [bulkVariantStock,setBulkVariantStock]=useState('')
  const [bulkVariantPrice,setBulkVariantPrice]=useState('')
  const productDraftHydrated=useRef(false)
  const [productSaving,setProductSaving]=useState(false)
  const productSavingRef=useRef(false)
  const [mediaBanners,setMediaBanners]=useState<Array<{id:string;image_url:string;title:string;subtitle:string;link_url:string;display_seconds:number;sort_order:number}>>([])
  const [imageAdFiles,setImageAdFiles]=useState<File[]>([])
  const [mediaBusy,setMediaBusy]=useState(false)
  const [discountRequests,setDiscountRequests]=useState<DiscountRequest[]>([])
  const [allProducts,setAllProducts]=useState<Array<{id:string;name:string;price_jod:number;store_id:string}>>([])
  const [coupons,setCoupons]=useState<CouponRow[]>([])
  const [discountDraft,setDiscountDraft]=useState({title:'',discount_type:'percent' as 'percent'|'fixed',discount_value:'',applies_to_all:true,product_ids:[] as string[],starts_at:INITIAL_DATE_TIME,expires_at:INITIAL_DATE_TIME_PLUS_7_DAYS})
  const [couponDraft,setCouponDraft]=useState({code:'',title:'',description:'',discount_type:'percent' as 'percent'|'fixed',discount_value:'',scope:'cart' as 'cart'|'products',product_ids:[] as string[],minimum_cart_jod:'0',max_discount_jod:'',usage_limit:'',per_user_limit:'1',starts_at:INITIAL_DATE_TIME,expires_at:INITIAL_DATE_TIME_PLUS_30_DAYS})

  const notify=(message:string)=>{setNotice(message);window.setTimeout(()=>setNotice(''),3500)}
  useEffect(()=>{
    const key='toorbe-product-studio-draft-'+userId
    if(!productDraftHydrated.current){
      productDraftHydrated.current=true
      try{
        const raw=window.localStorage.getItem(key)
        if(raw){
          const draft=JSON.parse(raw) as {productDraft?:typeof productDraft;productDetails?:typeof productDetails;customProductAttributes?:typeof customProductAttributes;selectedRoot?:string;selectedColors?:string[];selectedSizes?:string[];variantSettings?:typeof variantSettings;customColorName?:string;customColorHex?:string;customColorHexByName?:typeof customColorHexByName;variantBarcodePrefix?:string;step?:number}
          if(draft.productDraft)setProductDraft(draft.productDraft)
          if(draft.productDetails)setProductDetails(draft.productDetails)
          if(draft.customProductAttributes)setCustomProductAttributes(draft.customProductAttributes)
          if(draft.selectedRoot)setSelectedRoot(draft.selectedRoot)
          if(draft.selectedColors)setSelectedColors(draft.selectedColors)
          if(draft.selectedSizes)setSelectedSizes(draft.selectedSizes)
          if(draft.variantSettings)setVariantSettings(draft.variantSettings)
          if(typeof draft.customColorName==='string')setCustomColorName(draft.customColorName)
          if(typeof draft.customColorHex==='string')setCustomColorHex(draft.customColorHex)
          if(draft.customColorHexByName)setCustomColorHexByName(draft.customColorHexByName)
          if(typeof draft.variantBarcodePrefix==='string')setVariantBarcodePrefix(draft.variantBarcodePrefix)
          if(typeof draft.step==='number')setProductStudioStep(Math.min(5,Math.max(1,draft.step)))
        }
      }catch{window.localStorage.removeItem(key)}
      return
    }
    try{window.localStorage.setItem(key,JSON.stringify({productDraft,productDetails,customProductAttributes,selectedRoot,selectedColors,selectedSizes,variantSettings,customColorName,customColorHex,customColorHexByName,variantBarcodePrefix,step:productStudioStep}))}catch{notify('تعذر حفظ المسودة محلياً؛ تحقق من مساحة التخزين في المتصفح')}
  },[userId,productDraft,productDetails,customProductAttributes,selectedRoot,selectedColors,selectedSizes,variantSettings,customColorName,customColorHex,customColorHexByName,variantBarcodePrefix,productStudioStep])

  const load=useCallback(async()=>{
    setBusy(true)
    try{
      if(role==='admin'){
        const [profiles,stores,productCount,orders,merchantPending,courierPending,appsM,appsC,orderRows,reportRows,draftRows,settlementRows,requestRows,bannerRows,discountRows,couponRows,activeProductRows,unassignedShipmentRows,courierProfileRows,storeOptionsRows,buyerRows,lowVariantRows]=await Promise.all([
          client.from('profiles').select('id',{count:'exact',head:true}),
          client.from('stores').select('id',{count:'exact',head:true}),
          client.from('products').select('id',{count:'exact',head:true}),
          client.from('orders').select('id',{count:'exact',head:true}),
          client.from('merchant_applications').select('id',{count:'exact',head:true}).eq('status','pending'),
          client.from('courier_applications').select('id',{count:'exact',head:true}).eq('status','pending'),
          client.from('merchant_applications').select('id,user_id,proposed_store_name,contact_phone,city,status,created_at').eq('status','pending').order('created_at',{ascending:true}).limit(30),
          client.from('courier_applications').select('id,user_id,alternate_phone,vehicle_type,vehicle_plate,city,status,created_at').eq('status','pending').order('created_at',{ascending:true}).limit(30),
          client.from('orders').select('id,order_number,status,total_jod,created_at,shipments(status,courier_id)').order('created_at',{ascending:false}).limit(500),
          client.from('support_reports').select('id,subject,category,status,priority,created_at').in('status',['open','in_progress','waiting_user']).order('created_at',{ascending:false}).limit(30),
          client.from('products').select('id,name,sku,price_jod,stock_quantity,status,category_id,created_at,stores(name,owner_id),product_images(image_url)').eq('status','draft').order('created_at',{ascending:true}).limit(100),
          client.from('settlements').select('id,store_id,gross_jod,commission_jod,net_jod,status,period_start,period_end,paid_at,stores(name)').order('period_start',{ascending:false}).limit(100),
          client.from('settlement_requests' as any).select('id,requester_id,requester_role,store_id,week_start,week_end,gross_jod,commission_jod,net_jod,status,admin_note,requested_at,profiles!settlement_requests_requester_id_fkey(full_name),stores!settlement_requests_store_id_fkey(name)').order('requested_at',{ascending:false}).limit(100),
          client.from('ad_banners').select('id,image_url,title,subtitle,link_url,display_seconds,sort_order').order('sort_order'),
          client.from('merchant_discount_requests' as any).select('*,stores(name)').order('created_at',{ascending:false}).limit(100),
          client.from('coupons').select('*').order('created_at',{ascending:false}).limit(100),
          client.from('products').select('id,name,price_jod,store_id,stock_quantity,status,stores(name)').eq('status','active').order('name').limit(500),
          client.from('shipments').select('id,order_id,status,courier_id,orders(order_number,total_jod,buyer_id,addresses(recipient_name,phone,city,area,street,building,latitude,longitude))').is('courier_id',null).not('status','in','(delivered,cancelled)').order('created_at',{ascending:false}).limit(200),
          client.from('profiles').select('id,full_name,phone').eq('role','courier').order('full_name').limit(200),
          client.from('stores').select('id,name').order('name').limit(500),
          client.from('profiles').select('id,full_name,phone').eq('role','buyer').eq('is_blocked',false).order('full_name').limit(100),
          client.from('product_variants').select('id,product_id,option_value,color,size,stock_quantity').lte('stock_quantity',5).order('stock_quantity').limit(300)
        ])
        setStats([{label:'الحسابات',value:profiles.count||0,icon:'users'},{label:'المتاجر',value:stores.count||0,icon:'store'},{label:'المنتجات',value:productCount.count||0,icon:'package'},{label:'الطلبات',value:orders.count||0,icon:'orders'},{label:'طلبات التجار',value:merchantPending.count||0,icon:'merchant'},{label:'طلبات المناديب',value:courierPending.count||0,icon:'courier'}])
        setMerchantApps((appsM.data||[]) as MerchantApplication[]);setCourierApps((appsC.data||[]) as CourierApplication[])
        setRecentOrders((orderRows.data||[]) as unknown as typeof recentOrders);setReports((reportRows.data||[]) as typeof reports)
        setPendingProducts((draftRows.data||[]) as unknown as ProductRow[]);setSettlements((settlementRows.data||[]) as unknown as Settlement[]);setSettlementRequests((requestRows.data||[]) as unknown as SettlementRequest[]);const requesterIds=Array.from(new Set(((requestRows.data||[]) as any[]).map(row=>row.requester_id)));if(requesterIds.length){const {data:payouts}=await client.from('payout_accounts' as any).select('*').in('user_id',requesterIds);setAdminPayoutAccounts(Object.fromEntries(((payouts||[]) as unknown as PayoutAccount[]).map(row=>[row.user_id,row])))}
        setMediaBanners((bannerRows.data||[]) as typeof mediaBanners)
        setDiscountRequests((discountRows.data||[]) as unknown as DiscountRequest[])
        setCoupons((couponRows.data||[]) as unknown as CouponRow[])
        setAllProducts((activeProductRows.data||[]) as typeof allProducts);setLowStockProducts(((activeProductRows.data||[]) as unknown as ProductRow[]).filter(row=>Number((row as any).stock_quantity)<=5));setLowStockVariants((lowVariantRows.data||[]) as InventoryVariant[])
        setAdminShipments((unassignedShipmentRows.data||[]) as unknown as AdminShipment[])
        setAvailableCouriers((courierProfileRows.data||[]).map(row=>({id:row.id,full_name:row.full_name||'مندوب',phone:row.phone,city:null})))
         setSettlementStores((storeOptionsRows.data||[]) as Array<{id:string;name:string}>)
         setBuyerAccounts((buyerRows.data||[]) as AvailableBuyer[])
         if((storeOptionsRows.data||[]).length)setSettlementStoreId(current=>current||storeOptionsRows.data![0].id)
      }else if(role==='merchant'){
        const {data:storeRow}=await client.from('stores').select('id,name,status,commission_percent,logo_url').eq('owner_id',userId).maybeSingle()
        if(storeRow){
          setStore(storeRow as typeof store)
          const [productRows,itemRows,categoryRows,settlementRows,requestRows,payoutRow,discountRows]=await Promise.all([
            client.from('products').select('id,name,sku,barcode,price_jod,compare_at_price_jod,stock_quantity,status,category_id,created_at,description,merchant_metadata,product_images(image_url,sort_order)').eq('store_id',storeRow.id).order('created_at',{ascending:false}).limit(150),
            client.from('order_items').select('id,order_id,product_name,quantity,merchant_status,line_total_jod,orders(order_number,status,created_at,shipments(status,courier_id))').eq('store_id',storeRow.id).in('orders.status',['placed','confirmed','at_hub','out_for_delivery']).order('id',{ascending:false}).limit(150),
            client.from('categories').select('id,parent_id,name_ar,name_en,sort_order').eq('is_active',true).order('sort_order'),
            client.from('settlements').select('id,store_id,gross_jod,commission_jod,net_jod,status,period_start,period_end,paid_at').eq('store_id',storeRow.id).order('period_start',{ascending:false}).limit(50),
            client.from('settlement_requests' as any).select('id,requester_id,requester_role,store_id,week_start,week_end,gross_jod,commission_jod,net_jod,status,admin_note,requested_at').eq('requester_id',userId).order('requested_at',{ascending:false}).limit(20),
            client.from('payout_accounts' as any).select('*').eq('user_id',userId).maybeSingle(),
            client.from('merchant_discount_requests' as any).select('*').eq('merchant_id',userId).order('created_at',{ascending:false}).limit(50)
          ])
          setProducts((productRows.data||[]) as unknown as ProductRow[]);setLowStockProducts(((productRows.data||[]) as unknown as ProductRow[]).filter(row=>row.stock_quantity<=5));const merchantProductIds=(productRows.data||[]).map(row=>row.id);if(merchantProductIds.length){const {data:variantWarnings}=await client.from('product_variants').select('id,product_id,option_value,color,size,stock_quantity').in('product_id',merchantProductIds).lte('stock_quantity',5).order('stock_quantity').limit(300);setLowStockVariants((variantWarnings||[]) as InventoryVariant[])}else setLowStockVariants([]);setMerchantOrders((itemRows.data||[]) as unknown as MerchantOrderItem[]);setCategories((categoryRows.data||[]) as Category[]);setSettlements((settlementRows.data||[]) as Settlement[]);setSettlementRequests((requestRows.data||[]) as unknown as SettlementRequest[]);if(payoutRow.data)setPayoutAccount(payoutRow.data as unknown as PayoutAccount);setDiscountRequests((discountRows.data||[]) as unknown as DiscountRequest[])
          const roots=(categoryRows.data||[]).filter((item:any)=>!item.parent_id)
          if(!selectedRoot&&roots.length)setSelectedRoot(roots[0].id)
        }else{setStore(null);setProducts([]);setLowStockProducts([]);setLowStockVariants([]);setMerchantOrders([])}
      }else{
        const [shipmentRows,earningRows,requestRows,payoutRow]=await Promise.all([
          client.from('shipments').select('id,order_id,status,hub_received_at,picked_up_at,delivered_at,orders(order_number,total_jod,buyer:profiles!orders_buyer_id_fkey(full_name,avatar_url),addresses(recipient_name,phone,city,area,street,building,latitude,longitude))').eq('courier_id',userId).in('status',['assigned','collecting','at_hub','out_for_delivery']).order('created_at',{ascending:false}).limit(100),
          client.from('courier_earnings').select('id,amount_jod,status,earned_at').eq('courier_id',userId).order('earned_at',{ascending:false}).limit(100),
          client.from('settlement_requests' as any).select('id,requester_id,requester_role,store_id,week_start,week_end,gross_jod,commission_jod,net_jod,status,admin_note,requested_at').eq('requester_id',userId).order('requested_at',{ascending:false}).limit(20),
          client.from('payout_accounts' as any).select('*').eq('user_id',userId).maybeSingle()
        ])
        setShipments((shipmentRows.data||[]) as unknown as CourierShipment[]);setEarnings((earningRows.data||[]) as typeof earnings);setSettlementRequests((requestRows.data||[]) as unknown as SettlementRequest[]);if(payoutRow.data)setPayoutAccount(payoutRow.data as unknown as PayoutAccount)
      }
    }catch{notify('تعذر تحميل بعض بيانات لوحة التحكم')}
    finally{setBusy(false)}
  },[client,role,userId,selectedRoot])

  useEffect(()=>{const timer=window.setTimeout(()=>void load(),0);return()=>window.clearTimeout(timer)},[load])
  useEffect(()=>()=>{if(locationWatchId!==null&&navigator.geolocation)navigator.geolocation.clearWatch(locationWatchId)},[locationWatchId])
  const uploadStoreLogo=async()=>{
    if(!store||!storeLogoFile)return
    const file=storeLogoFile
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)){notify('اختر صورة بصيغة JPG أو PNG أو WEBP');return}
    if(file.size>5*1024*1024){notify('حجم شعار المتجر يجب ألا يتجاوز 5 ميجابايت');return}
    setStoreLogoBusy(true)
    const extension=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg'
    const path=`${userId}/${store.id}/${Date.now()}.${extension}`
    const {data:uploadData,error:uploadError}=await client.storage.from('merchant-logos').upload(path,file,{contentType:file.type,upsert:false})
    if(uploadError||uploadData?.path!==path){setStoreLogoBusy(false);notify('تعذر تأكيد رفع شعار المتجر: '+(uploadError?.message||'لم يتم تأكيد مسار الملف'));return}
    const logoUrl=client.storage.from('merchant-logos').getPublicUrl(path).data.publicUrl
    if(!logoUrl){setStoreLogoBusy(false);notify('تم رفع الشعار لكن تعذر إنشاء رابط عرضه');return}
    const {data:updatedStore,error:updateError}=await client.from('stores').update({logo_url:logoUrl,updated_at:new Date().toISOString()}).eq('id',store.id).eq('owner_id',userId).select('logo_url').maybeSingle()
    setStoreLogoBusy(false)
    if(updateError||updatedStore?.logo_url!==logoUrl){await client.storage.from('merchant-logos').remove([path]);notify('فشل حفظ شعار المتجر: '+(updateError?.message||'لم يتم تأكيد ربط الصورة بالمتجر'));return}
    setStore(current=>current?{...current,logo_url:logoUrl}:current)
    setStoreLogoFile(null)
    notify('تم تحديث شعار المتجر بنجاح')
  }
  const roots=categories.filter(category=>!category.parent_id)
  const children=categories.filter(category=>category.parent_id===selectedRoot)
  const selectedCategory=categories.find(category=>category.id===productDraft.category_id)
  const rootForSelected=selectedCategory?categories.find(category=>category.id===selectedCategory.parent_id):null
  const clothingRoot=roots.find(category=>category.id===(rootForSelected?.id||selectedRoot))
  const categoryLabel=(clothingRoot?.name_ar||'')+' '+(selectedCategory?.name_ar||'')
  const clothingCategory=/(رجالي|رجال|نسائي|ستاتي|نساء|حريمي|أطفال|داخلية)/.test(categoryLabel)
  const categoryAttributePresets=/(حذاء|أحذية|صندل|بوط)/.test(categoryLabel)?['نوع الحذاء','مادة الجزء العلوي','مادة النعل','نوع الإغلاق','مقاومة الماء']:/(عطر|عطور|برفيوم)/.test(categoryLabel)?['تركيز العطر','حجم العبوة','العائلة العطرية','مدة الثبات','مناسب لـ']:/(إلكترون|هاتف|جوال|حاسوب|كمبيوتر|لابتوب|تابلت|شاشة)/.test(categoryLabel)?['الماركة','الموديل','سعة التخزين','الذاكرة RAM','نوع الاتصال','الضمان']:/(أثاث|أثاث منزلي|كنب|طاولة|كرسي|سرير)/.test(categoryLabel)?['الخامة','الأبعاد','عدد القطع','يتطلب تركيباً','بلد المنشأ']:/(عناية|تجميل|مكياج|بشرة|شعر|مستحضرات)/.test(categoryLabel)?['نوع البشرة أو الشعر','حجم العبوة','المكونات الرئيسية','طريقة الاستخدام','تاريخ الصلاحية']:/(ملابس|قميص|بنطال|فستان|جاكيت|عباية)/.test(categoryLabel)?['نوع القماش','نمط التصميم','طول القطعة','نوع الإغلاق','تعليمات الغسيل']:['الماركة','الموديل','الخامة أو المادة','الضمان','بلد المنشأ']
  const selectedCombinations=selectedColors.length&&selectedSizes.length?selectedColors.flatMap(color=>selectedSizes.map(size=>({color,size}))):selectedColors.length?selectedColors.map(color=>({color,size:null as string|null})):selectedSizes.map(size=>({color:null as string|null,size}))
  const variantKey=(color:string|null,size:string|null)=>`${color||''}::${size||''}`
  const toggleChoice=(value:string,selected:string[],setter:(next:string[])=>void)=>setter(selected.includes(value)?selected.filter(item=>item!==value):[...selected,value])

  const reviewApplication=async(kind:'merchant'|'courier',id:string,user:string,approve:boolean)=>{
    if(kind==='merchant'&&approve){
      const app=merchantApps.find(row=>row.id===id);const base=(app?.proposed_store_name||'store').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,32)
      const {error}=await client.rpc('approve_merchant_application',{p_application_id:id,p_store_slug:(base||'store')+'-'+user.slice(0,6)})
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
  const uploadAdImages=async()=>{
    if(!imageAdFiles.length){notify('اختر صورة إعلانية واحدة على الأقل');return}
    if(mediaBanners.length+imageAdFiles.length>10){notify('الحد الأعلى 10 صور إعلانية إجمالاً');return}
    setMediaBusy(true)
    const uploadedPaths:string[]=[]
    try{
      const uploaded:Array<{image_url:string;title:string;subtitle:string;link_url:string;display_seconds:number;sort_order:number;created_by:string}>=[]
      for(let index=0;index<imageAdFiles.length;index++){
        const file=imageAdFiles[index],extension=file.name.split('.').pop()?.toLowerCase()||'jpg'
        const path='banners/'+userId+'/'+Date.now()+'-'+index+'.'+extension
        const {data:uploadData,error:uploadError}=await client.storage.from('ad-media').upload(path,file,{upsert:false,contentType:file.type})
        if(uploadError)throw uploadError
        if(uploadData?.path!==path)throw new Error('لم يتم تأكيد رفع الصورة الإعلانية '+file.name)
        uploadedPaths.push(path)
        const {data:publicData}=client.storage.from('ad-media').getPublicUrl(path)
        if(!publicData.publicUrl)throw new Error('تعذر إنشاء رابط الصورة الإعلانية '+file.name)
        uploaded.push({image_url:publicData.publicUrl,title:'',subtitle:'',link_url:'',display_seconds:4,sort_order:mediaBanners.length+index,created_by:userId})
      }
      const {data,error}=await client.from('ad_banners').insert(uploaded).select('id,image_url,title,subtitle,link_url,display_seconds,sort_order')
      if(error)throw error
      if((data||[]).length!==uploaded.length)throw new Error('لم يتم تأكيد حفظ جميع سجلات الصور الإعلانية')
      setMediaBanners(old=>[...old,...(data as typeof mediaBanners)]);setImageAdFiles([]);notify('تم رفع الصور الإعلانية وحفظها بنجاح')
    }catch(error){
      if(uploadedPaths.length)await client.storage.from('ad-media').remove(uploadedPaths)
      notify('تعذر رفع الصور الإعلانية أو حفظها: '+(error instanceof Error?error.message:'خطأ غير معروف'))
    }finally{setMediaBusy(false)}
  }
  const removeAdImage=async(item:typeof mediaBanners[number])=>{
    if(!window.confirm('هل تريد إزالة هذا الإعلان المصور؟'))return
    const {error}=await client.from('ad_banners').delete().eq('id',item.id)
    if(error){notify('تعذر حذف الإعلان: '+error.message);return}
    const marker='/storage/v1/object/public/ad-media/'
    const path=item.image_url.includes(marker)?decodeURIComponent(item.image_url.split(marker)[1].split('?')[0]):''
    let storageWarning=''
    if(path){const {error:storageError}=await client.storage.from('ad-media').remove([path]);if(storageError)storageWarning='، لكن تعذر حذف ملف الصورة من التخزين: '+storageError.message}
    setMediaBanners(old=>old.filter(row=>row.id!==item.id));notify('تم حذف الإعلان المصور'+storageWarning)
  }
  const openInventory=async(product:ProductRow)=>{
    setInventoryProductId(product.id);setInventoryQuantity('');setInventoryVariantId('');setInventoryVariants([])
    const {data,error}=await client.from('product_variants').select('id,option_value,color,size,stock_quantity').eq('product_id',product.id).order('option_value')
    if(error){notify('تعذر تحميل خيارات المنتج: '+error.message);return}
    const rows=(data||[]) as InventoryVariant[];setInventoryVariants(rows);setInventoryVariantId(rows[0]?.id||'')
  }
  const addInventory=async()=>{
    const quantity=Math.floor(Number(inventoryQuantity))
    if(!inventoryProductId||!Number.isFinite(quantity)||quantity<1){notify('أدخل كمية صحيحة لا تقل عن 1');return}
    if(inventoryVariants.length&&!inventoryVariantId){notify('اختر خيار المنتج أولاً');return}
    setInventoryBusy(true)
    const {data,error}=await client.rpc('merchant_add_inventory' as any,{p_product_id:inventoryProductId,p_quantity:quantity,p_variant_id:inventoryVariantId||null} as any)
    setInventoryBusy(false)
    if(error){notify('تعذرت إضافة المخزون: '+error.message);return}
    notify('تمت إضافة المخزون. الكمية الجديدة: '+data);setInventoryProductId('');setInventoryQuantity('');setInventoryVariantId('');setInventoryVariants([]);void load()
  }
  const duplicateProduct=async(product:ProductRow)=>{
    if(!store)return
    const [{data:images,error:imageLoadError},{data:variants,error:variantLoadError}]=await Promise.all([
      client.from('product_images').select('image_url,alt_text,sort_order').eq('product_id',product.id).order('sort_order'),
      client.from('product_variants').select('option_name,option_value,color,size,color_hex,price_override_jod,image_url').eq('product_id',product.id)
    ])
    if(imageLoadError||variantLoadError){notify('تعذر تحميل صور أو خيارات المنتج لنسخه: '+(imageLoadError?.message||variantLoadError?.message));return}
    const {data:created,error}=await client.from('products').insert({
      store_id:store.id,category_id:product.category_id,name:product.name+' (نسخة)',
      slug:(product.name.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,'-').slice(0,38)||'product')+'-'+Date.now().toString().slice(-7),
      description:product.description||null,sku:null,barcode:null,price_jod:product.price_jod,compare_at_price_jod:product.compare_at_price_jod,merchant_metadata:product.merchant_metadata||{},stock_quantity:0,
      target_gender:(product as any).target_gender||'unisex',status:'draft'
    }).select('id').single()
    if(error||!created){notify('تعذر نسخ المنتج: '+(error?.message||'خطأ'));return}
    if(images?.length){const {error:imageError}=await client.from('product_images').insert(images.map((image,index)=>({product_id:created.id,image_url:image.image_url,alt_text:image.alt_text,sort_order:index})));if(imageError){notify('تم إنشاء النسخة لكن تعذر نسخ الصور: '+imageError.message);void load();return}}
    if(variants?.length){const {error:variantError}=await client.from('product_variants').insert(variants.map(variant=>({...variant,product_id:created.id,stock_quantity:0,sku:null,barcode:null})));if(variantError){notify('تم نسخ المنتج والصور لكن تعذر نسخ الخيارات: '+variantError.message);void load();return}}
    notify('تم إنشاء نسخة كمسودة بمخزون صفر، أضف مخزونها ثم أرسلها للمراجعة')
    void load()
  }
  const openProductEditor=async(product:ProductRow)=>{
    if(!store)return
    const [{count,error},{data:imageRows,error:imageError},{data:variantRows,error:variantError}]=await Promise.all([client.from('product_variants').select('id',{count:'exact',head:true}).eq('product_id',product.id),client.from('product_images').select('id,image_url,sort_order').eq('product_id',product.id).order('sort_order'),client.from('product_variants').select('id,option_name,option_value,color,size,sku,barcode,price_override_jod,stock_quantity').eq('product_id',product.id).order('option_value')])
    if(error||imageError||variantError){notify('تعذر تحميل خيارات أو صور المنتج: '+(error?.message||imageError?.message||variantError?.message));return}
    const metadata=product.merchant_metadata&&typeof product.merchant_metadata==='object'&&!Array.isArray(product.merchant_metadata)?product.merchant_metadata as Record<string,unknown>:{}
    const attributes=Array.isArray(metadata.attributes)?metadata.attributes.filter((item):item is {name:string;value:string}=>Boolean(item&&typeof item==='object'&&'name' in item&&'value' in item)).map(item=>({name:String(item.name||''),value:String(item.value||'')})):[]
    const shipping=metadata.shipping&&typeof metadata.shipping==='object'&&!Array.isArray(metadata.shipping)?metadata.shipping as Record<string,unknown>:{}
    setEditProductDetails({brand:String(metadata.brand||''),condition:String(metadata.condition||'new'),origin:String(metadata.origin||''),material:String(metadata.material||''),fit:String(metadata.fit||'regular'),care:String(metadata.care||''),weight_g:String(shipping.weight_g??''),length_cm:String(shipping.length_cm??''),width_cm:String(shipping.width_cm??''),height_cm:String(shipping.height_cm??''),sizeGuide:String(metadata.size_guide||''),tags:Array.isArray(metadata.tags)?metadata.tags.map(String).join(', '):''})
    setEditingProduct(product)
    setEditProductDraft({name:product.name,sku:product.sku||'',barcode:product.barcode||'',description:product.description||'',price:String(product.price_jod),compare_at_price:product.compare_at_price_jod?String(product.compare_at_price_jod):'',stock:String(product.stock_quantity),category_id:product.category_id||''})
    setEditProductVariants((variantRows||[]) as ProductEditVariant[])
    setEditProductAttributes(attributes)
    setEditProductImages((imageRows||[]) as Array<{id:string;image_url:string;sort_order:number}>)
    setEditProductImageFiles([])
    setEditProductHasVariants((count||0)>0)
  }
  const uploadEditedProductImages=async()=>{
    if(!store||!editingProduct||!editProductImageFiles.length||editProductImagesBusy)return
    if(editProductImages.length+editProductImageFiles.length>10){notify('الحد الأعلى 10 صور للمنتج');return}
    const allowed=['image/jpeg','image/png','image/webp','image/avif']
    const invalid=editProductImageFiles.find(file=>!allowed.includes(file.type)||file.size>10*1024*1024)
    if(invalid){notify('صيغة أو حجم الصورة غير مدعوم: '+invalid.name);return}
    setEditProductImagesBusy(true)
    const paths:string[]=[]
    try{
      const rows:Array<{product_id:string;image_url:string;sort_order:number;alt_text:string}>=[]
      for(let index=0;index<editProductImageFiles.length;index++){
        const file=editProductImageFiles[index],safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'-')
        const path=store.id+'/'+editingProduct.id+'/'+createUniqueToken()+'-'+index+'-'+safeName
        const {data,error}=await client.storage.from('product-media').upload(path,file,{contentType:file.type,upsert:false})
        if(error||data?.path!==path)throw new Error(error?.message||'لم يتم تأكيد رفع '+file.name)
        paths.push(path)
        const imageUrl=client.storage.from('product-media').getPublicUrl(path).data.publicUrl
        if(!imageUrl)throw new Error('تعذر إنشاء رابط الصورة '+file.name)
        rows.push({product_id:editingProduct.id,image_url:imageUrl,sort_order:editProductImages.length+index,alt_text:editProductDraft.name.trim()})
      }
      const {data,error}=await client.from('product_images').insert(rows).select('id,image_url,sort_order')
      if(error||(data||[]).length!==rows.length)throw new Error(error?.message||'لم يتم تأكيد حفظ جميع الصور')
      setEditProductImages(old=>[...old,...(data as Array<{id:string;image_url:string;sort_order:number}>)]);setEditProductImageFiles([])
      notify('تم رفع صور المنتج وربطها بنجاح')
      void load()
    }catch(error){
      if(paths.length)await client.storage.from('product-media').remove(paths)
      notify('تعذر حفظ صور المنتج: '+(error instanceof Error?error.message:'خطأ غير معروف'))
    }finally{setEditProductImagesBusy(false)}
  }
  const removeEditedProductImage=async(image:{id:string;image_url:string;sort_order:number})=>{
    if(!editingProduct||!window.confirm('هل تريد حذف هذه الصورة من المنتج؟'))return
    const {error}=await client.from('product_images').delete().eq('id',image.id).eq('product_id',editingProduct.id)
    if(error){notify('تعذر حذف سجل الصورة: '+error.message);return}
    const marker='/storage/v1/object/public/product-media/'
    const path=image.image_url.includes(marker)?decodeURIComponent(image.image_url.split(marker)[1].split('?')[0]):''
    let warning=''
    if(path){const {error:storageError}=await client.storage.from('product-media').remove([path]);if(storageError)warning='، لكن تعذر حذف الملف من التخزين: '+storageError.message}
    setEditProductImages(old=>old.filter(row=>row.id!==image.id).map((row,index)=>({...row,sort_order:index})))
    notify('تم حذف الصورة'+warning)
  }
  const moveEditedProductImage=async(index:number,direction:-1|1)=>{
    if(!editingProduct)return
    const nextIndex=index+direction
    if(nextIndex<0||nextIndex>=editProductImages.length)return
    const reordered=[...editProductImages]
    ;[reordered[index],reordered[nextIndex]]=[reordered[nextIndex],reordered[index]]
    const {error}=await Promise.all(reordered.map((image,sort_order)=>client.from('product_images').update({sort_order}).eq('id',image.id).eq('product_id',editingProduct.id))).then(results=>({error:results.find(result=>result.error)?.error||null}))
    if(error){notify('تعذر حفظ ترتيب الصور: '+error.message);return}
    setEditProductImages(reordered.map((image,sort_order)=>({...image,sort_order})))
  }
  const saveProductEdits=async()=>{
    if(!store||!editingProduct||editProductBusy)return
    const price=Number(editProductDraft.price),stock=Math.floor(Number(editProductDraft.stock))
    if(!editProductDraft.name.trim()||!Number.isFinite(price)||price<=0||(!editProductHasVariants&&(!Number.isFinite(stock)||stock<0))){notify('تحقق من الاسم والسعر والمخزون');return}
    if(!editProductDraft.category_id){notify('اختر تصنيف المنتج');return}
    if(editProductDraft.barcode.trim()&&!/^[A-Za-z0-9._/-]{3,64}$/.test(editProductDraft.barcode.trim())){notify('باركود المنتج يجب أن يكون من 3 إلى 64 رمزاً إنجليزياً أو رقماً');return}
    const editCategory=categories.find(category=>category.id===editProductDraft.category_id)
    const editRoot=editCategory?.parent_id?categories.find(category=>category.id===editCategory.parent_id):editCategory
    const editClothing=/(رجالي|رجال|نسائي|ستاتي|نساء|حريمي|أطفال|داخلية)/.test((editRoot?.name_ar||'')+' '+(editCategory?.name_ar||''))
    if(editClothing&&(!editProductVariants.length||editProductVariants.some(variant=>!variant.color||!variant.size))){notify('تصنيف الملابس يتطلب وجود لون ومقاس لكل خيار من خيارات المنتج');return}
    const variantSkus=editProductVariants.map(variant=>variant.sku?.trim().toLowerCase()).filter(Boolean)
    const variantBarcodes=editProductVariants.map(variant=>variant.barcode?.trim().toLowerCase()).filter(Boolean)
    if(new Set(variantSkus).size!==variantSkus.length){notify('يوجد SKU مكرر بين خيارات المنتج');return}
    if(new Set(variantBarcodes).size!==variantBarcodes.length){notify('يوجد باركود مكرر بين خيارات المنتج');return}
    const measurements=[editProductDetails.weight_g,editProductDetails.length_cm,editProductDetails.width_cm,editProductDetails.height_cm].filter(value=>value.trim()!=='').map(Number)
    if(measurements.some(value=>!Number.isFinite(value)||value<0)){notify('تحقق من الوزن والأبعاد؛ يجب أن تكون أرقاماً غير سالبة');return}
    setEditProductBusy(true)
    const previous=editingProduct.merchant_metadata&&typeof editingProduct.merchant_metadata==='object'&&!Array.isArray(editingProduct.merchant_metadata)?editingProduct.merchant_metadata as Record<string,unknown>:{}
    const previousShipping=previous.shipping&&typeof previous.shipping==='object'&&!Array.isArray(previous.shipping)?previous.shipping as Record<string,unknown>:{}
    const metadata={...previous,brand:editProductDetails.brand.trim()||null,condition:editProductDetails.condition,origin:editProductDetails.origin.trim()||null,material:editProductDetails.material.trim()||null,fit:editProductDetails.fit,care:editProductDetails.care.trim()||null,shipping:{...previousShipping,weight_g:editProductDetails.weight_g?Number(editProductDetails.weight_g):null,length_cm:editProductDetails.length_cm?Number(editProductDetails.length_cm):null,width_cm:editProductDetails.width_cm?Number(editProductDetails.width_cm):null,height_cm:editProductDetails.height_cm?Number(editProductDetails.height_cm):null},size_guide:editProductDetails.sizeGuide.trim()||null,tags:editProductDetails.tags.split(',').map(tag=>tag.trim()).filter(Boolean),attributes:editProductAttributes.filter(item=>item.name.trim()&&item.value.trim()).map(item=>({name:item.name.trim(),value:item.value.trim()}))}
    const compareAt=editProductDraft.compare_at_price.trim()?Number(editProductDraft.compare_at_price):null
    if(compareAt!==null&&(!Number.isFinite(compareAt)||compareAt<=price)){setEditProductBusy(false);notify('يجب أن يكون السعر قبل الخصم أكبر من السعر الحالي');return}
    const changes:{name:string;sku:string|null;barcode:string|null;description:string|null;price_jod:number;compare_at_price_jod:number|null;category_id:string;merchant_metadata:Json;updated_at:string;stock_quantity?:number}={name:editProductDraft.name.trim(),sku:editProductDraft.sku.trim()||null,barcode:editProductDraft.barcode.trim()||null,description:editProductDraft.description.trim()||null,price_jod:price,compare_at_price_jod:compareAt,category_id:editProductDraft.category_id,merchant_metadata:metadata as unknown as Json,updated_at:new Date().toISOString()}
    if(!editProductHasVariants)changes.stock_quantity=stock
    const invalidVariant=editProductVariants.find(variant=>!Number.isInteger(Number(variant.stock_quantity))||Number(variant.stock_quantity)<0||variant.price_override_jod!==null&&(!Number.isFinite(Number(variant.price_override_jod))||Number(variant.price_override_jod)<=0))
    if(invalidVariant){setEditProductBusy(false);notify('تحقق من سعر ومخزون الخيار '+invalidVariant.option_value);return}
    const {data,error}=await (client.from('products') as any).update(changes).eq('id',editingProduct.id).eq('store_id',store.id).select('id').maybeSingle()
    if(error||!data){setEditProductBusy(false);notify('تعذر حفظ تعديلات المنتج: '+(error?.message||'لم يتم تأكيد حفظ المنتج'));return}
    for(const variant of editProductVariants){
      const {error:variantError}=await client.from('product_variants').update({sku:variant.sku?.trim()||null,barcode:variant.barcode?.trim()||null,price_override_jod:variant.price_override_jod===null?null:Number(variant.price_override_jod),stock_quantity:Number(variant.stock_quantity)}).eq('id',variant.id).eq('product_id',editingProduct.id)
      if(variantError){setEditProductBusy(false);notify('تم حفظ بيانات المنتج الأساسية، لكن تعذر تحديث الخيار '+variant.option_value+': '+variantError.message);void load();return}
    }
    setEditProductBusy(false)
    setEditingProduct(null);notify('تم حفظ تعديلات المنتج بنجاح');void load()
  }
  const prepareProductsCsv=async(file:File)=>{
    if(file.size>5*1024*1024){notify('حجم ملف Excel أو CSV يجب ألا يتجاوز 5 ميجابايت');return}
    try{
      const isXlsx=/\.xlsx$/i.test(file.name)
      const records:string[][]=isXlsx?await readXlsxRows(file):[]
      if(!isXlsx){
        const source=(await file.text()).replace(/^\uFEFF/,'')
        const csvRecords:string[][]=[]
        let row:string[]=[],cell='',quoted=false
        for(let index=0;index<source.length;index++){
          const char=source[index]
          if(quoted){
            if(char==='"'&&source[index+1]==='"'){cell+='"';index++}
            else if(char==='"')quoted=false
            else cell+=char
          }else if(char==='"'&&cell==='')quoted=true
          else if(char===','){row.push(cell);cell=''}
          else if(char==='\n'||char==='\r'){
            row.push(cell);cell=''
            if(row.some(value=>value.trim()))csvRecords.push(row)
            row=[]
            if(char==='\r'&&source[index+1]==='\n')index++
          }else cell+=char
        }
        if(cell.length||row.length){row.push(cell);if(row.some(value=>value.trim()))csvRecords.push(row)}
        records.push(...csvRecords)
      }
      if(records.length<2)throw new Error('الملف لا يحتوي على صفوف منتجات')
      const headers=records[0].map(value=>value.trim().toLowerCase())
      const required=['name','price_jod','stock_quantity','category_id']
      const missing=required.filter(header=>!headers.includes(header))
      if(missing.length)throw new Error('الأعمدة المطلوبة غير موجودة: '+missing.join(', '))
      const column=(record:string[],name:string)=>record[headers.indexOf(name)]?.trim()||''
      const errors:string[]=[],prepared:CsvProductImportRow[]=[]
      const seenSkus=new Set<string>(),seenBarcodes=new Set<string>()
      for(let index=1;index<records.length;index++){
        const record=records[index],line=index+1
        const name=column(record,'name'),sku=column(record,'sku')||null,barcode=column(record,'barcode')||null,price=Number(column(record,'price_jod')),stock=Number(column(record,'stock_quantity')),categoryId=column(record,'category_id')
        const category=categories.find(item=>item.id===categoryId)
        const root=category?.parent_id?categories.find(item=>item.id===category.parent_id):category
        const isClothing=Boolean(category&&/(رجالي|رجال|نسائي|ستاتي|نساء|حريمي|أطفال|داخلية)/.test((root?.name_ar||'')+' '+category.name_ar))
        const problems:string[]=[]
        if(!name)problems.push('اسم المنتج فارغ')
        if(!Number.isFinite(price)||price<=0)problems.push('السعر غير صحيح')
        if(!Number.isInteger(stock)||stock<0)problems.push('المخزون يجب أن يكون عدداً صحيحاً غير سالب')
        if(!category)problems.push('معرّف التصنيف غير موجود أو غير نشط')
        if(isClothing)problems.push('منتجات الملابس يجب استيراد خياراتها من نموذج الإضافة الكامل')
        if(sku&&seenSkus.has(sku.toLowerCase()))problems.push('رمز SKU مكرر داخل الملف')
        if(sku)seenSkus.add(sku.toLowerCase())
        if(barcode&&!/^[A-Za-z0-9._/-]{3,64}$/.test(barcode))problems.push('الباركود يجب أن يكون من 3 إلى 64 رمزاً إنجليزياً أو رقماً')
        if(barcode&&seenBarcodes.has(barcode.toLowerCase()))problems.push('باركود مكرر داخل الملف')
        if(barcode)seenBarcodes.add(barcode.toLowerCase())
        if(problems.length)errors.push('السطر '+line+': '+problems.join('، '))
        else prepared.push({line,name,sku,barcode,price_jod:price,stock_quantity:stock,category_id:categoryId,description:column(record,'description')||null})
      }
      if(prepared.length>200)throw new Error('الحد الأعلى 200 منتج في عملية الاستيراد الواحدة')
      setCsvImportRows(prepared);setCsvImportErrors(errors)
      notify('تمت قراءة الملف: '+prepared.length+' منتج صالح و'+errors.length+' سطر يحتاج تصحيحاً')
    }catch(error){setCsvImportRows([]);setCsvImportErrors([]);notify('تعذر قراءة ملف CSV: '+(error instanceof Error?error.message:'خطأ غير معروف'))}
  }
  const importProductsCsv=async()=>{
    if(!store||!csvImportRows.length||csvImportBusy)return
    setCsvImportBusy(true)
    try{
      const skus=csvImportRows.map(row=>row.sku).filter((value):value is string=>Boolean(value))
      const barcodes=csvImportRows.map(row=>row.barcode).filter((value):value is string=>Boolean(value))
      if(skus.length){
        const {data:existing,error}=await client.from('products').select('sku').eq('store_id',store.id).in('sku',skus)
        if(error)throw new Error('تعذر التحقق من رموز SKU الحالية: '+error.message)
        const duplicates=(existing||[]).map(row=>row.sku).filter((value):value is string=>Boolean(value))
        if(duplicates.length)throw new Error('رموز SKU موجودة مسبقاً في المتجر: '+duplicates.join('، '))
      }
      if(barcodes.length){
        const {data:existing,error}=await client.from('products').select('barcode').in('barcode',barcodes)
        if(error)throw new Error('تعذر التحقق من الباركود الحالي: '+error.message)
        const duplicates=(existing||[]).map(row=>row.barcode).filter((value):value is string=>Boolean(value))
        if(duplicates.length)throw new Error('باركود موجود مسبقاً: '+duplicates.join('، '))
      }
      const now=Date.now()
      const payload=csvImportRows.map((row,index)=>({store_id:store.id,category_id:row.category_id,name:row.name,slug:(row.name.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'product')+'-'+(now+index).toString(36),description:row.description,sku:row.sku,price_jod:row.price_jod,barcode:row.barcode,compare_at_price_jod:null,stock_quantity:row.stock_quantity,target_gender:'unisex',status:'draft' as const}))
      const {data,error}=await client.from('products').insert(payload).select('id')
      if(error||(data||[]).length!==payload.length)throw new Error(error?.message||'لم يتم تأكيد استيراد جميع المنتجات')
      setCsvImportRows([]);setCsvImportErrors([])
      notify('تم استيراد '+data.length+' منتج كمسودات بانتظار مراجعة الإدارة')
      void load()
    }catch(error){notify('تعذر استيراد المنتجات: '+(error instanceof Error?error.message:'خطأ غير معروف'))}
    finally{setCsvImportBusy(false)}
  }
  const exportProductsCsv=()=>{
    const columns=['id','name','sku','barcode','price_jod','compare_at_price_jod','stock_quantity','status','category_id','description']
    const quote=(value:unknown)=>'"'+String(value??'').replace(/"/g,'""')+'"'
    const csv='\uFEFF'+[columns.join(','),...products.map(product=>[product.id,product.name,product.sku,product.barcode,product.price_jod,product.compare_at_price_jod,product.stock_quantity,product.status,product.category_id,product.description].map(quote).join(','))].join('\r\n')
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}))
    const link=document.createElement('a');link.href=url;link.download='toor-be-products-'+new Date().toISOString().slice(0,10)+'.csv';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url)
    notify('تم تجهيز ملف CSV لمنتجات متجرك')
  }
  const exportProductsXlsx=()=>{
    const columns=['id','name','sku','barcode','price_jod','compare_at_price_jod','stock_quantity','status','category_id','description']
    const rows:Array<Array<string|number|null>>=[columns,...products.map(product=>[product.id,product.name,product.sku,product.barcode,product.price_jod,product.compare_at_price_jod,product.stock_quantity,product.status,product.category_id,product.description])]
    const blob=createXlsxBlob(rows)
    const url=URL.createObjectURL(blob)
    const link=document.createElement('a');link.href=url;link.download='toor-be-products-'+new Date().toISOString().slice(0,10)+'.xlsx';document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(url)
    notify('تم تجهيز ملف Excel لمنتجات متجرك')
  }
  const toggleProductVisibility=async(product:ProductRow)=>{
    if(!['active','hidden'].includes(product.status)){notify('يمكن إيقاف أو إعادة نشر المنتجات المعتمدة فقط');return}
    const next=product.status==='active'?'hidden':'active'
    const {error}=await client.from('products').update({status:next,updated_at:new Date().toISOString()}).eq('id',product.id)
    if(error){notify('تعذر تغيير حالة المنتج: '+error.message);return}
    notify(next==='hidden'?'تم إيقاف عرض المنتج مؤقتاً':'تمت إعادة نشر المنتج')
    void load()
  }
  const markAdminNotificationRead=async(id:string)=>{
    const now=new Date().toISOString()
    const {error}=await client.from('notifications').update({read_at:now}).eq('id',id).eq('user_id',userId)
    if(error){notify('تعذر تحديد التنبيه كمقروء: '+error.message);return}
    setAdminNotifications(rows=>rows.map(row=>row.id===id?{...row,read_at:now}:row))
    notify('تم تحديد التنبيه كمقروء')
  }

  const startCourierLocationSharing=()=>{
    if(!navigator.geolocation){notify('هذا الجهاز لا يدعم تحديد الموقع');return}
    if(locationWatchId!==null)return
    const watchId=navigator.geolocation.watchPosition(async position=>{
      const activeShipments=shipments.filter(item=>item.status==='out_for_delivery')
      if(!activeShipments.length)return
      const updatedAt=new Date().toISOString()
      const rows=activeShipments.map(item=>({shipment_id:item.id,courier_id:userId,latitude:position.coords.latitude,longitude:position.coords.longitude,accuracy_m:position.coords.accuracy,is_active:true,updated_at:updatedAt}))
      const {error}=await client.from('courier_live_locations' as any).upsert(rows as any,{onConflict:'shipment_id'})
      if(error)notify('تعذر تحديث موقعك المباشر: '+error.message)
    },error=>{
      setLocationSharing(false)
      navigator.geolocation.clearWatch(watchId)
      setLocationWatchId(null)
      notify(error.code===1?'يرجى السماح للمنصة بالوصول إلى الموقع لتفعيل التتبع':'تعذر تحديد موقعك الحالي')
    },{enableHighAccuracy:true,maximumAge:5000,timeout:15000})
    setLocationWatchId(watchId)
    setLocationSharing(true)
    notify('بدأت مشاركة موقعك مع مشتري الطلبات قيد التوصيل')
  }
  const stopCourierLocationSharing=async()=>{
    if(locationWatchId!==null&&navigator.geolocation)navigator.geolocation.clearWatch(locationWatchId)
    setLocationWatchId(null);setLocationSharing(false)
    const {error}=await client.from('courier_live_locations' as any).update({is_active:false,updated_at:new Date().toISOString()}).eq('courier_id',userId)
    if(error)notify('تم إيقاف مشاركة الموقع على الجهاز، لكن تعذر تحديث حالة التتبع')
    else notify('تم إيقاف مشاركة الموقع المباشر')
  }
  const updateMerchantStatus=async(item:MerchantOrderItem,next:string)=>{
    const {error}=await client.from('order_items').update({merchant_status:next}).eq('id',item.id).eq('order_id',item.order_id)
    if(error){notify('تعذر تحديث حالة المنتج: '+error.message);return}
    notify('تم تحديث حالة تجهيز المنتج');void load()
  }
  const validateProductStudioStep=(step:number)=>{
    if(step===1){if(!productDraft.name.trim()){notify('أدخل اسم المنتج أولاً');return false}if(!productDraft.price||!Number.isFinite(Number(productDraft.price))||Number(productDraft.price)<=0){notify('أدخل سعراً صحيحاً للمنتج');return false}if(!productDraft.stock||!Number.isFinite(Number(productDraft.stock))||Number(productDraft.stock)<1){notify('أدخل كمية مخزون صحيحة');return false}if(productDraft.barcode.trim()&&!/^[A-Za-z0-9._/-]{3,64}$/.test(productDraft.barcode.trim())){notify('تحقق من صيغة الباركود');return false}}
    if(step===2&&!productDraft.category_id){notify('اختر القسم والفئة قبل المتابعة');return false}
    if(step===4&&clothingCategory&&(!selectedColors.length||!selectedSizes.length)){notify('منتجات الملابس تتطلب لوناً ومقاساً واحداً على الأقل');return false}
    if(step===4&&(selectedColors.length+selectedSizes.length>0)&&!selectedCombinations.length){notify('تعذر تكوين خيارات المنتج؛ راجع الألوان والمقاسات');return false}
    return true
  }
  const moveProductStudio=(next:number)=>{if(next>productStudioStep){if(next!==productStudioStep+1){notify('أكمل المراحل بالترتيب حتى لا تتجاوز أي خطوة');return}if(!validateProductStudioStep(productStudioStep))return}setProductStudioStep(Math.min(5,Math.max(1,next)))}

  const createProduct=async()=>{
    if(productSavingRef.current)return
    if(!store||!productDraft.name.trim()||!productDraft.price||!productDraft.stock||!productDraft.category_id){notify('أكمل اسم المنتج والسعر والمخزون والتصنيف');return}
    if(clothingCategory&&(!selectedColors.length||!selectedSizes.length)){notify('منتجات الملابس تتطلب اختيار لون ومقاس معاً');return}
    if(productFiles.length>5){notify('الحد الأعلى خمس صور');return}
    const allowedImageTypes=['image/jpeg','image/png','image/webp','image/avif']
    const allImageFiles=[...productFiles,...Object.entries(colorImageFiles).filter(([color])=>selectedColors.includes(color)).map(([,file])=>file)]
    const invalidImage=allImageFiles.find(file=>!allowedImageTypes.includes(file.type)||file.size>10*1024*1024)
    if(invalidImage){notify(!allowedImageTypes.includes(invalidImage.type)?'صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WEBP أو AVIF':'حجم الصورة يتجاوز الحد المسموح (10 ميجابايت)');return}
    const quantity=Math.max(0,Math.floor(Number(productDraft.stock)))
    if(productDraft.barcode.trim()&&!/^[A-Za-z0-9._/-]{3,64}$/.test(productDraft.barcode.trim())){notify('الباركود يجب أن يكون من 3 إلى 64 رمزاً إنجليزياً أو رقماً');return}
    if(!Number.isFinite(quantity)||quantity<1||!Number.isFinite(Number(productDraft.price))||Number(productDraft.price)<=0||productDraft.compare_at_price.trim()&&(!Number.isFinite(Number(productDraft.compare_at_price))||Number(productDraft.compare_at_price)<=Number(productDraft.price))){notify('تحقق من السعر والمخزون والسعر قبل الخصم');return}
    const hasVariants=selectedColors.length>0||selectedSizes.length>0
    const combinations=selectedCombinations
    if(hasVariants&&!combinations.length){notify('لم يتم إنشاء خيارات للمنتج. راجع الألوان والمقاسات المختارة');return}
    const perVariant=combinations.map(option=>{const setting=variantSettings[variantKey(option.color,option.size)];const stock=setting?.stock===''||setting?.stock===undefined?quantity:Math.max(0,Math.floor(Number(setting.stock)));const price=setting?.price?Number(setting.price):null;return {...option,stock,price}})
    if(perVariant.some(option=>!Number.isFinite(option.stock)||option.stock<0||option.price!==null&&(!Number.isFinite(option.price)||option.price<=0))){notify('تحقق من مخزون وسعر كل توليفة');return}
    if(perVariant.length&&perVariant.every(option=>option.stock===0)){notify('يجب توفير مخزون لتوليفة واحدة على الأقل');return}
    productSavingRef.current=true
    setProductSaving(true)
    let createdId:string|null=null
    const uploadedPaths:string[]=[]
    try{
      const slug=(productDraft.name.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,'-').replace(/^-|-$/g,'').slice(0,45)||'product')+'-'+createUniqueToken()
      const merchantMetadata={brand:productDetails.brand.trim()||null,condition:productDetails.condition,origin:productDetails.origin.trim()||null,material:productDetails.material.trim()||null,fit:productDetails.fit,care:productDetails.care.trim()||null,shipping:{weight_g:productDetails.weight_g?Number(productDetails.weight_g):null,length_cm:productDetails.length_cm?Number(productDetails.length_cm):null,width_cm:productDetails.width_cm?Number(productDetails.width_cm):null,height_cm:productDetails.height_cm?Number(productDetails.height_cm):null},size_guide:productDetails.sizeGuide.trim()||null,tags:productDetails.tags.split(',').map(tag=>tag.trim()).filter(Boolean),attributes:customProductAttributes.filter(item=>item.name.trim()&&item.value.trim()).map(item=>({name:item.name.trim(),value:item.value.trim()}))}
      const {data:created,error:createError}=await client.from('products').insert({store_id:store.id,category_id:productDraft.category_id,name:productDraft.name.trim(),slug,description:productDraft.description.trim()||null,sku:productDraft.sku.trim()||null,price_jod:Number(productDraft.price),barcode:productDraft.barcode.trim()||null,compare_at_price_jod:productDraft.compare_at_price.trim()?Number(productDraft.compare_at_price):null,merchant_metadata:merchantMetadata as unknown as Json,stock_quantity:perVariant.length?perVariant.reduce((sum,option)=>sum+option.stock,0):quantity,target_gender:/(رجالي|رجال|ذكور)/.test(clothingRoot?.name_ar||'')?'male':/(نسائي|ستاتي|نساء|حريمي)/.test(clothingRoot?.name_ar||'')?'female':'unisex',status:'draft'}).select('id').single()
      if(createError||!created)throw new Error('تعذر إنشاء المنتج: '+(createError?.message||'لم يتم إرجاع رقم المنتج'))
      createdId=created.id
      const uploadImage=async(file:File,path:string)=>{
        const {data,error}=await client.storage.from('product-media').upload(path,file,{contentType:file.type,upsert:false})
        if(error)throw new Error('فشل رفع الصورة '+file.name+': '+error.message)
        if(!data?.path||data.path!==path)throw new Error('لم يتم تأكيد رفع الصورة '+file.name)
        uploadedPaths.push(path)
        const publicUrl=client.storage.from('product-media').getPublicUrl(path).data.publicUrl
        if(!publicUrl||!/^https?:\/\//.test(publicUrl))throw new Error('تعذر إنشاء رابط الصورة '+file.name)
        return publicUrl
      }
      const uploadedColorImages:Record<string,string>={}
      for(const [color,file] of Object.entries(colorImageFiles)){
        if(!selectedColors.includes(color))continue
        const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'-')
        const path=store.id+'/'+createdId+'/colors/'+createUniqueToken()+'-'+safeName
        uploadedColorImages[color]=await uploadImage(file,path)
      }
      const uploaded:string[]=[]
      for(let index=0;index<productFiles.length;index++){
        const file=productFiles[index]
        const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'-')
        const path=store.id+'/'+createdId+'/'+createUniqueToken()+'-'+index+'-'+safeName
        uploaded.push(await uploadImage(file,path))
      }
      if(uploaded.length){
        const {data:imageRows,error:imageError}=await client.from('product_images').insert(uploaded.map((image_url,index)=>({product_id:createdId!,image_url,sort_order:index,alt_text:productDraft.name.trim()}))).select('id,image_url')
        if(imageError)throw new Error('تم رفع الصور لكن تعذر ربطها بالمنتج: '+imageError.message)
        if((imageRows||[]).length!==uploaded.length||(imageRows||[]).some(row=>!row.image_url))throw new Error('لم يتم تأكيد حفظ جميع صور المنتج في قاعدة البيانات')
      }
      const variants=perVariant.map((option,index)=>({product_id:createdId!,option_name:selectedColors.length&&selectedSizes.length?'اللون والمقاس':selectedColors.length?'اللون':'المقاس',option_value:[option.color,option.size].filter(Boolean).join(' - '),color:option.color,size:option.size,color_hex:COLORS.find(item=>item.name===option.color)?.hex||(option.color?customColorHexByName[option.color]||null:null),image_url:option.color?uploadedColorImages[option.color]||null:null,barcode:variantBarcodePrefix.trim()?variantBarcodePrefix.trim()+'-'+String(index+1).padStart(3,'0'):null,stock_quantity:option.stock,price_override_jod:option.price,sku:productDraft.sku.trim()?productDraft.sku.trim()+'-'+(index+1):null}))
      let variantRows:Array<{id:string;color:string|null;size:string|null;stock_quantity:number;image_url:string|null}> = []
      if(variants.length){
        const {data,error}=await client.from('product_variants').insert(variants).select('id,color,size,stock_quantity,image_url')
        if(error)throw new Error('تعذر حفظ الألوان والمقاسات: '+error.message)
        variantRows=(data||[]) as typeof variantRows
        if(variantRows.length!==variants.length)throw new Error('لم يتم تأكيد حفظ جميع خيارات المنتج')
        if(selectedColors.length&&selectedSizes.length&&new Set(variantRows.map(row=>row.color+'::'+row.size)).size!==variants.length)throw new Error('بعض توليفات اللون والمقاس لم تُحفظ كما تم اختيارها')
      }
      for(const [color,url] of Object.entries(uploadedColorImages)){
        if(!variantRows.some(row=>row.color===color&&row.image_url===url))throw new Error('تم رفع صورة اللون '+color+' لكن لم يتم ربطها بخيارات المنتج')
      }
      setProductDraft({name:'',sku:'',barcode:'',description:'',price:'',compare_at_price:'',stock:'',category_id:''});setProductDetails({brand:'',condition:'new',origin:'',material:'',fit:'regular',care:'',weight_g:'',length_cm:'',width_cm:'',height_cm:'',sizeGuide:'',tags:''});setCustomProductAttributes([]);setVariantBarcodePrefix('');setSelectedColors([]);setSelectedSizes([]);setVariantSettings({});setColorImageFiles({});setCustomColorName('');setCustomColorHex('#777777');setProductFiles([]);setShowProductForm(false);setProductStudioStep(1);window.localStorage.removeItem('toorbe-product-studio-draft-'+userId);setTab('products')
      notify(hasVariants?'تم إرسال المنتج للمراجعة، وتم تأكيد حفظ الخيارات والصور':'تم إرسال المنتج للمراجعة، وتم تأكيد حفظ بياناته وصوره')
      void load()
    }catch(error){
      const reason=error instanceof Error?error.message:'خطأ غير معروف أثناء حفظ المنتج'
      let cleanupMessage=''
      if(uploadedPaths.length){
        const {error:removeError}=await client.storage.from('product-media').remove(uploadedPaths)
        if(removeError)cleanupMessage=' وتعذر حذف بعض الصور المرفوعة مؤقتاً: '+removeError.message
      }
      if(createdId){
        const {error:deleteError}=await client.from('products').delete().eq('id',createdId)
        if(deleteError)cleanupMessage+=' ولم نتمكن من حذف المسودة غير المكتملة ('+createdId+'): '+deleteError.message
      }
      notify('فشل إرسال المنتج: '+reason+(cleanupMessage||'')+'؛ لم يتم إرساله للمراجعة')
      void load()
    }finally{
      productSavingRef.current=false
      setProductSaving(false)
    }
  }
  const reviewProduct=async(product:ProductRow,approve:boolean)=>{
    const {data:updated,error}=await client.from('products').update({status:approve?'active':'hidden',updated_at:new Date().toISOString()}).eq('id',product.id).eq('status','draft').select('id').maybeSingle()
    if(error||!updated){notify('تعذر تحديث المنتج: '+(error?.message||'المنتج لم يعد بانتظار المراجعة'));return}
    const owner=product.stores?.owner_id
    const {error:noticeError}=owner?await client.from('notifications').insert({user_id:owner,title:approve?'تم اعتماد منتجك':'لم تتم الموافقة على منتجك',body:approve?'أصبح منتجك منشوراً في المتجر.':'راجع بيانات المنتج ثم تواصل مع الإدارة.',kind:'product_review',data:{product_id:product.id,destination:'store'} as unknown as Json}):{error:null}
    notify((approve?'تم اعتماد المنتج ونشره':'تم رفض المنتج')+(noticeError?'، لكن تعذر إرسال إشعار للتاجر: '+noticeError.message:''))
    void load()
  }
  const createMerchantDiscount=async()=>{
    if(!store||!discountDraft.title.trim()||!discountDraft.discount_value){notify('أدخل عنوان الخصم وقيمته');return}
    const value=Number(discountDraft.discount_value)
    if(!Number.isFinite(value)||value<=0||(discountDraft.discount_type==='percent'&&value>100)){notify('قيمة الخصم غير صحيحة');return}
    if(!discountDraft.applies_to_all&&!discountDraft.product_ids.length){notify('اختر منتجاً واحداً على الأقل');return}
    if(new Date(discountDraft.expires_at)<=new Date(discountDraft.starts_at)){notify('تاريخ الانتهاء يجب أن يكون بعد البداية');return}
    const {error}=await client.from('merchant_discount_requests' as any).insert({store_id:store.id,merchant_id:userId,title:discountDraft.title.trim(),discount_type:discountDraft.discount_type,discount_value:value,applies_to_all:discountDraft.applies_to_all,product_ids:discountDraft.applies_to_all?[]:discountDraft.product_ids,starts_at:new Date(discountDraft.starts_at).toISOString(),expires_at:new Date(discountDraft.expires_at).toISOString()})
    if(error){notify('تعذر إرسال طلب الخصم: '+error.message);return}
    setDiscountDraft(v=>({...v,title:'',discount_value:'',product_ids:[],applies_to_all:true}))
    notify('تم إرسال طلب الخصم إلى الإدارة');void load()
  }
  const reviewDiscountRequest=async(row:DiscountRequest,publish:boolean)=>{
    const {error}=await client.from('merchant_discount_requests' as any).update({status:publish?'published':'rejected',reviewed_by:userId,reviewed_at:new Date().toISOString(),published_at:publish?new Date().toISOString():null}).eq('id',row.id).eq('status','pending')
    if(error){notify('تعذر تحديث طلب الخصم: '+error.message);return}
    const {error:merchantNoticeError}=await client.from('notifications').insert({user_id:row.merchant_id,title:publish?'تم اعتماد طلب الخصم':'تم رفض طلب الخصم',body:publish?'اعتمدت الإدارة طلب الخصم وسيظهر للمستخدمين عبر الرسائل الداخلية.':'لم توافق الإدارة على طلب الخصم.',kind:'merchant_discount_review',data:{discount_request_id:row.id,destination:'store'}})
    if(publish){
      const {data:buyers,error:buyerError}=await client.from('profiles').select('id').eq('role','buyer')
      if(buyerError){notify('تم اعتماد الخصم لكن تعذر تحميل مستلمي الرسائل'+(merchantNoticeError?'، وتعذر إشعار التاجر: '+merchantNoticeError.message:''));void load();return}
      const label=row.discount_type==='percent'?row.discount_value+'%':money(row.discount_value)
      const body='خصم من '+(row.stores?.name||'أحد المتاجر')+': '+row.title+' — '+label+'. صالح حتى '+new Date(row.expires_at).toLocaleDateString('ar-JO')
      const messages=(buyers||[]).map(buyer=>({user_id:buyer.id,title:'عرض خصم جديد',body,kind:'merchant_discount',data:{discount_request_id:row.id,store_id:row.store_id,product_ids:row.product_ids,applies_to_all:row.applies_to_all,discount_type:row.discount_type,discount_value:row.discount_value,starts_at:row.starts_at,expires_at:row.expires_at,destination:'store'}}))
      for(let i=0;i<messages.length;i+=400){const {error:sendError}=await client.from('notifications').insert(messages.slice(i,i+400));if(sendError){notify('تم نشر الطلب لكن تعذر إرسال جميع الرسائل'+(merchantNoticeError?'، وتعذر إشعار التاجر: '+merchantNoticeError.message:''));void load();return}}
      notify('تم نشر الخصم وإرسال الرسائل الداخلية إلى '+messages.length+' مشتري'+(merchantNoticeError?'، لكن تعذر إشعار التاجر: '+merchantNoticeError.message:''))
    }else notify('تم رفض طلب الخصم'+(merchantNoticeError?'، لكن تعذر إشعار التاجر: '+merchantNoticeError.message:''))
    void load()
  }
  const createCoupon=async()=>{
    const value=Number(couponDraft.discount_value)
    if(!couponDraft.code.trim()||!couponDraft.title.trim()||!Number.isFinite(value)||value<=0){notify('أكمل رمز الكوبون وعنوانه وقيمته');return}
    if(couponDraft.discount_type==='percent'&&value>100){notify('نسبة الخصم لا يمكن أن تتجاوز 100%');return}
    if(couponDraft.scope==='products'&&!couponDraft.product_ids.length){notify('اختر المنتجات التي يسري عليها الكوبون');return}
    if(new Date(couponDraft.expires_at)<=new Date(couponDraft.starts_at)){notify('تاريخ الانتهاء يجب أن يكون بعد البداية');return}
    const payload={code:couponDraft.code.trim().toUpperCase(),title:couponDraft.title.trim(),description:couponDraft.description.trim()||null,discount_type:couponDraft.discount_type,discount_value:value,scope:couponDraft.scope,minimum_cart_jod:Math.max(0,Number(couponDraft.minimum_cart_jod)||0),max_discount_jod:couponDraft.max_discount_jod?Number(couponDraft.max_discount_jod):null,usage_limit:couponDraft.usage_limit?Math.max(1,Math.floor(Number(couponDraft.usage_limit))):null,per_user_limit:Math.max(1,Math.floor(Number(couponDraft.per_user_limit)||1)),starts_at:new Date(couponDraft.starts_at).toISOString(),expires_at:new Date(couponDraft.expires_at).toISOString(),is_active:true,created_by:userId}
    const {data,error}=await client.from('coupons').insert(payload).select('id').single()
    if(error||!data){notify('تعذر إنشاء الكوبون: '+(error?.message||'خطأ غير معروف'));return}
    if(couponDraft.scope==='products'){
      const {error:linkError}=await client.from('coupon_products').insert(couponDraft.product_ids.map(product_id=>({coupon_id:data.id,product_id})))
      if(linkError){await client.from('coupons').delete().eq('id',data.id);notify('تعذر ربط المنتجات بالكوبون: '+linkError.message);return}
    }
    setCouponDraft(v=>({...v,code:'',title:'',description:'',discount_value:'',product_ids:[]}))
    notify('تم إنشاء الكوبون وحفظه في قاعدة البيانات');void load()
  }
  const updateReport=async(id:string,status:string)=>{
    const {error}=await client.from('support_reports').update({status,updated_at:new Date().toISOString(),resolved_at:status==='resolved'?new Date().toISOString():null}).eq('id',id)
    if(error){notify('تعذر تحديث البلاغ: '+error.message);return}
    notify('تم تحديث البلاغ');void load()
  }

  const savePayoutAccount=async()=>{
    if(!payoutAccount.account_holder_name.trim()){notify('أدخل اسم صاحب المحفظة أو الحساب');return}
    if(payoutAccount.payout_method==='cliq'?!payoutAccount.cliq_alias?.trim():!payoutAccount.wallet_phone?.trim()){notify('أدخل اسم كليك أو رقم المحفظة الفعال');return}
    setSettlementBusy(true)
    const payload={...payoutAccount,user_id:userId,wallet_phone:payoutAccount.payout_method==='cliq'?null:payoutAccount.wallet_phone?.trim()||null,cliq_alias:payoutAccount.payout_method==='cliq'?payoutAccount.cliq_alias?.trim()||null:null,updated_at:new Date().toISOString()}
    const {error}=await client.from('payout_accounts' as any).upsert(payload as any,{onConflict:'user_id'})
    setSettlementBusy(false)
    if(error){notify('تعذر حفظ بيانات التحويل: '+error.message);return}
    notify('تم حفظ بيانات التحويل')
  }
  const requestSettlement=async()=>{
    setSettlementBusy(true)
    const {error}=await client.rpc('request_weekly_settlement' as any)
    setSettlementBusy(false)
    if(error){notify(error.message.includes('One settlement')?'قدمت طلب تسوية لهذا الأسبوع بالفعل':error.message);return}
    notify('تم إرسال طلب التسوية الأسبوعية إلى الإدارة');void load()
  }
  const reviewSettlement=async(row:SettlementRequest,approve:boolean)=>{
    const {error}=await client.rpc('admin_review_settlement_request' as any,{p_request_id:row.id,p_approve:approve,p_note:settlementNote.trim()||null} as any)
    if(error){notify('تعذر مراجعة طلب التسوية: '+error.message);return}
    setSettlementNote('');notify(approve?'تمت الموافقة على التسوية':'تم رفض طلب التسوية');void load()
  }
  const paySettlement=async(row:SettlementRequest)=>{
    const {error}=await client.rpc('admin_mark_settlement_request_paid' as any,{p_request_id:row.id} as any)
    if(error){notify('تعذر تسجيل التحويل: '+error.message);return}
    notify('تم تسجيل التسوية كمدفوعة وإرسال الإشعار');void load()
  }
  const createStoreSettlement=async()=>{
    if(!settlementStoreId||!settlementPeriodStart||!settlementPeriodEnd){notify('اختر المتجر وفترة التسوية');return}
    if(settlementPeriodEnd<settlementPeriodStart){notify('تاريخ نهاية الفترة يجب أن يكون بعد بدايتها');return}
    setSettlementBuildBusy(true)
    const {data,error}=await client.rpc('create_weekly_store_settlement' as any,{p_store_id:settlementStoreId,p_period_start:settlementPeriodStart,p_period_end:settlementPeriodEnd} as any)
    setSettlementBuildBusy(false)
    if(error){notify('تعذر إنشاء التسوية: '+error.message);return}
    notify('تم إنشاء سجل التسوية بنجاح: '+String(data));void load()
  }
  const assignBuyerAsCourier=async(buyer:AvailableBuyer)=>{
    if(!window.confirm('هل تريد تحويل حساب '+(buyer.full_name||buyer.phone||'المشتري')+' إلى حساب مندوب مباشرة؟'))return
    const {error}=await client.rpc('admin_assign_courier' as any,{p_user_id:buyer.id} as any)
    if(error){notify('تعذر تفعيل الحساب كمندوب: '+error.message);return}
    notify('تم تفعيل الحساب كمندوب وإرسال إشعار له');void load()
  }
  const markSettlementPaid=async(id:string)=>{
    const {error}=await client.rpc('mark_store_settlement_paid',{p_settlement_id:id})
    if(error){notify('تعذر تأكيد التسوية: '+error.message);return}
    notify('تم تسجيل التسوية كمدفوعة');void load()
  }
  const assignShipment=async(shipment:AdminShipment)=>{
    const courierId=selectedCourierByShipment[shipment.id]
    if(!courierId){notify('اختر المندوب أولاً');return}
    const courier=availableCouriers.find(item=>item.id===courierId)
    const {data,error}=await client.from('shipments').update({courier_id:courierId,status:'assigned'}).eq('id',shipment.id).is('courier_id',null).select('id').maybeSingle()
    if(error||!data){notify('تعذر إسناد الشحنة؛ ربما تم إسنادها من لوحة أخرى');void load();return}
    const now=new Date().toISOString()
    const notices:Array<{user_id:string;title:string;body:string;kind:string;data:Json;created_at:string}>=[{user_id:courierId,title:'شحنة جديدة مسندة إليك',body:'تم إسناد الطلب رقم '+(shipment.orders?.order_number||shipment.order_id.slice(0,8))+' إليك. افتح لوحة المندوب لمتابعتها.',kind:'shipment_assigned',data:{shipment_id:shipment.id,order_id:shipment.order_id} as unknown as Json,created_at:now}]
    if(shipment.orders?.buyer_id)notices.push({user_id:shipment.orders.buyer_id,title:'تم تعيين مندوب لطلبك',body:'تم تعيين مندوب لتوصيل طلبك رقم '+(shipment.orders.order_number||shipment.order_id.slice(0,8))+'.',kind:'shipment_assigned',data:{shipment_id:shipment.id,order_id:shipment.order_id} as unknown as Json,created_at:now})
    const {error:noticeError}=await client.from('notifications').insert(notices)
    setSelectedCourierByShipment(old=>({...old,[shipment.id]:''}))
    notify(noticeError?'تم إسناد الشحنة، لكن تعذر إرسال الإشعار':'تم إسناد الشحنة إلى '+(courier?.full_name||'المندوب'))
    void load()
  }

  const updateShipment=async(shipment:CourierShipment,next:string)=>{
    const otp=otpByShipment[shipment.id]||''
    if(next==='delivered'&&!/^\d{6}$/.test(otp)){notify('أدخل رمز التسليم المكوّن من 6 أرقام');return}
    const {error}=await client.rpc('courier_update_shipment',{p_shipment_id:shipment.id,p_new_status:next,p_proof_url:null,p_delivery_otp:next==='delivered'?otp:null})
    if(error){notify('تعذر تحديث الشحنة: '+error.message);return}
    notify('تم تحديث حالة الشحنة');setOtpByShipment(old=>({...old,[shipment.id]:''}));void load()
  }

  const loadSalesReport=useCallback(async()=>{
    if(role==='merchant'&&!store)return
    setReportBusy(true);setReportError('')
    const [daily,storesReport,productsReport]=await Promise.all([
      client.rpc('get_sales_report_daily' as any,{p_days:reportDays,p_store_id:role==='merchant'?store?.id:null} as any),
      client.rpc('get_store_performance' as any,{p_days:reportDays} as any),
      client.rpc('get_store_product_performance' as any,{p_days:reportDays,p_store_id:role==='merchant'?store?.id:null} as any)
    ])
    if(daily.error){setReportError('تعذر تحميل تقرير المبيعات: '+daily.error.message);setSalesReport([])}
    else setSalesReport((daily.data||[]) as typeof salesReport)
    if(storesReport.error&&productsReport.error)setReportError('تعذر تحميل تقارير أداء المتاجر والمنتجات')
    setStorePerformance((storesReport.data||[]) as StorePerformance[])
    setProductPerformance((productsReport.data||[]) as ProductPerformance[])
    setReportBusy(false)
  },[client,reportDays,role,store])
  useEffect(()=>{if(tab!=='reports'||!(role==='admin'||store))return;const timer=window.setTimeout(()=>void loadSalesReport(),0);return()=>window.clearTimeout(timer)},[tab,role,store,loadSalesReport])
  const loadProductAudit=async(product:ProductRow)=>{
    setAuditProduct(product);setAuditBusy(true)
    const {data,error}=await client.from('product_change_log' as any).select('id,product_id,actor_role,change_type,before_data,after_data,created_at').eq('product_id',product.id).order('created_at',{ascending:false}).limit(30)
    setAuditBusy(false)
    if(error){notify('تعذر تحميل سجل المنتج: '+error.message);setProductAudit([]);return}
    setProductAudit((data||[]) as unknown as ProductChange[])
  }
  useEffect(()=>{
    if(tab!=='activity'&&tab!=='notifications')return
    let alive=true
    const run=async()=>{
      if(tab==='activity'&&role==='admin'){
        const {data,error}=await client.from('admin_activity_log' as any).select('id,admin_id,action,entity_type,entity_id,details,created_at').order('created_at',{ascending:false}).limit(100)
        if(alive){if(error)notify('تعذر تحميل سجل النشاط الإداري');else setAdminActivity((data||[]) as unknown as AdminActivity[])}
      }
      if(tab==='notifications'){
        const {data,error}=await client.from('notifications').select('id,title,body,kind,read_at,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(100)
        if(alive){if(error)notify('تعذر تحميل مركز التنبيهات');else setAdminNotifications((data||[]) as typeof adminNotifications)}
      }
    }
    void run()
    return()=>{alive=false}
  },[tab,role,userId,client])

  const reportTotals=salesReport.reduce((total,row)=>({gross_jod:total.gross_jod+Number(row.gross_jod||0),commission_jod:total.commission_jod+Number(row.commission_jod||0),net_jod:total.net_jod+Number(row.net_jod||0),order_count:total.order_count+Number(row.order_count||0),units_sold:total.units_sold+Number(row.units_sold||0)}),{gross_jod:0,commission_jod:0,net_jod:0,order_count:0,units_sold:0})
  const reportMax=Math.max(1,...salesReport.map(row=>Number(row.gross_jod||0)))
  const dashboardPageDescriptions:Record<string,string>={
    overview:'ملخص تشغيلي سريع لأهم مؤشرات المنصة والطلبات التي تحتاج إلى متابعة.',
    reports:'حلّل المبيعات والأرباح والأداء خلال فترة زمنية محددة.',
    stock:'تابع المنتجات والخيارات منخفضة المخزون واتخذ إجراءً سريعاً.',
    activity:'راجع آخر التغييرات والإجراءات التي تمت داخل المنصة.',
    notifications:'تابع التنبيهات والرسائل المرتبطة بحسابك.',
    applications:'راجع طلبات انضمام التجار والمناديب واتخذ قرارات الاعتماد.',
    products:'راجع المنتجات المرسلة من المتاجر وتابع اعتمادها ونشرها.',
    discounts:'راجع طلبات الخصومات أو أنشئ عروضاً لمنتجات متجرك.',
    coupons:'أنشئ كوبونات المنصة وتابع إعدادات استخدامها.',
    orders:'تابع طلبات المتجر وحالة التجهيز والتسليم.',
    dispatch:'أدر إسناد الشحنات وتوزيعها على المناديب.',
    support:'تابع بلاغات الدعم وحدد ما يحتاج إلى معالجة.',
    services:'استكشف الخدمات والأدوات المتاحة لحسابك.',
    settlements:'راجع المستحقات وطلبات التسوية وبيانات التحويل.',
    ads:'أدر المواد الإعلانية المعروضة داخل المنصة.',
    deliveries:'تابع الشحنات المسندة إليك وحدّث مراحل التوصيل.',
    earnings:'راجع مستحقات التوصيل وحالتها.'
  }

  const dashboardItems=role==='admin'?[['overview','نظرة عامة'],['reports','التقارير'],['stock','تنبيهات المخزون'],['activity','سجل النشاط'],['notifications','مركز التنبيهات'],['applications','طلبات الاعتماد'],['products','مراجعة المنتجات'],['discounts','طلبات الخصم'],['coupons','الكوبونات'],['orders','الطلبات'],['dispatch','إسناد الشحنات'],['support','الدعم'],['services','البرامج والخدمات'],['settlements','التسويات'],['ads','الإعلانات']]:role==='merchant'?[['orders','الطلبات'],['products','المنتجات'],['product-studio','استديو تحميل المنتجات'],['stock','تنبيهات المخزون'],['reports','تقارير المبيعات'],['discounts','الخصومات'],['services','البرامج والخدمات'],['settlements','التسويات']]:[['deliveries','الشحنات'],['earnings','الأرباح'],['services','البرامج والخدمات'],['settlements','التسويات']]
  const dashboardPageLabel=String(dashboardItems.find(([key])=>key===tab)?.[1]||'لوحة التحكم')
  return <section className="tb-dashboard" dir="rtl">
    <header className="tb-dashboard-header"><button type="button" className="tb-dashboard-menu-toggle" onClick={()=>setMenuOpen(true)} aria-label="فتح القائمة الجانبية"><Menu size={20}/></button><div><h1>{role==='admin'?'لوحة الإدارة':role==='merchant'?'لوحة التاجر':'لوحة المندوب'}</h1></div><button type="button" onClick={onClose} aria-label="إغلاق"><X size={19}/></button></header>
    <div className="tb-dashboard-layout">
    <nav className="tb-dashboard-sidebar" aria-label="التنقل الرئيسي للوحة">
      <div className="tb-dashboard-sidebar-heading"><span>WORKSPACE</span><strong>{role==='admin'?'مركز إدارة المنصة':role==='merchant'?'مركز إدارة المتجر':'مركز إدارة التوصيل'}</strong></div>
      {dashboardItems.map(([key,label])=><button type="button" key={key} className={tab===key?'selected':''} aria-current={tab===key?'page':undefined} onClick={()=>{if(key==='product-studio')setShowProductForm(true);setTab(key);setMenuOpen(false);document.querySelector('.tb-dashboard')?.scrollTo({top:0,behavior:'smooth'})}}><span>{label}</span><b>‹</b></button>)}
    </nav>
    {menuOpen&&<><button type="button" className="tb-dashboard-drawer-backdrop" aria-label="إغلاق القائمة الجانبية" onClick={()=>setMenuOpen(false)}/><nav className="tb-dashboard-drawer"><div className="tb-dashboard-drawer-head"><strong>{role==='admin'?'القائمة الرئيسية':role==='merchant'?'إدارة المتجر':'إدارة الشحنات'}</strong><button type="button" onClick={()=>setMenuOpen(false)} aria-label="إغلاق القائمة"><X size={18}/></button></div>{dashboardItems.map(([key,label])=><button type="button" key={key} className={tab===key?'selected':''} onClick={()=>{if(key==='product-studio')setShowProductForm(true);setTab(key);setMenuOpen(false);document.querySelector('.tb-dashboard')?.scrollTo({top:0,behavior:'smooth'})}}>{label}<span>‹</span></button>)}</nav></>}
    <main className="tb-dashboard-main" id="tb-dashboard-main">
    {busy?<div className="tb-dashboard-empty">جارٍ تحميل بيانات اللوحة من قاعدة البيانات...</div>:<>
        {tab!=='services'&&tab!=='product-studio'&&<div className="tb-dashboard-page-intro"><div className="tb-dashboard-page-intro-copy"><span>TOOR BE <i/> WORKSPACE</span><h2>{dashboardPageLabel}</h2><p>{dashboardPageDescriptions[tab]||'إدارة واضحة ومنظمة لجميع تفاصيل حسابك.'}</p></div><div className="tb-dashboard-page-intro-meta"><small>{role==='admin'?'إدارة المنصة':role==='merchant'?'إدارة المتجر':'إدارة التوصيل'}</small><strong>{dashboardPageLabel}</strong></div></div>}
      {tab==='services'&&<PlatformServices client={client} userId={userId} role={role} onClose={()=>setTab(role==='admin'?'overview':role==='merchant'?'orders':'deliveries')}/>}
      {(role==='admin'||role==='merchant')&&tab==='stock'&&<section className="tb-dashboard-panel"><h2><Package size={17}/> تنبيهات المخزون المنخفض</h2><p className="tb-dashboard-help">تظهر المنتجات وخياراتها التي أصبح مخزونها 5 قطع أو أقل. يتم تحديث القائمة من قاعدة البيانات عند فتح اللوحة.</p><div className="tb-dashboard-stock-alerts">{lowStockProducts.map(product=><article key={product.id}><div><strong>{product.name}</strong><small>{role==='admin'?((product as any).stores?.name||'متجر'):store?.name} · مخزون المنتج {product.stock_quantity}</small></div><b className="tb-stock-warning">{product.stock_quantity} قطعة</b><button type="button" onClick={()=>setTab('products')}>إدارة</button></article>)}{lowStockVariants.map(variant=>{const product=(role==='merchant'?products:allProducts).find(row=>row.id===variant.product_id);return <article key={variant.id}><div><strong>{product?.name||'منتج'}</strong><small>{[variant.color,variant.size,variant.option_value].filter(Boolean).join(' · ')||'خيار المنتج'}</small></div><b className="tb-stock-warning">{variant.stock_quantity} قطعة</b><button type="button" onClick={()=>setTab('products')}>زيادة المخزون</button></article>})}{!lowStockProducts.length&&!lowStockVariants.length&&<p className="tb-dashboard-empty">لا توجد تنبيهات مخزون منخفض حالياً.</p>}</div></section>}
      {(role==='admin'||role==='merchant')&&tab==='reports'&&<section className="tb-dashboard-panel"><div className="tb-dashboard-panel-title"><h2><ClipboardList size={17}/> تقرير المبيعات والأرباح</h2><select value={reportDays} onChange={e=>setReportDays(Number(e.target.value))}><option value={7}>آخر 7 أيام</option><option value={30}>آخر 30 يوماً</option><option value={90}>آخر 90 يوماً</option><option value={365}>آخر سنة</option></select></div>{reportBusy?<p className="tb-dashboard-empty">جارٍ حساب التقرير...</p>:reportError?<p className="tb-dashboard-empty">{reportError}</p>:<><div className="tb-dashboard-report-stats"><article><small>إجمالي المبيعات</small><strong>{money(reportTotals.gross_jod)}</strong></article><article><small>العمولات</small><strong>{money(reportTotals.commission_jod)}</strong></article><article><small>صافي المبيعات بعد العمولة</small><strong>{money(reportTotals.net_jod)}</strong></article><article><small>الطلبات</small><strong>{reportTotals.order_count.toLocaleString('ar-JO')}</strong></article><article><small>القطع المباعة</small><strong>{reportTotals.units_sold.toLocaleString('ar-JO')}</strong></article></div><h3 className="tb-dashboard-report-heading">تفصيل المبيعات اليومية</h3><div className="tb-dashboard-report-chart">{salesReport.slice(-20).map(row=><div key={row.report_day} title={row.report_day+' · '+money(row.gross_jod)}><i style={{height:`${Math.max(4,Number(row.gross_jod)/reportMax*100)}%`}}/><small>{new Date(row.report_day+'T12:00:00').toLocaleDateString('ar-JO',{day:'numeric',month:'numeric'})}</small></div>)}</div>{!salesReport.length&&<p className="tb-dashboard-empty">لا توجد مبيعات ضمن الفترة المحددة.</p>}</>}<h3 className="tb-dashboard-report-heading">أداء المتاجر</h3>{storePerformance.length?<div className="tb-dashboard-performance-list">{storePerformance.slice(0,30).map(row=><article key={row.store_id}><strong>{row.store_name}</strong><small>{row.orders} طلب · {row.units_sold} قطعة · {row.product_count} منتج</small><b>{money(row.revenue_jod)}</b><small>عمولة {money(row.commission_jod)} · صافي {money(row.net_jod)}</small></article>)}</div>:<p className="tb-dashboard-empty">لا توجد بيانات متاجر ضمن الفترة المحددة.</p>}<h3 className="tb-dashboard-report-heading">أداء المنتجات</h3>{productPerformance.length?<div className="tb-dashboard-performance-list">{productPerformance.slice(0,30).map(row=><article key={row.product_id}><strong>{row.product_name}</strong><small>{row.sales} قطعة مباعة · {row.review_count} تقييماً · متوسط {Number(row.average_rating).toFixed(1)}/5</small><b>{money(row.revenue_jod)}</b><small>المخزون {row.stock_quantity} · {statusText[row.status]||row.status}</small></article>)}</div>:<p className="tb-dashboard-empty">لا توجد بيانات منتجات ضمن الفترة المحددة.</p>}</section>}
      {role==='admin'&&tab==='activity'&&<section className="tb-dashboard-panel"><h2><ClipboardList size={17}/> سجل النشاط الإداري</h2><p className="tb-dashboard-help">يسجل تغييرات المنتجات والمتاجر والطلبات والاعتمادات والكوبونات والإعلانات والتسويات والدعم.</p>{adminActivity.length?adminActivity.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.action==='update'?'تعديل':row.action==='insert'?'إضافة':row.action==='delete'?'حذف':row.action} · {row.entity_type}</strong><small>{row.entity_id||'—'} · {new Date(row.created_at).toLocaleString('ar-JO')}</small></article>):<p className="tb-dashboard-empty">لا توجد أنشطة مسجلة بعد.</p>}</section>}
      {role==='admin'&&tab==='notifications'&&<section className="tb-dashboard-panel"><h2><Bell size={17}/> مركز التنبيهات</h2>{adminNotifications.length?adminNotifications.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.title}</strong><small>{row.body}</small><small>{new Date(row.created_at).toLocaleString('ar-JO')} · {row.read_at?'مقروء':'غير مقروء'}</small>{!row.read_at&&<button type="button" onClick={()=>void markAdminNotificationRead(row.id)}>تحديد كمقروء</button>}</article>):<p className="tb-dashboard-empty">لا توجد تنبيهات لحساب الإدارة.</p>}</section>}
      {role==='admin'&&tab==='overview'&&<><div className="tb-dashboard-stats">{stats.map(item=><article key={item.label}><strong>{item.value.toLocaleString('ar-JO')}</strong><span>{item.label}</span></article>)}</div><section className="tb-dashboard-panel"><h2><ClipboardList size={17}/> أحدث الطلبات</h2>{recentOrders.length?recentOrders.slice(0,12).map(order=><div className="tb-dashboard-row" key={order.id}><div><strong>#{order.order_number}</strong><small>{new Date(order.created_at).toLocaleDateString('ar-JO')}</small></div><span>{statusText[order.status]||order.status}</span><small>{order.shipments?.[0]?`الشحنة: ${statusText[order.shipments[0].status]||order.shipments[0].status}`:'بانتظار إسناد الشحنة'}</small><b>{money(order.total_jod)}</b></div>):<p className="tb-dashboard-empty">لا توجد طلبات.</p>}</section><section className="tb-dashboard-panel"><h2><Package size={17}/> منتجات بانتظار المراجعة: {pendingProducts.length}</h2><button type="button" className="tb-dashboard-inline-link" onClick={()=>setTab('products')}>فتح قائمة المراجعة</button></section></>}
      {role==='admin'&&tab==='applications'&&<><section className="tb-dashboard-panel"><h2><Store size={17}/> طلبات التجار ({merchantApps.length})</h2>{merchantApps.map(app=><article className="tb-dashboard-application" key={app.id}><div><strong>{app.proposed_store_name}</strong><small>{app.city} · {app.contact_phone}</small><small>{new Date(app.created_at).toLocaleDateString('ar-JO')}</small></div><div><button type="button" onClick={()=>void reviewApplication('merchant',app.id,app.user_id,true)}><Check size={15}/> اعتماد</button><button type="button" className="danger" onClick={()=>void reviewApplication('merchant',app.id,app.user_id,false)}>رفض</button></div></article>)}{!merchantApps.length&&<p className="tb-dashboard-empty">لا توجد طلبات تجار معلّقة.</p>}</section><section className="tb-dashboard-panel"><h2><Truck size={17}/> طلبات المناديب ({courierApps.length})</h2>{courierApps.map(app=><article className="tb-dashboard-application" key={app.id}><div><strong>{app.vehicle_type} · {app.vehicle_plate}</strong><small>{app.city} · {app.alternate_phone||'لا يوجد هاتف بديل'}</small><small>{new Date(app.created_at).toLocaleDateString('ar-JO')}</small></div><div><button type="button" onClick={()=>void reviewApplication('courier',app.id,app.user_id,true)}><Check size={15}/> اعتماد</button><button type="button" className="danger" onClick={()=>void reviewApplication('courier',app.id,app.user_id,false)}>رفض</button></div></article>)}{!courierApps.length&&<p className="tb-dashboard-empty">لا توجد طلبات مناديب معلّقة.</p>}</section><section className="tb-dashboard-panel"><h2><UserRound size={17}/> تحويل حساب مشتري إلى مندوب</h2><p className="tb-dashboard-help">إجراء إداري مباشر للحسابات النشطة التي لا تملك طلب اعتماد مندوب.</p>{buyerAccounts.slice(0,30).map(buyer=><article className="tb-dashboard-application" key={buyer.id}><div><strong>{buyer.full_name||'مشتري'}</strong><small>{buyer.phone||buyer.id}</small></div><button type="button" onClick={()=>void assignBuyerAsCourier(buyer)}>تفعيل كمندوب</button></article>)}{!buyerAccounts.length&&<p className="tb-dashboard-empty">لا توجد حسابات مشترين نشطة.</p>}</section></>}
      {role==='admin'&&tab==='products'&&<section className="tb-dashboard-panel"><h2><Package size={17}/> المنتجات المرسلة من التجار</h2><p className="tb-dashboard-help">كل منتج يحفظ كمسودة ولا يظهر للمتسوقين حتى تعتمد الإدارة نشره.</p>{pendingProducts.map(product=><article className="tb-dashboard-review-product" key={product.id}><div className="tb-dashboard-review-images">{product.product_images?.slice(0,5).map((item,index)=><img key={index} src={item.image_url} alt=""/> )}</div><strong>{product.name}</strong><small>{product.stores?.name||'متجر'} · {money(product.price_jod)} · مخزون {product.stock_quantity}</small><small>{product.sku||'بدون SKU'} · {new Date(product.created_at).toLocaleDateString('ar-JO')}</small><div className="tb-dashboard-actions"><button type="button" onClick={()=>void reviewProduct(product,true)}><Check size={15}/> اعتماد ونشر</button><button type="button" className="danger" onClick={()=>void reviewProduct(product,false)}>رفض</button></div></article>)}{!pendingProducts.length&&<p className="tb-dashboard-empty">لا توجد منتجات بانتظار المراجعة.</p>}</section>}
      {role==='admin'&&tab==='discounts'&&<section className="tb-dashboard-panel"><h2><Bell size={17}/> طلبات خصومات التجار</h2>{discountRequests.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.title} · {row.stores?.name||'متجر'}</strong><small>{row.discount_type==='percent'?row.discount_value+'%':money(row.discount_value)} · {row.applies_to_all?'جميع منتجات المتجر':row.product_ids.length+' منتجات مختارة'}</small><small>{new Date(row.starts_at).toLocaleString('ar-JO')} — {new Date(row.expires_at).toLocaleString('ar-JO')}</small><small>الحالة: {row.status==='pending'?'بانتظار المراجعة':row.status==='published'?'منشور':'مرفوض'}</small>{row.status==='pending'&&<div className="tb-dashboard-actions"><button type="button" onClick={()=>void reviewDiscountRequest(row,true)}><Check size={15}/> اعتماد ونشر وإرسال الرسائل</button><button type="button" className="danger" onClick={()=>void reviewDiscountRequest(row,false)}>رفض</button></div>}</article>)}{!discountRequests.length&&<p className="tb-dashboard-empty">لا توجد طلبات خصم.</p>}</section>}
      {role==='admin'&&tab==='coupons'&&<section className="tb-dashboard-panel"><h2><Wallet size={17}/> إنشاء كوبون جديد</h2><div className="tb-dashboard-product-form">
        <label>عنوان الكوبون<input value={couponDraft.title} onChange={e=>setCouponDraft(v=>({...v,title:e.target.value}))} placeholder="مثال: خصم نهاية الأسبوع"/></label>
        <label>رمز الكوبون<input value={couponDraft.code} onChange={e=>setCouponDraft(v=>({...v,code:e.target.value.toUpperCase().replace(/\s/g,'')}))} placeholder="WEEKEND20"/></label>
        <label>الوصف (اختياري)<textarea rows={2} value={couponDraft.description} onChange={e=>setCouponDraft(v=>({...v,description:e.target.value}))}/></label>
        <div><label>نوع الخصم<select value={couponDraft.discount_type} onChange={e=>setCouponDraft(v=>({...v,discount_type:e.target.value as 'percent'|'fixed'}))}><option value="percent">نسبة مئوية %</option><option value="fixed">قيمة ثابتة بالدينار</option></select></label><label>قيمة الخصم<input type="number" min="0.01" step="0.01" value={couponDraft.discount_value} onChange={e=>setCouponDraft(v=>({...v,discount_value:e.target.value}))}/></label></div>
        <label>نطاق الكوبون<select value={couponDraft.scope} onChange={e=>setCouponDraft(v=>({...v,scope:e.target.value as 'cart'|'products',product_ids:[]}))}><option value="cart">كامل سلة المنتجات</option><option value="products">منتجات محددة</option></select></label>
        {couponDraft.scope==='products'&&<div className="tb-dashboard-pick-list">{allProducts.map(product=><label key={product.id}><input type="checkbox" checked={couponDraft.product_ids.includes(product.id)} onChange={e=>setCouponDraft(v=>({...v,product_ids:e.target.checked?[...v.product_ids,product.id]:v.product_ids.filter(id=>id!==product.id)}))}/>{product.name} · {money(product.price_jod)}</label>)}</div>}
        <div><label>الحد الأدنى للسلة (د.أ)<input type="number" min="0" step="0.01" value={couponDraft.minimum_cart_jod} onChange={e=>setCouponDraft(v=>({...v,minimum_cart_jod:e.target.value}))}/></label><label>أقصى خصم (اختياري)<input type="number" min="0.01" step="0.01" value={couponDraft.max_discount_jod} onChange={e=>setCouponDraft(v=>({...v,max_discount_jod:e.target.value}))}/></label></div>
        <div><label>عدد مرات الاستخدام الكلي (فارغ = غير محدود)<input type="number" min="1" value={couponDraft.usage_limit} onChange={e=>setCouponDraft(v=>({...v,usage_limit:e.target.value}))}/></label><label>الحد لكل مستخدم<input type="number" min="1" value={couponDraft.per_user_limit} onChange={e=>setCouponDraft(v=>({...v,per_user_limit:e.target.value}))}/></label></div>
        <div><label>بداية الصلاحية<input type="datetime-local" value={couponDraft.starts_at} onChange={e=>setCouponDraft(v=>({...v,starts_at:e.target.value}))}/></label><label>نهاية الصلاحية<input type="datetime-local" value={couponDraft.expires_at} onChange={e=>setCouponDraft(v=>({...v,expires_at:e.target.value}))}/></label></div>
        <button type="button" className="primary" onClick={()=>void createCoupon()}>إنشاء واعتماد الكوبون</button>
      </div><h2>الكوبونات المسجلة</h2>{coupons.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.title} · {row.code}</strong><small>{row.discount_type==='percent'?row.discount_value+'%':money(row.discount_value)} · {row.scope==='cart'?'السلة كاملة':'منتجات محددة'}</small><small>من {new Date(row.starts_at).toLocaleDateString('ar-JO')} إلى {new Date(row.expires_at).toLocaleDateString('ar-JO')} · {row.is_active?'فعال':'موقوف'}</small><small>الحد الأدنى {money(row.minimum_cart_jod)} · لكل مستخدم {row.per_user_limit} · الاستخدام الكلي {row.usage_limit??'غير محدود'}</small></article>)}</section>}
      {role==='admin'&&tab==='dispatch'&&<section className="tb-dashboard-panel tb-dashboard-dispatch-page"><h2><Truck size={17}/> إسناد الشحنات للمناديب</h2><p className="tb-dashboard-help">اختر مندوباً معتمداً لكل شحنة غير مسندة. سيصل إشعار للمندوب والمشتري بعد نجاح الإسناد.</p>{adminShipments.map(shipment=><article className="tb-dashboard-dispatch-card" key={shipment.id}><div className="tb-dashboard-row"><div><strong>طلب #{shipment.orders?.order_number||shipment.order_id.slice(0,8)}</strong><small>{statusText[shipment.status]||shipment.status} · {money(shipment.orders?.total_jod)}</small></div><span>{shipment.orders?.addresses?.city||'—'} · {shipment.orders?.addresses?.area||'—'}</span></div>{shipment.orders?.addresses&&<div className="tb-dashboard-address"><strong>{shipment.orders.addresses.recipient_name} · {shipment.orders.addresses.phone}</strong><span>{shipment.orders.addresses.city}، {shipment.orders.addresses.area}، {shipment.orders.addresses.street}{shipment.orders.addresses.building?'، '+shipment.orders.addresses.building:''}</span>{shipment.orders.addresses.latitude!=null&&shipment.orders.addresses.longitude!=null&&<a href={'https://www.google.com/maps/dir/?api=1&destination='+shipment.orders.addresses.latitude+','+shipment.orders.addresses.longitude} target="_blank" rel="noreferrer"><MapPin size={14}/> موقع التوصيل</a>}</div>}<label className="tb-dashboard-dispatch-select">المندوب المسؤول<select value={selectedCourierByShipment[shipment.id]||''} onChange={event=>setSelectedCourierByShipment(old=>({...old,[shipment.id]:event.target.value}))}><option value="">اختر مندوباً معتمداً</option>{availableCouriers.map(courier=><option key={courier.id} value={courier.id}>{courier.full_name}{courier.city?' · '+courier.city:''}{courier.phone?' · '+courier.phone:''}</option>)}</select></label><button type="button" className="tb-dashboard-dispatch-submit" disabled={!availableCouriers.length||!selectedCourierByShipment[shipment.id]} onClick={()=>void assignShipment(shipment)}>إسناد الشحنة</button></article>)}{!adminShipments.length&&<p className="tb-dashboard-empty">لا توجد شحنات بانتظار الإسناد.</p>}{!availableCouriers.length&&<p className="tb-dashboard-empty">لا يوجد مندوبون معتمدون ومتاحون للإسناد حالياً.</p>}</section>}
      {role==='admin'&&tab==='orders'&&<section className="tb-dashboard-panel"><h2><Package size={17}/> متابعة الطلبات</h2>{recentOrders.map(order=><div className="tb-dashboard-row" key={order.id}><div><strong>#{order.order_number}</strong><small>{new Date(order.created_at).toLocaleString('ar-JO')}</small></div><span>{statusText[order.status]||order.status}</span><b>{money(order.total_jod)}</b></div>)}</section>}
      {role==='admin'&&tab==='support'&&<section className="tb-dashboard-panel"><h2><Bell size={17}/> بلاغات الدعم</h2>{reports.map(report=><article className="tb-dashboard-application" key={report.id}><div><strong>{report.subject}</strong><small>{report.category} · {report.priority==='urgent'?'عاجل':report.priority==='high'?'أولوية مرتفعة':'عادي'}</small><small>{new Date(report.created_at).toLocaleDateString('ar-JO')} · {report.status}</small></div><div><button type="button" onClick={()=>void updateReport(report.id,'in_progress')}>قيد المعالجة</button><button type="button" onClick={()=>void updateReport(report.id,'resolved')}>إغلاق البلاغ</button></div></article>)}{!reports.length&&<p className="tb-dashboard-empty">لا توجد بلاغات مفتوحة.</p>}</section>}
      {role==='admin'&&tab==='settlements'&&<section className="tb-dashboard-panel"><h2><Wallet size={17}/> إنشاء تسوية مبيعات المتجر</h2><div className="tb-dashboard-product-form tb-settlement-builder"><label>المتجر<select value={settlementStoreId} onChange={e=>setSettlementStoreId(e.target.value)}><option value="">اختر المتجر</option>{settlementStores.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label><div><label>بداية الفترة<input type="date" value={settlementPeriodStart} onChange={e=>setSettlementPeriodStart(e.target.value)}/></label><label>نهاية الفترة<input type="date" value={settlementPeriodEnd} onChange={e=>setSettlementPeriodEnd(e.target.value)}/></label></div><p className="tb-dashboard-help">يحتسب النظام المبيعات المسلّمة فقط ضمن الفترة المختارة، ويمنع إعادة حساب التسوية المدفوعة.</p><button type="button" disabled={settlementBuildBusy||!settlementStoreId} onClick={()=>void createStoreSettlement()}>{settlementBuildBusy?'جارٍ إنشاء التسوية...':'إنشاء سجل التسوية'}</button></div><h2>طلبات التسوية الأسبوعية</h2>{settlementRequests.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.profiles?.full_name||'حساب'} · {row.requester_role==='merchant'?'تاجر':'مندوب'} · {row.stores?.name||''}</strong><small>{row.week_start} — {row.week_end} · {new Date(row.requested_at).toLocaleString('ar-JO')}</small><div><span>الإجمالي {money(row.gross_jod)}</span><span>العمولة {money(row.commission_jod)}</span><b>الصافي {money(row.net_jod)}</b></div>{adminPayoutAccounts[row.requester_id]&&<small>التحويل: {adminPayoutAccounts[row.requester_id].payout_method==='cliq'?'كليك':'محفظة'} · {adminPayoutAccounts[row.requester_id].cliq_alias||adminPayoutAccounts[row.requester_id].wallet_phone} · {adminPayoutAccounts[row.requester_id].account_holder_name}</small>}<small>الحالة: {statusText[row.status]||row.status} {row.admin_note||''}</small>{row.status==='pending'&&<><textarea rows={2} value={settlementNote} onChange={e=>setSettlementNote(e.target.value)} placeholder="ملاحظة للإدارة (اختياري)"/><div className="tb-dashboard-actions"><button type="button" onClick={()=>void reviewSettlement(row,true)}>موافقة</button><button type="button" className="danger" onClick={()=>void reviewSettlement(row,false)}>رفض</button></div></>}{row.status==='approved'&&<button type="button" onClick={()=>void paySettlement(row)}>تأكيد التحويل وإرسال الإشعار</button>}</article>)}{!settlementRequests.length&&<p className="tb-dashboard-empty">لا توجد طلبات تسوية.</p>}<h2>التسويات المسجلة</h2>{settlements.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.stores?.name||'متجر'}</strong><small>{row.period_start} — {row.period_end}</small><div><span>المبيعات {money(row.gross_jod)}</span><span>العمولة {money(row.commission_jod)}</span><b>صافي المستحق {money(row.net_jod)}</b></div><div className="tb-dashboard-actions">{row.status==='paid'?<span className="tb-dashboard-paid">تم الدفع</span>:<button type="button" onClick={()=>void markSettlementPaid(row.id)}>تأكيد دفع التسوية</button>}</div></article>)}{!settlements.length&&<p className="tb-dashboard-empty">لا توجد تسويات مسجلة.</p>}</section>}
      {role==='admin'&&tab==='ads'&&<>
<section className="tb-dashboard-panel"><h2><Bell size={17}/> إدارة إعلانات الصور</h2>
<div className="tb-dashboard-ad-media-block"><strong>إعلانات الصور · حتى 10 صور</strong><p className="tb-dashboard-help">اختر حتى 10 صور دفعة واحدة. الحد الأقصى الإجمالي 10 صور إعلانية.</p><label className="tb-dashboard-upload"><ImagePlus size={18}/><span>اختيار الصور الإعلانية</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={e=>setImageAdFiles(Array.from(e.target.files||[]).filter(file=>file.type.startsWith('image/')).slice(0,Math.max(0,10-mediaBanners.length)))}/><small>{imageAdFiles.length} / {Math.max(0,10-mediaBanners.length)}</small></label>
{imageAdFiles.length>0&&<div className="tb-dashboard-file-list">{imageAdFiles.map((file,index)=><div key={index}><span>{file.name}</span><button type="button" onClick={()=>setImageAdFiles(old=>old.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div>)}</div>}
<button type="button" className="primary" disabled={mediaBusy||!imageAdFiles.length} onClick={()=>void uploadAdImages()}>{mediaBusy?'جارٍ الرفع...':'رفع الصور المختارة'}</button>
<div className="tb-dashboard-ad-gallery">{mediaBanners.map(item=><article key={item.id}><img src={item.image_url} alt={item.title||'إعلان مصور'}/><button type="button" className="danger" onClick={()=>void removeAdImage(item)}><Trash2 size={14}/> إزالة</button></article>)}</div>{!mediaBanners.length&&<p className="tb-dashboard-empty">لا توجد إعلانات صور حالياً.</p>}</div>
</section>
</>}
      {role==='merchant'&&<><section className="tb-dashboard-panel tb-dashboard-store"><h2><Store size={17}/> {store?.name||'متجرك'}</h2>{store?<div className="tb-dashboard-store-meta"><span>حالة المتجر: {store.status}</span><span>العمولة: {Number(store.commission_percent).toFixed(1)}%</span><span>عدد المنتجات: {products.length}</span><span>بانتظار مراجعة الإدارة: {products.filter(item=>item.status==='draft').length}</span></div>:<p>لا يوجد متجر معتمد مرتبط بهذا الحساب بعد.</p>}</section>{tab==='orders'&&<section className="tb-dashboard-panel"><h2><ClipboardList size={17}/> طلبات متجرك</h2>{merchantOrders.map(item=><article className="tb-dashboard-order-item" key={item.id}><div><strong>{item.product_name} × {item.quantity}</strong><small>طلب #{item.orders?.order_number||item.order_id.slice(0,8)} · {money(item.line_total_jod)}</small><small>حالة الطلب: {statusText[item.orders?.status||'']||item.orders?.status||'—'} · التجهيز: {statusText[item.merchant_status]||item.merchant_status||'جديد'}</small><small>التوصيل: {item.orders?.shipments?.[0]?statusText[item.orders.shipments[0].status]||item.orders.shipments[0].status:'بانتظار إسناد المندوب'}</small></div><div className="tb-dashboard-actions compact">{item.merchant_status==='new'&&<><button type="button" onClick={()=>void updateMerchantStatus(item,'accepted')}>قبول</button><button type="button" className="danger" onClick={()=>void updateMerchantStatus(item,'rejected')}>تعذر التوفير</button></>}{item.merchant_status==='accepted'&&<button type="button" onClick={()=>void updateMerchantStatus(item,'preparing')}>بدء التجهيز</button>}{item.merchant_status==='preparing'&&<button type="button" onClick={()=>void updateMerchantStatus(item,'ready_for_pickup')}>جاهز للاستلام</button>}</div></article>)}{!merchantOrders.length&&<p className="tb-dashboard-empty">لا توجد طلبات لمنتجات متجرك.</p>}</section>}{role==='merchant'&&tab==='product-studio'&&<section className="tb-dashboard-product-studio-page"><header className="tb-dashboard-product-studio-heading"><div><span>TOOR BE · MERCHANT WORKSPACE</span><h2>استديو تحميل المنتجات</h2><p>أضف منتجاً جديداً وجهّز بياناته وصوره وخياراته قبل إرساله للمراجعة.</p></div><button type="button" onClick={()=>{setShowProductForm(false);setTab('products')}}>العودة إلى المنتجات</button></header>{showProductForm&&<div className="tb-dashboard-product-form tb-product-studio">
        <header className="tb-product-studio-hero"><div><span className="tb-product-studio-kicker">TOOR BE · PRODUCT STUDIO</span><h3>إنشاء منتج جديد</h3><p>أدخل بيانات المنتج، أضف خياراته وصوره، ثم أرسل مسودة مكتملة لمراجعة الإدارة قبل ظهورها في المتجر.</p></div></header>
        <nav className="tb-product-studio-stepper" aria-label="مراحل إضافة المنتج">
          {[{id:1,title:'البيانات الأساسية',hint:'الاسم والسعر'},{id:2,title:'التصنيف',hint:'القسم والفئة'},{id:3,title:'المواصفات',hint:'تفاصيل المنتج'},{id:4,title:'الخيارات',hint:'الألوان والمقاسات'},{id:5,title:'الصور والمراجعة',hint:'المعاينة والإرسال'}].map(item=><button type="button" key={item.id} className={productStudioStep===item.id?'active':productStudioStep>item.id?'complete':''} onClick={()=>moveProductStudio(item.id)} aria-current={productStudioStep===item.id?'step':undefined}><span>{productStudioStep>item.id?'✓':String(item.id).padStart(2,'0')}</span><strong>{item.title}</strong><small>{item.hint}</small></button>)}
        </nav><div className="tb-product-studio-draft-status"><span><i/> بيانات المسودة تحفظ تلقائياً على هذا الجهاز؛ أعد اختيار الصور إذا أغلقت الصفحة</span><span>المرحلة {productStudioStep} من 5</span></div>
        <section className="tb-studio-card tb-studio-identity" style={{display:productStudioStep===1?'':'none'}}><div className="tb-product-studio-section-head"><span>01</span><div><strong>هوية المنتج</strong><small>الاسم والتعريف والرموز الأساسية</small></div></div>
        <label>اسم المنتج<input placeholder="مثال: بنطال جينز" value={productDraft.name} onChange={e=>setProductDraft(v=>({...v,name:e.target.value}))}/></label>
        <label>رمز المنتج (SKU)<input placeholder="SKU" value={productDraft.sku} onChange={e=>setProductDraft(v=>({...v,sku:e.target.value}))}/></label><button type="button" className="tb-studio-generate-sku" onClick={()=>setProductDraft(v=>({...v,sku:'TB-'+Date.now().toString(36).toUpperCase()}))}>توليد رمز SKU تلقائياً</button><label>باركود المنتج (للمنتجات البسيطة)<input placeholder="Barcode / EAN" value={productDraft.barcode} onChange={e=>setProductDraft(v=>({...v,barcode:e.target.value.replace(/\\s/g,'')}))}/></label>
        <label>وصف المنتج<textarea rows={3} placeholder="تفاصيل المنتج" value={productDraft.description} onChange={e=>setProductDraft(v=>({...v,description:e.target.value}))}/></label>
        <div><label>السعر الحالي بالدينار<input type="number" min="0.01" step="0.01" placeholder="السعر" value={productDraft.price} onChange={e=>setProductDraft(v=>({...v,price:e.target.value}))}/></label><label>السعر قبل الخصم (اختياري)<input type="number" min="0.01" step="0.01" value={productDraft.compare_at_price} onChange={e=>setProductDraft(v=>({...v,compare_at_price:e.target.value}))} placeholder="اتركه فارغاً إذا لا يوجد خصم"/></label><label>{selectedColors.length||selectedSizes.length?'الكمية الافتراضية لكل خيار':'الكمية المتوفرة'}<input type="number" min="1" step="1" placeholder="المخزون لكل لون/مقاس" value={productDraft.stock} onChange={e=>setProductDraft(v=>({...v,stock:e.target.value}))}/></label></div>
        </section><section className="tb-studio-card tb-studio-details" style={{display:productStudioStep===3?'':'none'}}><div className="tb-product-studio-section-head"><span>02</span><div><strong>التفاصيل والمواصفات</strong><small>معلومات المنتج التي تساعد المشتري على اتخاذ القرار</small></div></div><div className="tb-studio-template-picker"><strong>قوالب سريعة للمواصفات</strong><small>تملأ حقول المواصفات المقترحة فقط؛ ويمكنك تعديل كل قيمة بعدها.</small><div><button type="button" onClick={()=>{setProductDetails(v=>({...v,condition:'new',fit:'regular',material:v.material||'قطن',care:v.care||'اتبع تعليمات الغسيل الموجودة على الملصق'}));setCustomProductAttributes([{name:'نوع القماش',value:'قطن'},{name:'طريقة العناية',value:'غسيل حسب تعليمات الملصق'}]);}}>قالب الملابس</button><button type="button" onClick={()=>{setProductDetails(v=>({...v,condition:'new',care:v.care||'يحفظ بعيداً عن السوائل والحرارة'}));setCustomProductAttributes([{name:'الضمان',value:'حسب سياسة المتجر'},{name:'محتويات العبوة',value:'يرجى تحديد المحتويات'}]);}}>قالب الإلكترونيات</button><button type="button" onClick={()=>{setProductDetails(v=>({...v,condition:'new',care:v.care||'يرجى اتباع تعليمات الاستخدام'}));setCustomProductAttributes([{name:'الخامة',value:'يرجى تحديد الخامة'},{name:'الاستخدام',value:'يرجى تحديد الاستخدام'}]);}}>قالب المنزل</button></div></div><div className="tb-dashboard-product-details"><strong>تفاصيل المنتج الإضافية</strong><div><label>العلامة التجارية<input value={productDetails.brand} onChange={e=>setProductDetails(v=>({...v,brand:e.target.value}))} placeholder="اسم العلامة"/></label><label>حالة المنتج<select value={productDetails.condition} onChange={e=>setProductDetails(v=>({...v,condition:e.target.value}))}><option value="new">جديد</option><option value="like_new">كالجديد</option><option value="used_good">مستعمل - جيد</option><option value="used_fair">مستعمل - مقبول</option></select></label></div><div><label>بلد المنشأ<input value={productDetails.origin} onChange={e=>setProductDetails(v=>({...v,origin:e.target.value}))} placeholder="بلد الصنع"/></label><label>الخامة / المواد<input value={productDetails.material} onChange={e=>setProductDetails(v=>({...v,material:e.target.value}))} placeholder="قطن، جلد، معدن..."/></label></div><div><label>قصة / ملاءمة المنتج<select value={productDetails.fit} onChange={e=>setProductDetails(v=>({...v,fit:e.target.value}))}><option value="slim">Slim - ضيق</option><option value="regular">Regular - عادي</option><option value="oversized">Oversized - واسع</option><option value="relaxed">Relaxed - مريح</option><option value="one_size">مقاس موحد</option></select></label><label>تعليمات العناية<input value={productDetails.care} onChange={e=>setProductDetails(v=>({...v,care:e.target.value}))} placeholder="تعليمات الغسيل والعناية"/></label></div><label>دليل القياسات بالسنتيمتر<textarea rows={3} value={productDetails.sizeGuide} onChange={e=>setProductDetails(v=>({...v,sizeGuide:e.target.value}))} placeholder="مثال: M: الصدر 102، الطول 70، الخصر 84 سم"/></label><label>وسوم البحث (افصل بينها بفواصل)<input value={productDetails.tags} onChange={e=>setProductDetails(v=>({...v,tags:e.target.value}))} placeholder="كاجوال، يومي، رسمي"/></label><strong>أبعاد ووزن الشحنة</strong><div><label>الوزن (غرام)<input type="number" min="0" value={productDetails.weight_g} onChange={e=>setProductDetails(v=>({...v,weight_g:e.target.value}))}/></label><label>الطول (سم)<input type="number" min="0" value={productDetails.length_cm} onChange={e=>setProductDetails(v=>({...v,length_cm:e.target.value}))}/></label><label>العرض (سم)<input type="number" min="0" value={productDetails.width_cm} onChange={e=>setProductDetails(v=>({...v,width_cm:e.target.value}))}/></label><label>الارتفاع (سم)<input type="number" min="0" value={productDetails.height_cm} onChange={e=>setProductDetails(v=>({...v,height_cm:e.target.value}))}/></label></div><label>بادئة باركود الخيارات (اختياري)<input value={variantBarcodePrefix} onChange={e=>setVariantBarcodePrefix(e.target.value.replace(/\\s/g,''))} placeholder="مثال: 625100"/></label><small>سيتم حفظ بيانات المنتج الإضافية مع كل مسودة، وإنشاء باركود فرعي لكل توليفة عند إدخال البادئة.</small></div>
        <div className="tb-dashboard-product-details"><strong>مواصفات حسب تصنيف المنتج</strong><small>اختر الخصائص المقترحة لهذا التصنيف، ويمكنك إضافة خصائص أخرى دون قيود.</small><div className="tb-dashboard-actions compact tb-dashboard-attribute-presets">{categoryAttributePresets.map(name=><button type="button" key={name} onClick={()=>setCustomProductAttributes(rows=>rows.some(item=>item.name===name)?rows:[...rows,{name,value:''}])} disabled={customProductAttributes.some(item=>item.name===name)}>+ {name}</button>)}<button type="button" className="tb-dashboard-add-attribute" onClick={()=>setCustomProductAttributes(rows=>[...rows,{name:'',value:''}])}><Plus size={14}/> إضافة مواصفة</button></div>{customProductAttributes.map((item,index)=><div className="tb-dashboard-variant-row" key={index}><label>اسم الخاصية<input value={item.name} onChange={e=>setCustomProductAttributes(rows=>rows.map((row,i)=>i===index?{...row,name:e.target.value}:row))} placeholder="مثال: السعة"/></label><label>القيمة<input value={item.value} onChange={e=>setCustomProductAttributes(rows=>rows.map((row,i)=>i===index?{...row,value:e.target.value}:row))} placeholder="مثال: 256 GB"/></label><button type="button" onClick={()=>setCustomProductAttributes(rows=>rows.filter((_,i)=>i!==index))} aria-label="حذف الخاصية"><Trash2 size={14}/></button></div>)}</div>
        </section><section className="tb-studio-card tb-studio-category" style={{display:productStudioStep===2?'':'none'}}><div className="tb-product-studio-section-head"><span>03</span><div><strong>التصنيف</strong><small>حدد القسم والفئة المناسبة للمنتج</small></div></div><div className="tb-dashboard-category-picker"><strong>اختر القسم والفئة</strong><div className="tb-dashboard-category-side-layout"><aside className="tb-dashboard-category-side">{roots.map(root=><button type="button" key={root.id} className={selectedRoot===root.id?'selected':''} onClick={()=>{setSelectedRoot(root.id);const hasChildren=categories.some(category=>category.parent_id===root.id);setProductDraft(v=>({...v,category_id:hasChildren?'':root.id}))}}>{root.name_ar}</button>)}</aside><div className="tb-dashboard-category-options">{children.length>0?children.map(child=><button type="button" key={child.id} className={productDraft.category_id===child.id?'selected':''} onClick={()=>setProductDraft(v=>({...v,category_id:child.id}))}>{child.name_ar}</button>):selectedRoot?<small>سيتم تصنيف المنتج مباشرة ضمن «{roots.find(root=>root.id===selectedRoot)?.name_ar}»</small>:<small>اختر قسماً رئيسياً لعرض فئاته هنا.</small>}</div></div>{productDraft.category_id&&<small>التصنيف المحدد: {selectedCategory?.name_ar||roots.find(root=>root.id===productDraft.category_id)?.name_ar}</small>}</div>
        </section><section className="tb-studio-card tb-studio-variants" style={{display:productStudioStep===4?'':'none'}}><div className="tb-product-studio-section-head"><span>04</span><div><strong>الألوان والمقاسات</strong><small>حدد الخيارات المتاحة لهذا المنتج</small></div></div><div className="tb-dashboard-option-picker"><strong>إدارة جماعية للمخزون والسعر</strong><small>طبّق كمية أو سعراً موحداً على جميع التوليفات، ويمكنك تعديل كل خيار منفرداً بعد ذلك.</small><div className="tb-studio-bulk-tools"><label>كمية لكل الخيارات<input type="number" min="0" step="1" value={bulkVariantStock} onChange={e=>setBulkVariantStock(e.target.value)} placeholder="اتركه دون تغيير"/></label><label>سعر خاص لكل الخيارات<input type="number" min="0.01" step="0.01" value={bulkVariantPrice} onChange={e=>setBulkVariantPrice(e.target.value)} placeholder="اتركه دون تغيير"/></label><button type="button" disabled={!selectedCombinations.length||(!bulkVariantStock.trim()&&!bulkVariantPrice.trim())} onClick={()=>{setVariantSettings(old=>Object.fromEntries(selectedCombinations.map(option=>{const key=variantKey(option.color,option.size);const current=old[key]||{stock:productDraft.stock,price:''};return [key,{stock:bulkVariantStock.trim()?bulkVariantStock:current.stock,price:bulkVariantPrice.trim()?bulkVariantPrice:current.price}]})));notify('تم تطبيق القيم على جميع الخيارات');}}>تطبيق على الكل</button></div></div><div className="tb-dashboard-option-picker"><strong>الألوان <small>اختر لوناً واحداً أو أكثر</small></strong><div className="tb-dashboard-color-list">{COLORS.map(color=><button type="button" key={color.hex} className={selectedColors.includes(color.name)?'selected':''} title={color.name} aria-label={color.name} onClick={()=>toggleChoice(color.name,selectedColors,setSelectedColors)}><i style={{background:color.hex}}/>{selectedColors.includes(color.name)&&<Check size={12}/>}</button>)}</div><div className="tb-dashboard-selected-label">{selectedColors.join('، ')||'لم يتم اختيار لون'}</div><div className="tb-dashboard-custom-color"><input value={customColorName} onChange={e=>setCustomColorName(e.target.value)} placeholder="اسم لون مخصص"/><input aria-label="رمز اللون" type="color" value={customColorHex} onChange={e=>setCustomColorHex(e.target.value)}/><button type="button" disabled={!customColorName.trim()} onClick={()=>{const name='مخصص: '+customColorName.trim();if(!selectedColors.includes(name))setSelectedColors(old=>[...old,name]);setCustomColorHexByName(old=>({...old,[name]:customColorHex}));setCustomColorName('')}}>إضافة لون</button></div>{selectedColors.map(color=><label className="tb-dashboard-upload" key={color}><span>صورة لون {color}</span><input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];if(file)setColorImageFiles(old=>({...old,[color]:file}))}}/><small>{colorImageFiles[color]?.name||'لم يتم اختيار صورة'}</small></label>)}</div>
        <div className="tb-dashboard-option-picker"><strong>المقاسات <small>اختر المقاسات المتوفرة</small></strong><div className="tb-dashboard-size-list">{(clothingCategory?( /(حذاء|أحذية|صندل|بوط)/.test(selectedCategory?.name_ar||'')?['EU 35','EU 36','EU 37','EU 38','EU 39','EU 40','EU 41','EU 42','EU 43','EU 44','EU 45','EU 46','EU 47']:/(بنطال|جينز|سروال)/.test(selectedCategory?.name_ar||'')?['W28 L30','W28 L32','W30 L30','W30 L32','W32 L30','W32 L32','W32 L34','W34 L32','W34 L34','W36 L32','W36 L34','W38 L32','W40 L32','W42 L32','W44 L32']:SIZES.filter(size=>!/^\\d+$/.test(size)||Number(size)<28||Number(size)>50)):SIZES).map(size=><button type="button" key={size} className={selectedSizes.includes(size)?'selected':''} onClick={()=>toggleChoice(size,selectedSizes,setSelectedSizes)}>{size}</button>)}</div><div className="tb-dashboard-selected-label">{selectedSizes.join('، ')||'لم يتم اختيار مقاس'}</div></div>
        {selectedCombinations.length>0&&<div className="tb-dashboard-variant-editor"><strong>مخزون وأسعار كل توليفة</strong><small>يمكنك تحديد كمية وسعر مختلفين لكل لون ومقاس. اترك السعر فارغاً لاستخدام سعر المنتج.</small>{selectedCombinations.map(option=>{const key=variantKey(option.color,option.size);const setting=variantSettings[key]||{stock:productDraft.stock,price:''};return <div key={key} className="tb-dashboard-variant-row"><b>{[option.color,option.size].filter(Boolean).join(' · ')||'الخيار'}</b><label>الكمية<input type="number" min="0" step="1" value={setting.stock} onChange={e=>setVariantSettings(old=>({...old,[key]:{...setting,stock:e.target.value}}))}/></label><label>السعر الخاص (د.أ)<input type="number" min="0.01" step="0.01" value={setting.price} onChange={e=>setVariantSettings(old=>({...old,[key]:{...setting,price:e.target.value}}))} placeholder={productDraft.price||'السعر الأساسي'}/></label></div>})}</div>}
        </section><section className="tb-studio-card tb-studio-media" style={{display:productStudioStep===5?'':'none'}}><div className="tb-product-studio-section-head"><span>05</span><div><strong>صور المنتج</strong><small>اختر صوراً واضحة واعرض المنتج من زوايا مختلفة</small></div></div><label className="tb-dashboard-upload"><ImagePlus size={18}/><span>صور المنتج — حتى 5 صور، اختر العدد الذي تريده</span><input type="file" accept="image/*" multiple onChange={e=>{const files=Array.from(e.target.files||[]).filter(file=>file.type.startsWith('image/')).slice(0,5);setProductFiles(files)}}/><small>{productFiles.length} / 5 صور مختارة</small></label>
        {productFiles.length>0&&<div className="tb-dashboard-file-list tb-product-image-previews">{productFiles.map((file,index)=><div key={index}><img src={productFilePreviews[index]} alt={'معاينة '+file.name}/><span>{index===0?'الصورة الرئيسية · ':''}{file.name}</span><div className="tb-dashboard-actions compact"><button type="button" disabled={index===0} aria-label="تحريك الصورة للأعلى" onClick={()=>setProductFiles(old=>old.map((item,i)=>i===index?old[index-1]:i===index-1?old[index]:item))}>↑</button><button type="button" disabled={index===productFiles.length-1} aria-label="تحريك الصورة للأسفل" onClick={()=>setProductFiles(old=>old.map((item,i)=>i===index?old[index+1]:i===index+1?old[index]:item))}>↓</button><button type="button" onClick={()=>setProductFiles(old=>old.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div></div>)}</div>}
        <section className="tb-studio-review-summary"><strong>معاينة ملخص المنتج قبل الإرسال</strong><div><span>اسم المنتج</span><b>{productDraft.name||'لم يحدد بعد'}</b></div><div><span>السعر</span><b>{productDraft.price?money(productDraft.price):'—'}</b></div><div><span>التصنيف</span><b>{selectedCategory?.name_ar||'لم يحدد بعد'}</b></div><div><span>الخيارات</span><b>{selectedCombinations.length?selectedCombinations.length+' توليفة':'منتج دون خيارات'}</b></div><div><span>الصور</span><b>{productFiles.length} / 5 · الصورة الأولى هي الرئيسية</b></div><div><span>المواصفات الإضافية</span><b>{customProductAttributes.filter(item=>item.name.trim()&&item.value.trim()).length}</b></div></section></section><div className="tb-product-studio-submit"><p className="tb-dashboard-help">{productStudioStep===5?(clothingCategory?'تأكد من صور المنتج وخياراته. يتطلب منتج الملابس لوناً ومقاساً على الأقل.':'راجع بيانات المنتج وصوره قبل الإرسال. سيصل المنتج إلى الإدارة كمسودة للمراجعة.'):'أكمل هذه المرحلة ثم انتقل للخطوة التالية. يمكنك الرجوع لأي مرحلة دون فقدان البيانات.'}</p><div className="tb-product-studio-navigation">{productStudioStep>1&&<button type="button" onClick={()=>setProductStudioStep(step=>Math.max(1,step-1))}>السابق</button>}{productStudioStep<5?<button type="button" className="primary" onClick={()=>moveProductStudio(productStudioStep+1)}>التالي ←</button>:<button type="button" className="primary" disabled={productSaving} onClick={()=>void createProduct()}>{productSaving?'جارٍ حفظ المنتج ورفع الصور...':'حفظ وإرسال إلى الإدارة'}</button>}</div></div>
      </div>}</section>}{tab==='products'&&<section className="tb-dashboard-panel"><div className="tb-dashboard-panel-title"><h2><Boxes size={17}/> منتجات المتجر</h2><div className="tb-dashboard-actions compact"><button type="button" onClick={exportProductsCsv}>تصدير CSV</button><button type="button" onClick={exportProductsXlsx}>تصدير Excel</button><button type="button" onClick={()=>{setShowProductForm(true);setTab('product-studio')}}><Plus size={16}/> إضافة منتج</button></div></div><div className="tb-dashboard-product-form"><strong>استيراد منتجات من Excel أو CSV</strong><small className="tb-dashboard-help">يدعم ملفات XLSX وCSV. الأعمدة المطلوبة: name, price_jod, stock_quantity, category_id. الأعمدة الاختيارية: sku, barcode, description. الاستيراد للمنتجات البسيطة فقط، وتُحفظ كمسودات للمراجعة.</small><label className="tb-dashboard-upload"><span>اختيار ملف CSV من الهاتف</span><input type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={e=>{const file=e.target.files?.[0];if(file)void prepareProductsCsv(file)}}/><small>{csvImportRows.length} منتج صالح للاستيراد</small></label>{csvImportErrors.length>0&&<div className="tb-dashboard-help">{csvImportErrors.slice(0,8).map((error,index)=><p key={index}>{error}</p>)}{csvImportErrors.length>8&&<p>وأخطاء أخرى: {csvImportErrors.length-8}</p>}</div>}{csvImportRows.length>0&&<button type="button" disabled={csvImportBusy} onClick={()=>void importProductsCsv()}>{csvImportBusy?'جارٍ استيراد المنتجات...':'استيراد المنتجات الصالحة كمسودات'}</button>}</div><div className="tb-dashboard-store-logo"><div className="tb-dashboard-store-logo-preview">{store?.logo_url?<img src={store.logo_url} alt="شعار المتجر" loading="lazy" decoding="async"/>:<Store size={22}/>}</div><div className="tb-dashboard-store-logo-copy"><strong>شعار المتجر</strong><small>اختر الصورة مباشرة من هاتفك · JPG أو PNG أو WEBP · حتى 5 ميجابايت</small><label className="tb-dashboard-logo-picker"><ImagePlus size={15}/> {storeLogoFile?storeLogoFile.name:'اختيار صورة من الهاتف'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setStoreLogoFile(e.target.files?.[0]||null)}/></label>{storeLogoFile&&<button type="button" disabled={storeLogoBusy} onClick={()=>void uploadStoreLogo()}>{storeLogoBusy?'جارٍ الرفع...':'حفظ شعار المتجر'}</button>}</div></div>{editingProduct&&<div className="tb-dashboard-product-form tb-product-edit-form"><div className="tb-dashboard-panel-title"><strong>تعديل المنتج: {editingProduct.name}</strong><button type="button" onClick={()=>setEditingProduct(null)}>إغلاق</button></div><label>اسم المنتج<input value={editProductDraft.name} onChange={e=>setEditProductDraft(v=>({...v,name:e.target.value}))}/></label><label>SKU<input value={editProductDraft.sku} onChange={e=>setEditProductDraft(v=>({...v,sku:e.target.value}))}/></label><label>باركود المنتج<input value={editProductDraft.barcode} onChange={e=>setEditProductDraft(v=>({...v,barcode:e.target.value.replace(/\\s/g,'')}))}/></label><label>الوصف<textarea rows={3} value={editProductDraft.description} onChange={e=>setEditProductDraft(v=>({...v,description:e.target.value}))}/></label><div><label>السعر الحالي بالدينار<input type="number" min="0.01" step="0.01" value={editProductDraft.price} onChange={e=>setEditProductDraft(v=>({...v,price:e.target.value}))}/></label><label>السعر قبل الخصم<input type="number" min="0.01" step="0.01" value={editProductDraft.compare_at_price} onChange={e=>setEditProductDraft(v=>({...v,compare_at_price:e.target.value}))}/></label><label>المخزون<input type="number" min="0" step="1" value={editProductDraft.stock} disabled={editProductHasVariants} onChange={e=>setEditProductDraft(v=>({...v,stock:e.target.value}))}/></label></div>{editProductHasVariants&&<small className="tb-dashboard-help">هذا المنتج يحتوي على خيارات؛ عدّل مخزون كل خيار من أداة إضافة المخزون حتى لا تتعارض كميات الخيارات مع المخزون الإجمالي.</small>}<label>التصنيف<select value={editProductDraft.category_id} onChange={e=>setEditProductDraft(v=>({...v,category_id:e.target.value}))}><option value="">اختر التصنيف</option>{roots.map(root=><optgroup key={root.id} label={root.name_ar}><option value={root.id}>{root.name_ar}</option>{categories.filter(category=>category.parent_id===root.id).map(category=><option key={category.id} value={category.id}>{category.name_ar}</option>)}</optgroup>)}</select></label><strong>صور المنتج</strong><div className="tb-dashboard-ad-gallery">{editProductImages.map((image,index)=><article key={image.id}><img src={image.image_url} alt={editProductDraft.name}/><div className="tb-dashboard-actions compact"><button type="button" disabled={index===0} onClick={()=>void moveEditedProductImage(index,-1)}>↑</button><button type="button" disabled={index===editProductImages.length-1} onClick={()=>void moveEditedProductImage(index,1)}>↓</button><button type="button" className="danger" onClick={()=>void removeEditedProductImage(image)}>حذف</button></div></article>)}</div><label className="tb-dashboard-upload"><ImagePlus size={16}/><span>إضافة صور جديدة (حتى 10 صور إجمالاً)</span><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={e=>setEditProductImageFiles(Array.from(e.target.files||[]).filter(file=>file.type.startsWith('image/')).slice(0,Math.max(0,10-editProductImages.length)))}/><small>{editProductImageFiles.length} صور جديدة محددة</small></label>{editProductImageFiles.length>0&&<button type="button" disabled={editProductImagesBusy} onClick={()=>void uploadEditedProductImages()}>{editProductImagesBusy?'جارٍ رفع الصور...':'رفع الصور الجديدة'}</button>}<div className="tb-dashboard-product-details"><strong>بيانات المنتج التفصيلية</strong><div><label>العلامة التجارية<input value={editProductDetails.brand} onChange={e=>setEditProductDetails(v=>({...v,brand:e.target.value}))}/></label><label>حالة المنتج<select value={editProductDetails.condition} onChange={e=>setEditProductDetails(v=>({...v,condition:e.target.value}))}><option value="new">جديد</option><option value="like_new">كالجديد</option><option value="used_good">مستعمل - جيد</option><option value="used_fair">مستعمل - مقبول</option></select></label></div><div><label>بلد المنشأ<input value={editProductDetails.origin} onChange={e=>setEditProductDetails(v=>({...v,origin:e.target.value}))}/></label><label>الخامة / المواد<input value={editProductDetails.material} onChange={e=>setEditProductDetails(v=>({...v,material:e.target.value}))}/></label></div><div><label>قصة / ملاءمة المنتج<select value={editProductDetails.fit} onChange={e=>setEditProductDetails(v=>({...v,fit:e.target.value}))}><option value="slim">Slim</option><option value="regular">Regular</option><option value="oversized">Oversized</option><option value="relaxed">Relaxed</option><option value="one_size">مقاس موحد</option></select></label><label>تعليمات العناية<input value={editProductDetails.care} onChange={e=>setEditProductDetails(v=>({...v,care:e.target.value}))}/></label></div><label>دليل القياسات<textarea rows={3} value={editProductDetails.sizeGuide} onChange={e=>setEditProductDetails(v=>({...v,sizeGuide:e.target.value}))}/></label><label>وسوم البحث<input value={editProductDetails.tags} onChange={e=>setEditProductDetails(v=>({...v,tags:e.target.value}))}/></label><div><label>الوزن (غرام)<input type="number" min="0" value={editProductDetails.weight_g} onChange={e=>setEditProductDetails(v=>({...v,weight_g:e.target.value}))}/></label><label>الطول (سم)<input type="number" min="0" value={editProductDetails.length_cm} onChange={e=>setEditProductDetails(v=>({...v,length_cm:e.target.value}))}/></label><label>العرض (سم)<input type="number" min="0" value={editProductDetails.width_cm} onChange={e=>setEditProductDetails(v=>({...v,width_cm:e.target.value}))}/></label><label>الارتفاع (سم)<input type="number" min="0" value={editProductDetails.height_cm} onChange={e=>setEditProductDetails(v=>({...v,height_cm:e.target.value}))}/></label></div></div><strong>خيارات المنتج وأسعارها ومخزونها وباركودها</strong>{editProductVariants.map((variant,index)=><div className="tb-dashboard-variant-row" key={variant.id}><b>{variant.option_value}</b><label>SKU<input value={variant.sku||''} onChange={e=>setEditProductVariants(rows=>rows.map((row,i)=>i===index?{...row,sku:e.target.value}:row))}/></label><label>باركود<input value={variant.barcode||''} onChange={e=>setEditProductVariants(rows=>rows.map((row,i)=>i===index?{...row,barcode:e.target.value}:row))}/></label><label>سعر خاص<input type="number" min="0.01" step="0.01" value={variant.price_override_jod??''} onChange={e=>setEditProductVariants(rows=>rows.map((row,i)=>i===index?{...row,price_override_jod:e.target.value.trim()?Number(e.target.value):null}:row))} placeholder={editProductDraft.price}/></label><label>المخزون<input type="number" min="0" step="1" value={variant.stock_quantity} onChange={e=>setEditProductVariants(rows=>rows.map((row,i)=>i===index?{...row,stock_quantity:Number(e.target.value)}:row))}/></label></div>)}<strong>المواصفات الإضافية</strong>{editProductAttributes.map((item,index)=><div className="tb-dashboard-variant-row" key={index}><label>اسم الخاصية<input value={item.name} onChange={e=>setEditProductAttributes(rows=>rows.map((row,i)=>i===index?{...row,name:e.target.value}:row))}/></label><label>القيمة<input value={item.value} onChange={e=>setEditProductAttributes(rows=>rows.map((row,i)=>i===index?{...row,value:e.target.value}:row))}/></label><button type="button" onClick={()=>setEditProductAttributes(rows=>rows.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div>)}<button type="button" onClick={()=>setEditProductAttributes(rows=>[...rows,{name:'',value:''}])}><Plus size={14}/> إضافة مواصفة</button><button type="button" className="primary" disabled={editProductBusy} onClick={()=>void saveProductEdits()}>{editProductBusy?'جارٍ حفظ التعديلات...':'حفظ تعديلات المنتج'}</button></div>}{inventoryProductId&&<div className="tb-dashboard-product-form tb-inventory-form"><strong>إضافة مخزون: {products.find(item=>item.id===inventoryProductId)?.name||'المنتج المحدد'}</strong>{inventoryVariants.length>0&&<>{inventoryVariants.some(variant=>variant.color)&&<label>اللون<select value={inventoryVariants.find(variant=>variant.id===inventoryVariantId)?.color||inventoryVariants.find(variant=>variant.color)?.color||''} onChange={e=>{const next=inventoryVariants.find(variant=>variant.color===e.target.value);if(next)setInventoryVariantId(next.id)}}>{Array.from(new Set(inventoryVariants.map(variant=>variant.color).filter((value):value is string=>Boolean(value)))).map(color=><option key={color} value={color}>{color}</option>)}</select></label>}{inventoryVariants.some(variant=>variant.size)&&<label>المقاس<select value={inventoryVariants.find(variant=>variant.id===inventoryVariantId)?.size||inventoryVariants.find(variant=>variant.size)?.size||''} onChange={e=>{const color=inventoryVariants.find(variant=>variant.id===inventoryVariantId)?.color;const next=inventoryVariants.find(variant=>variant.size===e.target.value&&(!color||variant.color===color));if(next)setInventoryVariantId(next.id)}}>{Array.from(new Set(inventoryVariants.filter(variant=>!inventoryVariants.find(row=>row.id===inventoryVariantId)?.color||variant.color===inventoryVariants.find(row=>row.id===inventoryVariantId)?.color).map(variant=>variant.size).filter((value):value is string=>Boolean(value)))).map(size=><option key={size} value={size}>{size}</option>)}</select></label>}{!inventoryVariants.some(variant=>variant.color||variant.size)&&<label>خيار المنتج<select value={inventoryVariantId} onChange={e=>setInventoryVariantId(e.target.value)}>{inventoryVariants.map(variant=><option key={variant.id} value={variant.id}>{variant.option_value} · المتوفر {variant.stock_quantity}</option>)}</select></label>}<small className="tb-dashboard-help">الخيار المحدد: {inventoryVariants.find(variant=>variant.id===inventoryVariantId)?.option_value} · المتوفر {inventoryVariants.find(variant=>variant.id===inventoryVariantId)?.stock_quantity??0}</small></>}<label>الكمية المراد إضافتها<input type="number" min="1" step="1" value={inventoryQuantity} onChange={e=>setInventoryQuantity(e.target.value)} placeholder="مثال: 20"/></label><div className="tb-dashboard-actions"><button type="button" disabled={inventoryBusy} onClick={()=>void addInventory()}>{inventoryBusy?'جارٍ الحفظ...':'حفظ زيادة المخزون'}</button><button type="button" onClick={()=>{setInventoryProductId('');setInventoryVariants([])}}>إلغاء</button></div></div>}{products.map(product=><article className="tb-dashboard-product-row" key={product.id}><div className="tb-dashboard-product-thumb">{product.product_images?.[0]?.image_url&&<img src={product.product_images[0].image_url} alt="" loading="lazy" decoding="async"/>}</div><div><strong>{product.name}</strong><small>{product.sku||'بدون SKU'} · {product.barcode?'باركود '+product.barcode:'بدون باركود'} · المخزون {product.stock_quantity}</small><small>{statusText[product.status]||product.status}</small></div><b>{money(product.price_jod)}</b><div className="tb-dashboard-actions compact"><button type="button" onClick={()=>void openProductEditor(product)}>تعديل المنتج</button><button type="button" onClick={()=>void openInventory(product)}>إضافة مخزون</button><button type="button" onClick={()=>void duplicateProduct(product)}>نسخ المنتج</button>{['active','hidden'].includes(product.status)&&<button type="button" onClick={()=>void toggleProductVisibility(product)}>{product.status==='active'?'إيقاف مؤقت':'إعادة النشر'}</button>}<button type="button" onClick={()=>void loadProductAudit(product)}>سجل التعديلات</button></div></article>)}{!products.length&&<p className="tb-dashboard-empty">لا توجد منتجات لهذا المتجر.</p>}{auditProduct&&<section className="tb-dashboard-panel tb-dashboard-audit"><div className="tb-dashboard-panel-title"><h3>سجل تعديلات: {auditProduct.name}</h3><button type="button" onClick={()=>{setAuditProduct(null);setProductAudit([])}}>إغلاق</button></div>{auditBusy?<p className="tb-dashboard-empty">جارٍ تحميل السجل...</p>:productAudit.length?productAudit.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.change_type==='price'?'تغيير السعر':row.change_type==='stock'?'تغيير المخزون':row.change_type==='status'?'تغيير حالة المنتج':'تعديل البيانات'}</strong><small>{new Date(row.created_at).toLocaleString('ar-JO')} · {row.actor_role||'مستخدم'}</small><small>قبل: {JSON.stringify(row.before_data||{})}</small><small>بعد: {JSON.stringify(row.after_data||{})}</small></article>):<p className="tb-dashboard-empty">لا توجد تعديلات مسجلة لهذا المنتج.</p>}</section>}</section>}{tab==='discounts'&&<section className="tb-dashboard-panel"><h2><Bell size={17}/> إنشاء خصم لمنتجات متجرك</h2><div className="tb-dashboard-product-form">
        <label>عنوان الخصم<input value={discountDraft.title} onChange={e=>setDiscountDraft(v=>({...v,title:e.target.value}))} placeholder="مثال: تخفيضات الموسم"/></label>
        <div><label>نوع الخصم<select value={discountDraft.discount_type} onChange={e=>setDiscountDraft(v=>({...v,discount_type:e.target.value as 'percent'|'fixed'}))}><option value="percent">نسبة مئوية %</option><option value="fixed">قيمة ثابتة بالدينار</option></select></label><label>قيمة الخصم<input type="number" min="0.01" step="0.01" value={discountDraft.discount_value} onChange={e=>setDiscountDraft(v=>({...v,discount_value:e.target.value}))}/></label></div>
        <label className="tb-dashboard-check"><input type="checkbox" checked={discountDraft.applies_to_all} onChange={e=>setDiscountDraft(v=>({...v,applies_to_all:e.target.checked,product_ids:[]}))}/> تطبيق الخصم على جميع منتجات المتجر</label>
        {!discountDraft.applies_to_all&&<div className="tb-dashboard-pick-list">{products.filter(product=>product.status==='active').map(product=><label key={product.id}><input type="checkbox" checked={discountDraft.product_ids.includes(product.id)} onChange={e=>setDiscountDraft(v=>({...v,product_ids:e.target.checked?[...v.product_ids,product.id]:v.product_ids.filter(id=>id!==product.id)}))}/>{product.name} · {money(product.price_jod)}</label>)}</div>}
        <div><label>بداية الخصم<input type="datetime-local" value={discountDraft.starts_at} onChange={e=>setDiscountDraft(v=>({...v,starts_at:e.target.value}))}/></label><label>نهاية الخصم<input type="datetime-local" value={discountDraft.expires_at} onChange={e=>setDiscountDraft(v=>({...v,expires_at:e.target.value}))}/></label></div>
        <button type="button" className="primary" onClick={()=>void createMerchantDiscount()}>اعتمد وأرسل للإدارة</button>
      </div><h2>طلبات الخصم السابقة</h2>{discountRequests.map(row=><article className="tb-dashboard-settlement" key={row.id}><strong>{row.title}</strong><small>{row.discount_type==='percent'?row.discount_value+'%':money(row.discount_value)} · {row.applies_to_all?'جميع المنتجات':row.product_ids.length+' منتجات'}</small><small>{new Date(row.starts_at).toLocaleDateString('ar-JO')} — {new Date(row.expires_at).toLocaleDateString('ar-JO')}</small><strong>{row.status==='pending'?'بانتظار مراجعة الإدارة':row.status==='published'?'تم النشر وإرسال الرسائل':'مرفوض'}</strong></article>)}</section>}{tab==='settlements'&&<section className="tb-dashboard-panel"><h2><Wallet size={17}/> بيانات استلام المستحقات</h2><div className="tb-dashboard-product-form"><label>اسم صاحب الحساب<input value={payoutAccount.account_holder_name} onChange={e=>setPayoutAccount(v=>({...v,account_holder_name:e.target.value}))} placeholder="الاسم كما يظهر في المحفظة"/></label><label>نوع وسيلة التحويل<select value={payoutAccount.payout_method} onChange={e=>setPayoutAccount(v=>({...v,payout_method:e.target.value as PayoutAccount['payout_method']}))}><option value="cliq">كليك CliQ</option><option value="zain_cash">زين كاش</option><option value="orange_money">أورنج موني</option><option value="uwallet">UWallet</option></select></label>{payoutAccount.payout_method==='cliq'?<label>اسم كليك أو المعرّف<input value={payoutAccount.cliq_alias||''} onChange={e=>setPayoutAccount(v=>({...v,cliq_alias:e.target.value}))} placeholder="CliQ Alias / الاسم المعتمد"/></label>:<label>رقم المحفظة الفعال<input inputMode="tel" value={payoutAccount.wallet_phone||''} onChange={e=>setPayoutAccount(v=>({...v,wallet_phone:e.target.value}))} placeholder="07XXXXXXXX"/></label>}<button type="button" disabled={settlementBusy} onClick={()=>void savePayoutAccount()}>حفظ بيانات التحويل</button></div><h2>طلب تسوية أسبوعية</h2><p className="tb-dashboard-help">يمكنك تقديم طلب واحد فقط خلال الأسبوع. تحتسب المستحقات من الطلبات المسلّمة خلال هذا الأسبوع.</p><button type="button" disabled={settlementBusy||!payoutAccount.account_holder_name.trim()} onClick={()=>void requestSettlement()}>طلب تسوية هذا الأسبوع</button>{settlementRequests.map(row=><article className="tb-dashboard-settlement" key={row.id}><small>{row.week_start} — {row.week_end}</small><div><span>الإجمالي {money(row.gross_jod)}</span><span>العمولة {money(row.commission_jod)}</span><b>الصافي {money(row.net_jod)}</b></div><strong>{statusText[row.status]||row.status}</strong>{row.admin_note&&<small>ملاحظة الإدارة: {row.admin_note}</small>}</article>)}<h2>التسويات السابقة</h2>{settlements.map(row=><article className="tb-dashboard-settlement" key={row.id}><small>{row.period_start} — {row.period_end}</small><div><span>إجمالي المبيعات {money(row.gross_jod)}</span><span>العمولة {money(row.commission_jod)}</span><b>صافي مستحقاتك {money(row.net_jod)}</b></div><span className="tb-dashboard-paid">{row.status==='paid'?'مدفوعة':'قيد التسوية'}</span></article>)}{!settlements.length&&<p className="tb-dashboard-empty">لا توجد تسويات مسجلة حتى الآن.</p>}</section>}</>}
      {role==='courier'&&tab==='deliveries'&&<section className="tb-dashboard-panel"><h2><Truck size={17}/> الشحنات المسندة إليك</h2>{shipments.some(item=>item.status==='out_for_delivery')&&<div className="tb-dashboard-location-share"><span>{locationSharing?'مشاركة موقعك المباشر مفعّلة':'شارك موقعك ليتمكن المشتري من متابعة وصول الطلب'}</span><button type="button" onClick={()=>locationSharing?void stopCourierLocationSharing():startCourierLocationSharing()}>{locationSharing?'إيقاف مشاركة الموقع':'مشاركة موقعي المباشر'}</button></div>}{shipments.map(shipment=>{const address=shipment.orders?.addresses;const next=shipment.status==='assigned'?'collecting':shipment.status==='collecting'?'at_hub':shipment.status==='at_hub'?'out_for_delivery':shipment.status==='out_for_delivery'?'delivered':null;return <article className="tb-dashboard-shipment" key={shipment.id}><div className="tb-dashboard-row"><div><strong>طلب #{shipment.orders?.order_number||shipment.order_id.slice(0,8)}</strong><small>{statusText[shipment.status]||shipment.status}</small></div><b>{money(shipment.orders?.total_jod)}</b></div>{shipment.orders?.buyer&&<div className="tb-dashboard-order-person">{shipment.orders.buyer.avatar_url?<img src={shipment.orders.buyer.avatar_url} alt="صورة المشتري"/>:<span><UserRound size={16}/></span>}<strong>{shipment.orders.buyer.full_name||'المشتري'}</strong></div>}{address&&<div className="tb-dashboard-address"><strong>{address.recipient_name} · {address.phone}</strong><span>{address.city}، {address.area}، {address.street}{address.building?'، '+address.building:''}</span>{address.latitude!=null&&address.longitude!=null&&<a href={'https://www.google.com/maps/dir/?api=1&destination='+address.latitude+','+address.longitude} target="_blank" rel="noreferrer"><MapPin size={15}/> فتح مسار التوصيل</a>}</div>}{next==='delivered'&&<input className="tb-dashboard-otp" inputMode="numeric" maxLength={6} placeholder="رمز التسليم المكوّن من 6 أرقام" value={otpByShipment[shipment.id]||''} onChange={e=>setOtpByShipment(old=>({...old,[shipment.id]:e.target.value.replace(/\D/g,'').slice(0,6)}))}/>}{next&&<button type="button" className="tb-dashboard-next" onClick={()=>void updateShipment(shipment,next)}>{next==='collecting'?'تأكيد استلام الشحنة':next==='at_hub'?'تأكيد الوصول لمركز التجهيز':next==='out_for_delivery'?'بدء التوصيل':'تأكيد التسليم وإغلاق الطلب'}</button>}</article>})}{!shipments.length&&<p className="tb-dashboard-empty">لا توجد شحنات مسندة إليك حالياً.</p>}</section>}
      {role==='courier'&&tab==='settlements'&&<section className="tb-dashboard-panel"><h2><Wallet size={17}/> بيانات استلام المستحقات</h2><div className="tb-dashboard-product-form"><label>اسم صاحب الحساب<input value={payoutAccount.account_holder_name} onChange={e=>setPayoutAccount(v=>({...v,account_holder_name:e.target.value}))} placeholder="الاسم كما يظهر في المحفظة"/></label><label>نوع وسيلة التحويل<select value={payoutAccount.payout_method} onChange={e=>setPayoutAccount(v=>({...v,payout_method:e.target.value as PayoutAccount['payout_method']}))}><option value="cliq">كليك CliQ</option><option value="zain_cash">زين كاش</option><option value="orange_money">أورنج موني</option><option value="uwallet">UWallet</option></select></label>{payoutAccount.payout_method==='cliq'?<label>اسم كليك أو المعرّف<input value={payoutAccount.cliq_alias||''} onChange={e=>setPayoutAccount(v=>({...v,cliq_alias:e.target.value}))} placeholder="CliQ Alias"/></label>:<label>رقم المحفظة الفعال<input inputMode="tel" value={payoutAccount.wallet_phone||''} onChange={e=>setPayoutAccount(v=>({...v,wallet_phone:e.target.value}))} placeholder="07XXXXXXXX"/></label>}<button type="button" disabled={settlementBusy} onClick={()=>void savePayoutAccount()}>حفظ بيانات التحويل</button></div><h2>طلب تسوية أسبوعية</h2><p className="tb-dashboard-help">طلب واحد فقط كل أسبوع، ويشمل مستحقات الشحنات المكتملة خلال الأسبوع.</p><button type="button" disabled={settlementBusy||!payoutAccount.account_holder_name.trim()} onClick={()=>void requestSettlement()}>طلب تسوية هذا الأسبوع</button>{settlementRequests.map(row=><article className="tb-dashboard-settlement" key={row.id}><small>{row.week_start} — {row.week_end}</small><strong>{money(row.net_jod)} · {statusText[row.status]||row.status}</strong>{row.admin_note&&<small>ملاحظة الإدارة: {row.admin_note}</small>}</article>)}</section>}{role==='courier'&&tab==='earnings'&&<section className="tb-dashboard-panel"><h2><Wallet size={17}/> مستحقات التوصيل</h2><div className="tb-dashboard-stats two"><article><strong>{money(earnings.reduce((sum,row)=>sum+Number(row.amount_jod),0))}</strong><span>إجمالي المستحقات المسجلة</span></article><article><strong>{money(earnings.filter(row=>row.status==='pending').reduce((sum,row)=>sum+Number(row.amount_jod),0))}</strong><span>قيد التسوية</span></article></div>{earnings.map(row=><div className="tb-dashboard-row" key={row.id}><div><strong>{money(row.amount_jod)}</strong><small>{new Date(row.earned_at).toLocaleDateString('ar-JO')}</small></div><span>{row.status==='paid'?'مدفوع':'مستحق'}</span></div>)}</section>}
    </>}
    </main>
    </div>
    <footer className="tb-dashboard-footer"><button type="button" onClick={onOpenStore}><Store size={16}/> فتح المتجر</button><button type="button" onClick={()=>void load()}><RefreshCw size={15}/> تحديث البيانات</button></footer>
    {notice&&<div className="tb-dashboard-toast">{notice}</div>}
  </section>
}
