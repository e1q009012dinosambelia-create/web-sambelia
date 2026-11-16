"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
    }).catch(() => null);
    setBusy(false);
    if (res && res.ok) { router.push("/admin"); router.refresh(); return; }
    const data = res ? await res.json().catch(() => ({})) : {};
    setErr(data.error || "Tidak bisa terhubung ke server. Coba lagi.");
  }

  return (
    <div className="login">
      <form className="fbox" onSubmit={submit}>
        <div>
          <div className="logo" style={{ fontSize: 22 }}>Sambelia Journeys</div>
          <p style={{ margin: "4px 0 0", color: "var(--mut)" }}>Masuk ke dashboard admin</p>
        </div>
        <div><label htmlFor="e">Email</label><input id="e" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
        <div><label htmlFor="p">Kata sandi</label><input id="p" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /></div>
        <button className="btn" disabled={busy}>{busy ? "Memeriksa…" : "Masuk"}</button>
        {err && <div className="err" role="alert">{err}</div>}
      </form>
    </div>
  );
}
