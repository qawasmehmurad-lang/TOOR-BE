import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ success: false, error: "طريقة الطلب غير مسموحة." }, 405);

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return json({ success: false, error: "يجب تسجيل الدخول أولاً." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ success: false, error: "إعدادات الحذف الآمن غير مكتملة على الخادم." }, 500);

  const token = authorization.slice("Bearer ".length);
  const authClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return json({ success: false, error: "انتهت جلسة الدخول. سجّل الدخول مجدداً." }, 401);

  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const userId = authData.user.id;
  const { data: profile, error: profileError } = await admin.from("profiles").select("role").eq("id", userId).maybeSingle();
  if (profileError) return json({ success: false, error: "تعذر التحقق من نوع الحساب." }, 500);

  if (profile?.role === "admin") {
    const { count, error } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if (error) return json({ success: false, error: "تعذر التحقق من صلاحيات الإدارة." }, 500);
    if ((count ?? 0) <= 1) return json({ success: false, error: "لا يمكن حذف حساب الإدارة الأخير في المنصة." }, 409);
  }

  const blockers = [
    ["orders", "buyer_id", "لديك طلبات شراء محفوظة"],
    ["stores", "owner_id", "يوجد متجر مرتبط بالحساب"],
    ["returns", "buyer_id", "يوجد سجل طلب مرتبط بالحساب"],
    ["settlement_requests", "requester_id", "يوجد طلب تسوية مالية"],
    ["courier_earnings", "courier_id", "توجد مستحقات توصيل مالية"],
    ["merchant_discount_requests", "merchant_id", "توجد طلبات خصم للتاجر"],
    ["coupons", "created_by", "توجد كوبونات أنشأها الحساب"],
    ["coupon_redemptions", "user_id", "توجد عمليات استخدام كوبونات"],
    ["loyalty_redemptions", "user_id", "توجد عمليات استبدال نقاط"],
    ["account_change_requests", "reviewed_by", "توجد طلبات حساب راجعها المستخدم"],
    ["courier_applications", "reviewed_by", "توجد طلبات مندوب راجعها المستخدم"],
    ["merchant_applications", "reviewed_by", "توجد طلبات تاجر راجعها المستخدم"],
    ["merchant_discount_requests", "reviewed_by", "توجد طلبات خصم راجعها المستخدم"],
    ["settlement_requests", "reviewed_by", "توجد تسويات راجعها المستخدم"],
  ] as const;

  const found: string[] = [];
  for (const [table, column, label] of blockers) {
    const { count, error } = await admin.from(table).select("id", { count: "exact", head: true }).eq(column, userId);
    if (error) return json({ success: false, error: "تعذر التحقق من السجلات المرتبطة بالحساب. لم يتم حذف أي بيانات." }, 500);
    if ((count ?? 0) > 0) found.push(label);
  }
  if (found.length) {
    return json({
      success: false,
      error: "لا يمكن حذف الحساب تلقائياً بسبب سجلات يجب الحفاظ عليها: " + found.join("، ") + ". تواصل مع دعم TOOR BE لمعالجة الارتباطات أولاً.",
      blockers: found,
    }, 409);
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userId, false);
  if (deleteError) return json({ success: false, error: "تعذر حذف الحساب: " + deleteError.message }, 500);
  return json({ success: true });
});
