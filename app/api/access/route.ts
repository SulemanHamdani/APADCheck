import { NextResponse, NextRequest } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  const { phrase } = await req.json();
  const ok =
    typeof phrase === "string" &&
    process.env.ACCESS_CODE &&
    phrase.toLowerCase() === process.env.ACCESS_CODE.toLowerCase();

  if (!ok) return NextResponse.json({ ok: false }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("gc-pass-ok", "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // ✅ keep for 30 days
  });
  return res;
}

// check cookie on page load
export async function GET(_req: NextRequest) {
  const cookieStore = await cookies();
  const val = cookieStore.get("gc-pass-ok")?.value;
  return NextResponse.json({ ok: val === "1" });
}

