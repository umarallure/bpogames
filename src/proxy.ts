import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/content/i18n";
import { supabaseEnv } from "@/portal/supabase";

// Send "/" (and any path without a language prefix) to /es or /en,
// using the browser's Accept-Language header. Spanish is the default.
function pickLocale(req: NextRequest) {
  const header = req.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return defaultLocale;
}

// Portal pages only: renew an expiring login and write the new cookies to the response.
async function refreshSession(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const { url, key } = supabaseEnv();
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list, headers) => {
        for (const { name, value } of list) req.cookies.set(name, value);
        res = NextResponse.next({ request: req });
        for (const { name, value, options } of list) res.cookies.set(name, value, options);
        for (const [h, v] of Object.entries(headers ?? {})) res.headers.set(h, v);
      },
    },
  });
  await sb.auth.getClaims();
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const [, first = "", second] = pathname.split("/");
  if (isLocale(first)) return second === "portal" ? refreshSession(req) : NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/${pickLocale(req)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|brand|favicon.ico|.*\\..*).*)"],
};
