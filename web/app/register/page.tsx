"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    username: "",
    email: "",
    display_name: "",
    birth_date: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Kayıt oluşturulamadı.");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Sunucuya ulaşılamadı. Lütfen tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>SENDEGRAM</h1>
        <p>Sen de katıl, paylaşmaya başla!</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Görünen ad
            <input
              type="text"
              autoComplete="name"
              maxLength={80}
              value={form.display_name}
              onChange={(event) => updateField("display_name", event.target.value)}
              required
            />
          </label>

          <label>
            Kullanıcı adı
            <input
              type="text"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              value={form.username}
              onChange={(event) => updateField("username", event.target.value)}
              required
            />
          </label>

          <label>
            E-posta
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => updateField("email", event.target.value)}
              required
            />
          </label>

          <label>
            Doğum tarihi
            <input
              type="date"
              autoComplete="bday"
              value={form.birth_date}
              onChange={(event) => updateField("birth_date", event.target.value)}
              required
            />
          </label>

          <label>
            Şifre
            <input
              type="password"
              autoComplete="new-password"
              minLength={10}
              value={form.password}
              onChange={(event) => updateField("password", event.target.value)}
              required
            />
          </label>

          <p>Hesap oluşturmak için 18 yaşını doldurmuş olmalısın.</p>

          {error && <div className="auth-message" role="alert">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? "Hesap oluşturuluyor..." : "Hesap Oluştur"}
          </button>
        </form>

        <div className="auth-footer">
          Zaten hesabın var mı? <Link href="/login">Giriş yap</Link>
        </div>
      </section>
    </main>
  );
}