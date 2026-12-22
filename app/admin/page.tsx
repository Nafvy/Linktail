"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase-browser";

type Member = { id: string; username: string; display_name: string; is_active: boolean; created_at: string };

export default function AdminPage() {
  const db = createClient();
  const [members, setMembers] = useState<Member[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    const { data: { user } } = await db.auth.getUser();
    if (!user) { location.href = "/login"; return; }
    const { data: role } = await db.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
    if (role?.role !== "admin") { location.href = "/dashboard"; return; }
    const { data, error } = await db.from("profiles").select("id,username,display_name,is_active,created_at").order("created_at", { ascending: false });
    if (error) setMessage(error.message);
    setMembers(data ?? []);
    setLoading(false);
  }

  useEffect(() => { void load(); }, []);

  async function createMember(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    const { data: { session } } = await db.auth.getSession();
    const response = await fetch("/api/admin/members", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}` },
      body: JSON.stringify({ email, password, username, display_name: name }),
    });
    const result = await response.json();
    setMessage(result.ok ? "Akun member berhasil dibuat." : result.error ?? "Gagal membuat akun.");
    if (result.ok) { setEmail(""); setPassword(""); setUsername(""); setName(""); await load(); }
    setBusy(false);
  }

  async function toggle(member: Member) {
    const { error } = await db.from("profiles").update({ is_active: !member.is_active }).eq("id", member.id);
    setMessage(error?.message ?? "Status profil diperbarui.");
    if (!error) await load();
  }

  async function logout() { await db.auth.signOut(); location.href = "/login"; }

  if (loading) return <main className="container dashboard">Memuat admin…</main>;
  return <><header className="topbar"><Link className="brand" href="/">GROW<span>TAIL</span> / ADMIN</Link><button className="smallbtn" onClick={logout}>Keluar</button></header>
    <main className="container dashboard">
      <div className="dash-head"><div><div className="eyebrow">Administration</div><h1>Admin Dashboard</h1></div><span className="muted">{members.length} member terdaftar</span></div>
      {message && <p className="success">{message}</p>}
      <form className="panel" onSubmit={createMember}><h2>Buat akun member</h2>
        <div className="grid2">
          <div className="field"><label>Nama member</label><input value={name} onChange={e=>setName(e.target.value)} maxLength={60} required /></div>
          <div className="field"><label>Username profil</label><input value={username} onChange={e=>setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g,""))} minLength={3} maxLength={30} required /></div>
          <div className="field"><label>Email login</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} required /></div>
          <div className="field"><label>Password awal (min. 8 karakter)</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} minLength={8} required /></div>
        </div><button className="btn" disabled={busy}>{busy ? "Membuat…" : "Buat akun member"}</button>
      </form>
      <section className="panel"><h2>Daftar member</h2>
        {members.length ? members.map(m=><div className="link-row" key={m.id}><div><strong>{m.display_name}</strong><div className="muted">@{m.username}</div></div><a className="smallbtn" href={`/profile/${m.username}`} target="_blank" rel="noreferrer">Lihat profil ↗</a><button className="smallbtn" onClick={()=>toggle(m)}>{m.is_active ? "Nonaktifkan" : "Aktifkan"}</button></div>) : <p className="muted">Belum ada member.</p>}
      </section>
    </main></>;
}
