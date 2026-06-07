import { NextResponse, type NextRequest } from "next/server"
import { LOCALES, type Locale } from "@/lib/quiz/types"

const DEFAULT_LOCALE: Locale = "th"
const LOCALE_HEADER = "x-locale"
const PATHNAME_HEADER = "x-pathname"

// Keep in sync with basePath in next.config.mjs.
const BASE_PATH = "/capybara"

// NextURL should strip basePath before exposing pathname, but OpenNext on
// Cloudflare Workers may pass the full path for RSC navigation requests.
// Strip defensively so locale detection works regardless.
function stripBasePath(pathname: string): string {
  if (pathname.startsWith(BASE_PATH + "/")) return pathname.slice(BASE_PATH.length)
  if (pathname === BASE_PATH) return "/"
  return pathname
}

function localeFromPath(pathname: string): Locale | null {
  const p = stripBasePath(pathname)
  for (const locale of LOCALES) {
    if (p === `/${locale}` || p.startsWith(`/${locale}/`)) return locale as Locale
  }
  return null
}

// Deliberately named `middleware` (not Next 16's `proxy`): Next 16's Proxy is
// Node-only, but @opennextjs/cloudflare needs edge-runtime middleware. The
// legacy filename keeps Next on the edge default so OpenNext can bundle it.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const normalized = stripBasePath(pathname)
  const pathLocale = localeFromPath(pathname)

  if (pathLocale) {
    const headers = new Headers(req.headers)
    headers.set(LOCALE_HEADER, pathLocale)
    headers.set(PATHNAME_HEADER, normalized)
    return NextResponse.next({ request: { headers } })
  }

  const url = req.nextUrl.clone()
  url.pathname = `/${DEFAULT_LOCALE}${normalized === "/" ? "" : normalized}`
  return NextResponse.redirect(url)
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|.*\\.(?!rsc).+).*)"],
}
