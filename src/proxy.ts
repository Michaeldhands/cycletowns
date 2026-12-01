import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, isPublicPath, previewToken } from "@/lib/preview-gate";

/** Refreshes the Supabase session cookie on every request so server components see a valid user. */
export async function proxy(request: NextRequest) {
  // Investor preview: with DEMO_PASSWORD set, only the holding page and the public essentials are open.
  const demo = process.env.DEMO_PASSWORD;
  if (demo) {
    const path = request.nextUrl.pathname;
    const ok = request.cookies.get(PREVIEW_COOKIE)?.value === (await previewToken(demo));
    if (!ok && !isPublicPath(path)) {
      if (path === "/") return NextResponse.rewrite(new URL("/welcome", request.url));
      if (path.startsWith("/api/")) return NextResponse.json({ error: "Preview only." }, { status: 401 });
      const to = request.nextUrl.clone();
      to.pathname = "/preview";
      to.search = "";
      to.searchParams.set("next", path);
      return NextResponse.redirect(to);
    }
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();
  let response = NextResponse.next({ request });
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (all) => {
        all.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        all.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await sb.auth.getUser();
  const path = request.nextUrl.pathname;
  if (!data.user && (path.startsWith("/account") || path.startsWith("/admin"))) {
    const to = request.nextUrl.clone();
    to.pathname = "/login";
    to.searchParams.set("next", path);
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|__forms.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
