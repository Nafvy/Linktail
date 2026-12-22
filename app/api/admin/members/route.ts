import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !serviceKey) {
    return NextResponse.json({ error: "Konfigurasi Supabase server belum lengkap." }, { status: 500 });
  }

  const userClient = createClient(url, anon, { auth: { persistSession: false } });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return NextResponse.json({ error: "Sesi tidak valid." }, { status: 401 });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: role } = await admin.from("user_roles").select("role").eq("user_id", authData.user.id).maybeSingle();
  if (role?.role !== "admin") return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 403 });

  const body = await request.json();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const username = String(body.username ?? "").trim().toLowerCase();
  const displayName = String(body.display_name ?? "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || !/^[a-z0-9_-]{3,30}$/.test(username) || !displayName || displayName.length > 60) {
    return NextResponse.json({ error: "Periksa email, password (minimal 8 karakter), username, dan nama." }, { status: 400 });
  }

  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) return NextResponse.json({ error: error?.message ?? "Gagal membuat akun." }, { status: 400 });

  const { error: roleError } = await admin.from("user_roles").insert({ user_id: data.user.id, role: "member" });
  const { error: profileError } = await admin.from("profiles").insert({
    user_id: data.user.id, username, display_name: displayName, is_active: true,
  });
  if (roleError || profileError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json({ error: roleError?.message ?? profileError?.message ?? "Gagal membuat profil." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
