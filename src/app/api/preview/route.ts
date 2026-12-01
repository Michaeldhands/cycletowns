import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, previewToken } from "@/lib/preview-gate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Check the preview password and set the preview cookie. Form POST from /preview. */
export async function POST(req: NextRequest) {
  const demo = process.env.DEMO_PASSWORD;
  const form = await req.formData().catch(() => null);
  const pw = String(form?.get("password") || "");
  const raw = String(form?.get("next") || "/");
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const back = new URL(req.url);
  if (!demo) return NextResponse.redirect(new URL(next, back), 303);
  if (pw !== demo) {
    // A small pause makes guessing slower without bothering a real person.
    await new Promise((r) => setTimeout(r, 600));
    const to = new URL("/preview", back);
    to.searchParams.set("next", next);
    to.searchParams.set("wrong", "1");
    return NextResponse.redirect(to, 303);
  }
  const res = NextResponse.redirect(new URL(next, back), 303);
  res.cookies.set(PREVIEW_COOKIE, await previewToken(demo), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
