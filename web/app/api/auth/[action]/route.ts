import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_URL = process.env.SENDEGRAM_API_URL || "http://localhost:4000";
const COOKIE_NAME = "sendegram_session";

type Context = {
  params: Promise<{ action: string }>;
};

export async function POST(request: NextRequest, context: Context) {
  const { action } = await context.params;

  if (action === "logout") {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    return NextResponse.json({ message: "Çıkış yapıldı." });
  }

  if (action !== "login" && action !== "register") {
    return NextResponse.json({ error: "Geçersiz işlem." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz istek içeriği." }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || "İşlem başarısız." },
        { status: response.status }
      );
    }

    if (typeof data.token !== "string" || !data.token) {
      return NextResponse.json(
        { error: "Geçerli oturum anahtarı alınamadı." },
        { status: 502 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    return NextResponse.json({ message: data.message, user: data.user });
  } catch {
    return NextResponse.json(
      { error: "SENDEGRAM API sunucusuna ulaşılamadı." },
      { status: 503 }
    );
  }
}

export async function GET(_request: NextRequest, context: Context) {
  const { action } = await context.params;

  if (action !== "me") {
    return NextResponse.json({ error: "Geçersiz işlem." }, { status: 404 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: "Oturum bulunamadı." }, { status: 401 });
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) cookieStore.delete(COOKIE_NAME);
      return NextResponse.json(
        { error: data.error || "Oturum doğrulanamadı." },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "SENDEGRAM API sunucusuna ulaşılamadı." },
      { status: 503 }
    );
  }
}